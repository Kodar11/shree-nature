import { z } from "zod";
import { cartSchema } from "@/lib/pricing";

/** Indian states & union territories (delivery scope is India only for launch). */
export const INDIAN_STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh",
  "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep",
  "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry",
  "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand",
  "West Bengal",
] as const;

const text = (max: number) => z.string().trim().min(1).max(max);

export const customerSchema = z.object({
  fullName: text(80),
  email: z.string().trim().toLowerCase().email().max(120),
  // 10-digit Indian mobile, optionally prefixed by +91 / 0.
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s-]/g, ""))
    .pipe(z.string().regex(/^(?:\+91|0)?[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"))
    .transform((v) => v.slice(-10)),
});

export const addressSchema = z.object({
  addressLine1: text(120),
  addressLine2: z.string().trim().max(120).optional().or(z.literal("")),
  locality: text(80),
  district: z.string().trim().max(60).optional().or(z.literal("")),
  city: text(60),
  state: z.enum(INDIAN_STATES),
  pinCode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit PIN code"),
  country: z.literal("IN"),
});

export const checkoutSchema = z.object({
  customer: customerSchema,
  address: addressSchema,
  cart: cartSchema,
  acceptTerms: z.literal(true, { message: "Please accept the terms to continue" }),
  locale: z.enum(["en", "mr"]),
});
export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const verifyPaymentSchema = z.object({
  orderNumber: z.string().min(3).max(40),
  razorpayOrderId: z.string().min(5).max(64),
  razorpayPaymentId: z.string().min(5).max(64),
  razorpaySignature: z.string().regex(/^[a-f0-9]{64}$/),
});

export const paymentFailedSchema = z.object({
  orderNumber: z.string().min(3).max(40),
  razorpayOrderId: z.string().min(5).max(64),
  razorpayPaymentId: z.string().min(5).max(64).optional(),
});

export const contactSchema = z.object({
  name: text(80),
  email: z.string().trim().toLowerCase().email().max(120),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  subject: z.string().trim().max(120).optional().or(z.literal("")),
  orderNumber: z.string().trim().max(40).optional().or(z.literal("")),
  message: z.string().trim().min(10).max(3000),
  locale: z.enum(["en", "mr"]),
  /** Honeypot — must stay empty. */
  website: z.string().max(0).optional().or(z.literal("")),
});
