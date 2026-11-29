import "server-only";
import * as React from "react";
import { render } from "@react-email/components";
import { Resend } from "resend";
import { db } from "@/lib/db";
import { emailEnv, isEmailConfigured } from "@/lib/env.server";
import { siteConfig } from "@/lib/config";
import { formatInr } from "@/lib/pricing";
import OrderEmail, { orderEmailSubject, type OrderEmailTemplate } from "@/emails/order-email";
import InquiryEmail, { inquirySubject } from "@/emails/inquiry-email";
import { orderStatusLabel } from "@/lib/orders/labels";
import { cityLine } from "@/lib/address";

export interface EmailResult {
  status: "SENT" | "FAILED" | "SKIPPED";
  providerMessageId?: string;
  error?: string;
}

/**
 * Send through Resend. Never throws: email failure must not corrupt order or
 * payment state. Every attempt is logged in EmailLog with the provider's
 * actual response, so the admin can see failures and retry.
 */
async function deliver(params: { to: string; subject: string; html: string; text: string }): Promise<EmailResult> {
  if (!isEmailConfigured()) {
    return { status: "SKIPPED", error: "Email provider not configured (RESEND_API_KEY / EMAIL_FROM)" };
  }
  try {
    const env = emailEnv();
    const resend = new Resend(env.RESEND_API_KEY);
    const { data, error } = await resend.emails.send({
      from: env.EMAIL_FROM,
      to: params.to,
      // Customer replies go to the shop's inbox, not to the sending address.
      ...(siteConfig.supportEmail ? { replyTo: siteConfig.supportEmail } : {}),
      subject: params.subject,
      html: params.html,
      text: params.text,
    });
    if (error || !data?.id) {
      const message = error?.message ?? "No message id returned";
      // The two common setup mistakes, explained in the admin email log.
      const hint = /domain is not verified|only send testing emails/i.test(message)
        ? " — verify your own domain at resend.com/domains and set EMAIL_FROM to an address on it (Gmail addresses cannot be used as the sender)."
        : "";
      return { status: "FAILED", error: `${message}${hint}`.slice(0, 500) };
    }
    return { status: "SENT", providerMessageId: data.id };
  } catch (e) {
    return { status: "FAILED", error: e instanceof Error ? e.message.slice(0, 300) : "Unknown error" };
  }
}

export async function sendOrderEmail(orderId: string, template: OrderEmailTemplate): Promise<EmailResult> {
  const order = await db().order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order) return { status: "FAILED", error: "Order not found" };
  const locale = order.locale === "mr" ? "mr" : "en";
  const isDemo = order.mode === "TEST";
  const statusUrl = `${siteConfig.url}${locale === "mr" ? "/mr" : ""}/order/${order.publicToken}`;

  const element = React.createElement(OrderEmail, {
    template,
    locale,
    siteUrl: siteConfig.url,
    orderNumber: order.orderNumber,
    statusUrl,
    customerName: order.customerName,
    items: order.items.map((i) => ({
      treeName: locale === "mr" ? i.treeNameMr : i.treeName,
      nakshatraName: locale === "mr" ? i.nakshatraNameMr : i.nakshatraName,
      recipientName: i.recipientName,
      quantity: i.quantity,
      lineTotal: formatInr(i.lineTotalPaise, locale),
    })),
    subtotal: formatInr(order.subtotalPaise, locale),
    delivery: order.deliveryPaise === 0 ? (locale === "mr" ? "मोफत" : "Free") : formatInr(order.deliveryPaise, locale),
    total: formatInr(order.totalPaise, locale),
    placedAt: new Intl.DateTimeFormat(locale === "mr" ? "mr-IN" : "en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(order.createdAt),
    address: {
      lines: [order.addressLine1, order.addressLine2, order.locality, cityLine(order)].filter((l): l is string => Boolean(l)),
      phone: `+91 ${order.phone}`,
    },
    status: order.status,
    statusLabel: orderStatusLabel(order.status, locale),
    courierName: order.courierName,
    trackingNumber: order.trackingNumber,
    trackingUrl: order.trackingUrl,
    refundAmount: order.refundAmountPaise != null ? formatInr(order.refundAmountPaise, locale) : null,
    refundReference: order.refundReference,
    supportEmail: siteConfig.supportEmail,
    supportPhone: siteConfig.supportPhone,
    instagramUrl: siteConfig.instagram.url,
    isDemo,
  });

  const [html, text] = await Promise.all([render(element), render(element, { plainText: true })]);
  const result = await deliver({
    to: order.email,
    subject: orderEmailSubject(template, locale, order.orderNumber, isDemo),
    html,
    text,
  });

  await db().$transaction([
    db().emailLog.create({
      data: {
        template,
        to: order.email,
        status: result.status,
        providerMessageId: result.providerMessageId,
        error: result.error,
        orderId: order.id,
      },
    }),
    db().orderActivity.create({
      data: {
        orderId: order.id,
        kind: "EMAIL",
        message:
          result.status === "SENT"
            ? `Email "${template}" sent (id ${result.providerMessageId})`
            : `Email "${template}" ${result.status.toLowerCase()}: ${result.error ?? ""}`,
      },
    }),
  ]);
  if (result.status !== "SENT") console.warn(`[email] ${template} for ${order.orderNumber}: ${result.status}`);
  return result;
}

export async function sendInquiryEmails(inquiryId: string): Promise<EmailResult[]> {
  const inquiry = await db().contactInquiry.findUnique({ where: { id: inquiryId } });
  if (!inquiry) return [{ status: "FAILED", error: "Inquiry not found" }];
  const locale = inquiry.locale === "mr" ? "mr" : "en";
  const reference = `Q-${inquiry.id.slice(-8).toUpperCase()}`;
  const base = {
    locale,
    siteUrl: siteConfig.url,
    name: inquiry.name,
    email: inquiry.email,
    subject: inquiry.subject,
    message: inquiry.message,
    reference,
  } as const;

  const targets: { audience: "customer" | "admin"; to: string }[] = [{ audience: "customer", to: inquiry.email }];
  const adminTo = process.env.EMAIL_ADMIN_NOTIFY;
  if (adminTo) targets.push({ audience: "admin", to: adminTo });

  const results: EmailResult[] = [];
  for (const target of targets) {
    const element = React.createElement(InquiryEmail, { ...base, audience: target.audience });
    const [html, text] = await Promise.all([render(element), render(element, { plainText: true })]);
    const result = await deliver({
      to: target.to,
      subject: inquirySubject({ audience: target.audience, locale, reference }),
      html,
      text,
    });
    await db().emailLog.create({
      data: {
        template: `inquiry_${target.audience}`,
        to: target.to,
        status: result.status,
        providerMessageId: result.providerMessageId,
        error: result.error,
        inquiryId: inquiry.id,
      },
    });
    results.push(result);
  }
  return results;
}
