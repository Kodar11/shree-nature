import "server-only";
import { z } from "zod";
import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { ORDER_STATUSES, NOTIFY_ON_STATUS, assertTransition, type OrderStatus } from "@/lib/orders/status";
import { sendOrderEmail } from "@/lib/email/send";
import { ORDER_EMAIL_TEMPLATES, type OrderEmailTemplate } from "@/emails/order-email";
import type { AdminSession } from "@/lib/auth/guard";

export type ModeFilter = "TEST" | "LIVE";

export async function getDashboardMetrics(mode: ModeFilter) {
  const [byStatus, collected, total, refunded] = await Promise.all([
    db().order.groupBy({ by: ["status"], where: { mode }, _count: { _all: true } }),
    db().payment.aggregate({ where: { mode, status: { in: ["CAPTURED", "PARTIALLY_REFUNDED"] } }, _sum: { amountPaise: true } }),
    db().order.count({ where: { mode } }),
    db().order.aggregate({ where: { mode, refundAmountPaise: { not: null } }, _sum: { refundAmountPaise: true } }),
  ]);
  const counts = Object.fromEntries(ORDER_STATUSES.map((s) => [s, 0])) as Record<OrderStatus, number>;
  for (const row of byStatus) counts[row.status] = row._count._all;
  return {
    total,
    counts,
    collectedPaise: collected._sum.amountPaise ?? 0,
    refundedPaise: refunded._sum.refundAmountPaise ?? 0,
  };
}

/** Paid orders that still need packing or dispatching — oldest first, so nothing waits too long. */
export async function listOrdersNeedingAction(mode: ModeFilter, take = 8) {
  return db().order.findMany({
    where: { mode, status: { in: ["PAID", "PROCESSING"] } },
    orderBy: { createdAt: "asc" },
    take,
    select: {
      id: true, orderNumber: true, customerName: true, city: true, pinCode: true, status: true, totalPaise: true, createdAt: true,
      items: { select: { quantity: true } },
    },
  });
}

export const orderListQuery = z.object({
  q: z.string().trim().max(100).optional(),
  status: z.enum(ORDER_STATUSES).optional(),
  mode: z.enum(["TEST", "LIVE"]).default("TEST"),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
});
export type OrderListQuery = z.infer<typeof orderListQuery>;

function orderWhere(query: OrderListQuery): Prisma.OrderWhereInput {
  const where: Prisma.OrderWhereInput = { mode: query.mode };
  if (query.status) where.status = query.status;
  if (query.q) {
    const q = query.q;
    where.OR = [
      { orderNumber: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { customerName: { contains: q, mode: "insensitive" } },
      { phone: { contains: q } },
      { pinCode: { equals: q } },
    ];
  }
  return where;
}

export const PAGE_SIZE = 25;

export async function listOrders(query: OrderListQuery) {
  const where = orderWhere(query);
  const [orders, total] = await Promise.all([
    db().order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (query.page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { _count: { select: { items: true } }, items: { select: { quantity: true } } },
    }),
    db().order.count({ where }),
  ]);
  return { orders, total, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function getOrderDetail(id: string) {
  return db().order.findUnique({
    where: { id },
    include: {
      items: true,
      payments: { orderBy: { createdAt: "desc" } },
      activities: { orderBy: { createdAt: "desc" } },
      emails: { orderBy: { createdAt: "desc" } },
    },
  });
}

async function activity(orderId: string, kind: "NOTE" | "STATUS_CHANGE" | "TRACKING" | "REFUND", message: string, admin: AdminSession) {
  await db().orderActivity.create({ data: { orderId, kind, message, actorEmail: admin.email } });
}

export const statusUpdateSchema = z.object({ status: z.enum(ORDER_STATUSES), notify: z.boolean().default(true), note: z.string().trim().max(1000).optional() });

export async function updateOrderStatus(orderId: string, input: z.infer<typeof statusUpdateSchema>, admin: AdminSession) {
  const order = await db().order.findUniqueOrThrow({ where: { id: orderId } });
  assertTransition(order.status, input.status, "admin");
  // Optimistic concurrency: only apply if the status hasn't changed meanwhile.
  const updated = await db().order.updateMany({ where: { id: orderId, status: order.status }, data: { status: input.status } });
  if (updated.count !== 1) throw new Error("Order was modified by someone else — reload and try again");
  await activity(orderId, "STATUS_CHANGE", `${order.status} → ${input.status}${input.note ? ` — ${input.note}` : ""}`, admin);

  if (input.notify && NOTIFY_ON_STATUS[input.status]) {
    const template: OrderEmailTemplate =
      input.status === "PROCESSING" ? "order_processing"
      : input.status === "DISPATCHED" ? "order_dispatched"
      : input.status === "DELIVERED" ? "order_delivered"
      : input.status === "CANCELLED" ? "order_cancelled"
      : "refund_recorded";
    await sendOrderEmail(orderId, template);
  }
}

export const noteSchema = z.object({ message: z.string().trim().min(1).max(2000) });

export async function addOrderNote(orderId: string, input: z.infer<typeof noteSchema>, admin: AdminSession) {
  await db().order.findUniqueOrThrow({ where: { id: orderId }, select: { id: true } });
  await activity(orderId, "NOTE", input.message, admin);
}

export const trackingSchema = z.object({
  courierName: z.string().trim().min(1).max(80),
  trackingNumber: z.string().trim().min(1).max(80),
  trackingUrl: z.string().trim().url().refine((u) => u.startsWith("https://"), "Must be an https URL").optional().or(z.literal("")),
});

export async function updateTracking(orderId: string, input: z.infer<typeof trackingSchema>, admin: AdminSession) {
  await db().order.update({
    where: { id: orderId },
    data: { courierName: input.courierName, trackingNumber: input.trackingNumber, trackingUrl: input.trackingUrl || null },
  });
  await activity(orderId, "TRACKING", `Tracking set: ${input.courierName} ${input.trackingNumber}`, admin);
}

export const refundSchema = z.object({
  amountPaise: z.number().int().positive(),
  reference: z.string().trim().min(1).max(120),
  partial: z.boolean(),
});

/** Records a refund that was processed manually in the Razorpay dashboard. */
export async function recordRefund(orderId: string, input: z.infer<typeof refundSchema>, admin: AdminSession) {
  const order = await db().order.findUniqueOrThrow({ where: { id: orderId } });
  if (input.amountPaise > order.totalPaise) throw new Error("Refund cannot exceed the order total");
  // The client's `partial` flag is advisory only: the server decides from the amount.
  const target: OrderStatus = input.amountPaise < order.totalPaise ? "PARTIALLY_REFUNDED" : "REFUNDED";
  assertTransition(order.status, target, "admin");
  await db().$transaction(async (tx) => {
    // Optimistic concurrency: two admins recording the same refund at once
    // must not both succeed.
    const updated = await tx.order.updateMany({
      where: { id: orderId, status: order.status },
      data: { status: target, paymentStatus: target, refundAmountPaise: input.amountPaise, refundReference: input.reference },
    });
    if (updated.count !== 1) throw new Error("Order was modified by someone else — reload and try again");
    await tx.payment.updateMany({ where: { orderId, status: { in: ["CAPTURED", "PARTIALLY_REFUNDED"] } }, data: { status: target } });
    await tx.orderActivity.create({
      data: { orderId, kind: "REFUND", message: `Refund recorded: ₹${(input.amountPaise / 100).toFixed(2)}, ref ${input.reference} (${target})`, actorEmail: admin.email },
    });
  });
  await sendOrderEmail(orderId, "refund_recorded");
}

export const resendSchema = z.object({ template: z.enum(ORDER_EMAIL_TEMPLATES) });

export async function resendEmail(orderId: string, input: z.infer<typeof resendSchema>, admin: AdminSession) {
  await activity(orderId, "NOTE", `Email "${input.template}" re-sent by admin`, admin);
  return sendOrderEmail(orderId, input.template);
}

function csvCell(value: unknown): string {
  const s = value == null ? "" : String(value);
  // Neutralise spreadsheet formula injection and quote everything.
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function exportOrdersCsv(query: OrderListQuery): Promise<string> {
  const orders = await db().order.findMany({ where: orderWhere(query), orderBy: { createdAt: "desc" }, include: { items: true }, take: 5000 });
  const header = [
    "order_number", "created_at", "mode", "status", "payment_status", "customer_name", "email", "phone",
    "address_line1", "address_line2", "locality", "district", "city", "state", "pin_code", "kits", "trees", "total_inr",
    "courier", "tracking_number",
  ];
  const rows = orders.map((o) => [
    o.orderNumber, o.createdAt.toISOString(), o.mode, o.status, o.paymentStatus, o.customerName, o.email, o.phone,
    o.addressLine1, o.addressLine2, o.locality, o.district, o.city, o.state, o.pinCode,
    o.items.reduce((s, i) => s + i.quantity, 0),
    o.items.map((i) => `${i.treeName} (${i.nakshatraName})${i.recipientName ? ` for ${i.recipientName}` : ""} x${i.quantity}`).join("; "),
    (o.totalPaise / 100).toFixed(2), o.courierName, o.trackingNumber,
  ]);
  return [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
}

// ─────────────────────────────── Inquiries ───────────────────────────────

export const INQUIRY_STATUSES = ["OPEN", "IN_PROGRESS", "RESOLVED"] as const;
export type InquiryStatusName = (typeof INQUIRY_STATUSES)[number];
export const inquiryStatusSchema = z.object({ status: z.enum(INQUIRY_STATUSES) });

export async function listInquiries(status?: InquiryStatusName, q?: string) {
  const where: Prisma.ContactInquiryWhereInput = {};
  if (status) where.status = status;
  const term = q?.trim().slice(0, 100);
  if (term) {
    where.OR = [
      { name: { contains: term, mode: "insensitive" } },
      { email: { contains: term, mode: "insensitive" } },
      { subject: { contains: term, mode: "insensitive" } },
      { orderNumber: { contains: term, mode: "insensitive" } },
      { phone: { contains: term } },
    ];
  }
  return db().contactInquiry.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { _count: { select: { notes: true } } },
  });
}

export async function getInquiryCounts(): Promise<Record<InquiryStatusName, number>> {
  const rows = await db().contactInquiry.groupBy({ by: ["status"], _count: { _all: true } });
  const counts = { OPEN: 0, IN_PROGRESS: 0, RESOLVED: 0 } as Record<InquiryStatusName, number>;
  for (const r of rows) counts[r.status] = r._count._all;
  return counts;
}

/** Unresolved inquiries, newest first (dashboard preview). */
export async function listRecentOpenInquiries(take = 6) {
  return db().contactInquiry.findMany({
    where: { status: { in: ["OPEN", "IN_PROGRESS"] } },
    orderBy: { createdAt: "desc" },
    take,
    select: { id: true, name: true, subject: true, message: true, status: true, createdAt: true, orderNumber: true },
  });
}

export async function getInquiry(id: string) {
  return db().contactInquiry.findUnique({ where: { id }, include: { notes: { orderBy: { createdAt: "desc" } }, emails: true } });
}

export async function updateInquiryStatus(id: string, input: z.infer<typeof inquiryStatusSchema>, admin: AdminSession) {
  await db().$transaction([
    db().contactInquiry.update({ where: { id }, data: { status: input.status } }),
    db().inquiryNote.create({ data: { inquiryId: id, message: `Status → ${input.status}`, actorEmail: admin.email } }),
  ]);
}

export async function addInquiryNote(id: string, input: z.infer<typeof noteSchema>, admin: AdminSession) {
  await db().inquiryNote.create({ data: { inquiryId: id, message: input.message, actorEmail: admin.email } });
}
