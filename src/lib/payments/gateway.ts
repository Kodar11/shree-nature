import "server-only";
import Razorpay from "razorpay";
import { paymentEnv, type PaymentModeName } from "@/lib/env.server";

/** Minimal gateway interface so the services can be tested with a fake. */
export interface GatewayPayment {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: "created" | "authorized" | "captured" | "refunded" | "failed";
  method?: string;
  error_code?: string | null;
  error_description?: string | null;
}

export interface PaymentGateway {
  mode: PaymentModeName;
  keyId: string;
  keySecret: string;
  createOrder(params: { amountPaise: number; receipt: string; notes: Record<string, string> }): Promise<{ id: string; amount: number; currency: string }>;
  fetchPayment(paymentId: string): Promise<GatewayPayment>;
  capturePayment(paymentId: string, amountPaise: number): Promise<GatewayPayment>;
}

export function razorpayGateway(): PaymentGateway {
  const env = paymentEnv();
  const client = new Razorpay({ key_id: env.keyId, key_secret: env.keySecret });
  return {
    mode: env.mode,
    keyId: env.keyId,
    keySecret: env.keySecret,
    async createOrder({ amountPaise, receipt, notes }) {
      const order = await client.orders.create({ amount: amountPaise, currency: "INR", receipt, notes });
      return { id: order.id, amount: Number(order.amount), currency: order.currency };
    },
    async fetchPayment(paymentId) {
      return (await client.payments.fetch(paymentId)) as unknown as GatewayPayment;
    },
    async capturePayment(paymentId, amountPaise) {
      return (await client.payments.capture(paymentId, amountPaise, "INR")) as unknown as GatewayPayment;
    },
  };
}

export function mapGatewayStatus(status: GatewayPayment["status"]) {
  switch (status) {
    case "captured":
      return "CAPTURED" as const;
    case "authorized":
      return "AUTHORIZED" as const;
    case "failed":
      return "FAILED" as const;
    case "refunded":
      return "REFUNDED" as const;
    default:
      return "CREATED" as const;
  }
}
