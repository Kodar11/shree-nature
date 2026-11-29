/**
 * Order (fulfilment) and payment state machines. These are kept separate:
 * an order's payment can be CAPTURED while fulfilment is still PROCESSING.
 *
 * String unions mirror the Prisma enums so this file stays importable from
 * client components and unit tests without a generated client.
 */
export const ORDER_STATUSES = [
  "NEW",
  "AWAITING_PAYMENT",
  "PAID",
  "PROCESSING",
  "DISPATCHED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
  "PARTIALLY_REFUNDED",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = [
  "CREATED",
  "AUTHORIZED",
  "CAPTURED",
  "FAILED",
  "REFUNDED",
  "PARTIALLY_REFUNDED",
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

const ORDER_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  NEW: ["AWAITING_PAYMENT", "CANCELLED"],
  AWAITING_PAYMENT: ["PAID", "CANCELLED"],
  PAID: ["PROCESSING", "CANCELLED", "REFUNDED", "PARTIALLY_REFUNDED"],
  PROCESSING: ["DISPATCHED", "CANCELLED", "REFUNDED", "PARTIALLY_REFUNDED"],
  DISPATCHED: ["DELIVERED", "REFUNDED", "PARTIALLY_REFUNDED"],
  DELIVERED: ["REFUNDED", "PARTIALLY_REFUNDED"],
  CANCELLED: ["REFUNDED"],
  PARTIALLY_REFUNDED: ["REFUNDED"],
  REFUNDED: [],
};

/**
 * Transitions that only the payment system may perform. An admin can never
 * mark an order PAID by hand — that only happens after a verified payment.
 */
const SYSTEM_ONLY: ReadonlySet<string> = new Set(["NEW->AWAITING_PAYMENT", "AWAITING_PAYMENT->PAID"]);

export function canTransition(from: OrderStatus, to: OrderStatus, actor: "system" | "admin"): boolean {
  if (!ORDER_TRANSITIONS[from].includes(to)) return false;
  if (actor === "admin" && SYSTEM_ONLY.has(`${from}->${to}`)) return false;
  return true;
}

export function allowedAdminTransitions(from: OrderStatus): OrderStatus[] {
  return ORDER_TRANSITIONS[from].filter((to) => canTransition(from, to, "admin"));
}

export class InvalidTransitionError extends Error {
  constructor(from: OrderStatus, to: OrderStatus) {
    super(`Order cannot move from ${from} to ${to}`);
  }
}

export function assertTransition(from: OrderStatus, to: OrderStatus, actor: "system" | "admin"): void {
  if (!canTransition(from, to, actor)) throw new InvalidTransitionError(from, to);
}

/** Payment status precedence — a later webhook must never downgrade a payment. */
const PAYMENT_RANK: Record<PaymentStatus, number> = {
  CREATED: 0,
  FAILED: 1,
  AUTHORIZED: 2,
  CAPTURED: 3,
  PARTIALLY_REFUNDED: 4,
  REFUNDED: 5,
};

/**
 * Decide the next payment status given an incoming event. Returns the
 * current status if the event would be a downgrade (e.g. a late
 * `payment.failed` arriving after `payment.captured`).
 */
export function nextPaymentStatus(current: PaymentStatus, incoming: PaymentStatus): PaymentStatus {
  if (current === "CAPTURED" && incoming === "FAILED") return current;
  return PAYMENT_RANK[incoming] >= PAYMENT_RANK[current] ? incoming : current;
}

/** Statuses that should trigger a customer email when an admin moves an order into them. */
export const NOTIFY_ON_STATUS: Partial<Record<OrderStatus, true>> = {
  PROCESSING: true,
  DISPATCHED: true,
  DELIVERED: true,
  CANCELLED: true,
  REFUNDED: true,
  PARTIALLY_REFUNDED: true,
};
