import { z } from "zod";
import { DELIVERY_CHARGE_PAISE, ORDER_LIMITS, getProduct, type Product } from "@/data/products";
import { getNakshatra } from "@/data/nakshatras";

/** A cart line as submitted by the browser. Prices are NEVER accepted from the client. */
export const cartLineSchema = z.object({
  id: z.string().min(1).max(64),
  productId: z.string().min(1).max(64),
  nakshatraSlug: z.string().min(1).max(64),
  /** Optional name of the person this tree is for — printed on the card. */
  recipientName: z
    .string()
    .trim()
    .max(60)
    .regex(/^[\p{L}\p{M}\p{N} .'-]*$/u, "Use letters, spaces, apostrophes, dots or hyphens only")
    .optional()
    .or(z.literal("")),
  quantity: z.number().int().min(1).max(ORDER_LIMITS.maxQuantityPerLine),
});
export type CartLine = z.infer<typeof cartLineSchema>;

export const cartSchema = z
  .array(cartLineSchema)
  .min(1, "Cart is empty")
  .max(ORDER_LIMITS.maxLines)
  .refine((lines) => lines.reduce((s, l) => s + l.quantity, 0) <= ORDER_LIMITS.maxTotalKits, {
    message: `At most ${ORDER_LIMITS.maxTotalKits} kits per order`,
  });

export interface PricedLine {
  lineId: string;
  product: Product;
  nakshatraSlug: string;
  nakshatraNumber: number;
  nakshatraName: { en: string; mr: string };
  treeName: { en: string; mr: string };
  botanicalName: string;
  recipientName: string | null;
  quantity: number;
  unitPricePaise: number;
  lineTotalPaise: number;
}

export interface PricedCart {
  lines: PricedLine[];
  totalKits: number;
  subtotalPaise: number;
  deliveryPaise: number;
  deliveryConfigured: boolean;
  totalPaise: number;
  currency: "INR";
}

export class PricingError extends Error {}

/**
 * Price a cart from server-side product data. Throws PricingError for
 * unknown products or Nakshatras. Integer paise throughout.
 */
export function priceCart(lines: CartLine[]): PricedCart {
  const priced: PricedLine[] = lines.map((line) => {
    const product = getProduct(line.productId);
    if (!product) throw new PricingError(`Unknown product: ${line.productId}`);
    if (product.availability === "out_of_stock") throw new PricingError(`${product.name.en} is out of stock`);
    const nakshatra = getNakshatra(line.nakshatraSlug);
    if (!nakshatra) throw new PricingError(`Unknown Nakshatra: ${line.nakshatraSlug}`);
    const unit = product.placeholderPricePaise;
    if (!Number.isSafeInteger(unit) || unit <= 0) throw new PricingError("Invalid configured price");
    return {
      lineId: line.id,
      product,
      nakshatraSlug: nakshatra.slug,
      nakshatraNumber: nakshatra.number,
      nakshatraName: nakshatra.name,
      treeName: { en: nakshatra.tree.en, mr: nakshatra.tree.mr },
      botanicalName: nakshatra.tree.botanicalName,
      recipientName: line.recipientName ? line.recipientName.trim() || null : null,
      quantity: line.quantity,
      unitPricePaise: unit,
      lineTotalPaise: unit * line.quantity,
    };
  });

  const subtotalPaise = priced.reduce((s, l) => s + l.lineTotalPaise, 0);
  const totalKits = priced.reduce((s, l) => s + l.quantity, 0);
  const deliveryPaise = DELIVERY_CHARGE_PAISE ?? 0;
  return {
    lines: priced,
    totalKits,
    subtotalPaise,
    deliveryPaise,
    deliveryConfigured: DELIVERY_CHARGE_PAISE !== null,
    totalPaise: subtotalPaise + deliveryPaise,
    currency: "INR",
  };
}

export function formatInr(paise: number, locale: "en" | "mr" = "en"): string {
  return new Intl.NumberFormat(locale === "mr" ? "mr-IN" : "en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: paise % 100 === 0 ? 0 : 2,
  }).format(paise / 100);
}
