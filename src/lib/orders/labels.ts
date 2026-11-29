import type { OrderStatus, PaymentStatus } from "./status";

const ORDER_LABELS: Record<OrderStatus, { en: string; mr: string }> = {
  NEW: { en: "New", mr: "नवीन" },
  AWAITING_PAYMENT: { en: "Awaiting payment", mr: "पेमेंटची प्रतीक्षा" },
  PAID: { en: "Paid", mr: "पेमेंट झाले" },
  PROCESSING: { en: "Processing", mr: "तयारी सुरू" },
  DISPATCHED: { en: "Dispatched", mr: "रवाना" },
  DELIVERED: { en: "Delivered", mr: "पोहोचले" },
  CANCELLED: { en: "Cancelled", mr: "रद्द" },
  REFUNDED: { en: "Refunded", mr: "परतावा दिला" },
  PARTIALLY_REFUNDED: { en: "Partially refunded", mr: "अंशतः परतावा" },
};

const PAYMENT_LABELS: Record<PaymentStatus, { en: string; mr: string }> = {
  CREATED: { en: "Created", mr: "तयार" },
  AUTHORIZED: { en: "Authorized", mr: "अधिकृत" },
  CAPTURED: { en: "Captured", mr: "मिळाले" },
  FAILED: { en: "Failed", mr: "अयशस्वी" },
  REFUNDED: { en: "Refunded", mr: "परत केले" },
  PARTIALLY_REFUNDED: { en: "Partially refunded", mr: "अंशतः परत" },
};

export function orderStatusLabel(status: OrderStatus, locale: "en" | "mr" = "en") {
  return ORDER_LABELS[status][locale];
}

export function paymentStatusLabel(status: PaymentStatus, locale: "en" | "mr" = "en") {
  return PAYMENT_LABELS[status][locale];
}
