import Image from "next/image";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { Check, FlaskConical, Truck, Users, BookOpen } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { COMPLETE_KIT } from "@/data/products";
import { AddToCartForm } from "@/components/products/add-to-cart-form";
import { getCalcNakshatras } from "@/components/calculator/calc-data";
import { Badge, Callout, Card } from "@/components/ui/primitives";
import { Reveal } from "@/components/motion/reveal";
import { buttonVariants } from "@/components/ui/button";
import { formatInr } from "@/lib/pricing";
import { absoluteUrl, jsonLd, localizedPath, pageMetadata } from "@/lib/seo";
import { pick } from "@/lib/utils";

const PATH = "/products/complete-nakshatra-tree-kit";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await rootLocale();
  const t = await getTranslations("product");
  return pageMetadata({ locale, path: PATH, title: pick(COMPLETE_KIT.name, locale), description: t("metaDescription"), image: COMPLETE_KIT.images[0].src });
}

export default async function ProductPage() {
  const locale = await rootLocale();
  const t = await getTranslations("product");
  const tc = await getTranslations("common");
  const product = COMPLETE_KIT;

  // Product schema with truthful data only: no offers/price while the price is
  // a placeholder, no ratings or reviews.
  const structured = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: pick(product.name, locale),
    description: pick(product.shortDescription, locale),
    sku: product.sku,
    brand: { "@type": "Brand", name: "Shree Nature" },
    image: product.images.map((i) => absoluteUrl(i.src)),
    url: absoluteUrl(localizedPath(locale, PATH)),
  };

  return (
    <div className="container-page pb-10 pt-6 sm:pb-14 sm:pt-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structured)} />
      <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr]">
        {/* Gallery */}
        <div className="space-y-4">
          {product.images.map((img, i) => (
            <figure key={img.src} className="relative overflow-hidden rounded-[1.5rem] border border-line bg-white">
              <div className="relative aspect-[3/2]">
                <Image src={img.src} alt={pick(img.alt, locale)} fill priority={i === 0} sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
              </div>
              {img.isSample ? <Badge tone="neutral" className="absolute left-3 top-3 bg-cream/95">{tc("sampleImage")}</Badge> : null}
            </figure>
          ))}
          <p className="text-sm text-muted">{t("packagingNote")}</p>
        </div>

        {/* Purchase panel */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h1 className="anim-rise text-4xl sm:text-5xl">{pick(product.name, locale)}</h1>
          <p className="mt-3 text-lg text-muted">{pick(product.shortDescription, locale)}</p>

          <div className="mt-5 flex flex-wrap items-baseline gap-3">
            <p className="font-serif text-3xl text-forest">{formatInr(product.placeholderPricePaise, locale === "mr" ? "mr" : "en")}</p>
            {product.isDemo ? (
              <Badge tone="gold"><FlaskConical className="size-3" aria-hidden /> {tc("demoPrice")}</Badge>
            ) : null}
          </div>
          {product.isDemo ? <p className="mt-1 text-sm text-muted">{t("priceNote")}</p> : null}

          <Card className="mt-6 p-5 sm:p-6">
            <AddToCartForm items={getCalcNakshatras()} />
          </Card>

          <Callout className="mt-5" icon={<Users />} title={t("familyTitle")}>
            <p>{t("familyText")}</p>
            <Link href="/family-order" className={`${buttonVariants({ variant: "secondary", size: "sm" })} mt-3`}>
              {t("familyCta")}
            </Link>
          </Callout>
          <p className="mt-5 flex items-start gap-2 text-sm text-muted">
            <Truck className="mt-0.5 size-4 shrink-0" aria-hidden /> {t("shippingNote")}
          </p>
        </div>
      </div>

      <div className="mt-14 grid gap-8 lg:grid-cols-2">
        <Reveal as="section" aria-labelledby="desc-h">
          <h2 id="desc-h" className="mb-4 text-2xl">{pick(product.name, locale)}</h2>
          <p className="text-lg text-charcoal/90">{pick(product.fullDescription, locale)}</p>
          <Callout className="mt-6" icon={<BookOpen />} title={t("careTitle")}>
            {t("careText")}
          </Callout>
        </Reveal>
        <Reveal as="section" delay={120} aria-labelledby="includes-h" className="rounded-[var(--radius-card)] border border-line bg-white p-6">
          <h2 id="includes-h" className="mb-4 text-2xl">{t("includes")}</h2>
          <ul className="grid gap-3">
            {product.includedItems.map((item) => (
              <li key={item.en} className="flex gap-3">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-sage-100 text-forest">
                  <Check className="size-4" aria-hidden />
                </span>
                {pick(item, locale)}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </div>
  );
}
