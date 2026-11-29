import type { OrderStatus, PaymentStatus } from "./status";

const ORDER_LABELS: Record<OrderStatus, { en: string; mr: string }> = {
  NEW: { en: "New", mr: "नवीन" },
  AWAITING_PAYMENT: { en: "Awaiting payment", mr: "पेमेंटची प्रतीक्षा" },
  PAID: { en: "Paid", mr: "पेमेंट झाले" },
  PROCESSING: { en: "Processing", mr: "तयारी सुरू आहे" },
  DISPATCHED: { en: "Dispatched", mr: "रवाना झाले" },
  DELIVERED: { en: "Delivered", mr: "पोहोचले" },
  CANCELLED: { en: "Cancelled", mr: "रद्द झाली" },
  REFUNDED: { en: "Refunded", mr: "पैसे परत केले" },
  PARTIALLY_REFUNDED: { en: "Partially refunded", mr: "काही रक्कम परत केली" },
};

const PAYMENT_LABELS: Record<PaymentStatus, { en: string; mr: string }> = {
  CREATED: { en: "Created", mr: "सुरू केले" },
  AUTHORIZED: { en: "Authorized", mr: "मंजूर" },
  CAPTURED: { en: "Captured", mr: "मिळाले" },
  FAILED: { en: "Failed", mr: "पूर्ण झाले नाही" },
  REFUNDED: { en: "Refunded", mr: "परत केले" },
  PARTIALLY_REFUNDED: { en: "Partially refunded", mr: "काही रक्कम परत" },
};

export function orderStatusLabel(status: OrderStatus, locale: "en" | "mr" = "en") {
  return ORDER_LABELS[status][locale];
}

export function paymentStatusLabel(status: PaymentStatus, locale: "en" | "mr" = "en") {
  return PAYMENT_LABELS[status][locale];
}
