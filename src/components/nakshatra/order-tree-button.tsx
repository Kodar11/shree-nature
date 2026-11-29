"use client";

import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { ShoppingBag } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { useCart } from "@/components/cart/cart-provider";
import { Button } from "@/components/ui/button";
import { COMPLETE_KIT } from "@/data/products";

export function OrderTreeButton({ slug, label, variant = "primary", recipientName }: { slug: string; label: string; variant?: "primary" | "onDark" | "gold"; recipientName?: string }) {
  const { add } = useCart();
  const router = useRouter();
  const t = useTranslations("product");
  const tf = useTranslations("family");
  return (
    <Button
      variant={variant}
      size="lg"
      onClick={() => {
        add([{ productId: COMPLETE_KIT.productId, nakshatraSlug: slug, quantity: 1, recipientName }]);
        toast.success(t("added"), { action: { label: tf("goToCart"), onClick: () => router.push("/cart") } });
      }}
    >
      <ShoppingBag aria-hidden /> {label}
    </Button>
  );
}
