import { getTranslations } from "next-intl/server";
import { FlaskConical } from "lucide-react";
import { siteConfig } from "@/lib/config";

export async function DemoBanner() {
  if (!siteConfig.demoMode) return null;
  const t = await getTranslations("demo");
  return (
    <div role="note" className="bg-forest-900 text-gold" data-testid="demo-banner">
      <p className="container-page flex items-center justify-center gap-2 py-1.5 text-center text-[0.8rem] font-medium tracking-wide">
        <FlaskConical className="size-3.5 shrink-0" aria-hidden />
        {t("banner")}
      </p>
    </div>
  );
}
