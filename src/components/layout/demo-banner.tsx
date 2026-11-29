import { getTranslations } from "next-intl/server";
import { FlaskConical } from "lucide-react";
import { siteConfig } from "@/lib/config";

export async function DemoBanner() {
  if (!siteConfig.demoMode) return null;
  const t = await getTranslations("demo");
  return (
    <div role="note" className="bg-gold-100 text-gold-700" data-testid="demo-banner">
      <p className="container-page flex items-center justify-center gap-2 py-2 text-center text-sm font-semibold">
        <FlaskConical className="size-4 shrink-0" aria-hidden />
        {t("banner")}
      </p>
    </div>
  );
}
