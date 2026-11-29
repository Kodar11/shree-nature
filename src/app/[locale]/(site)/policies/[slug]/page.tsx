import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import { FileWarning } from "lucide-react";
import { getPolicy, policies } from "@/content/policies";
import { PageHero } from "@/components/layout/page-hero";
import { OwnerText } from "@/components/owner-text";
import { Callout } from "@/components/ui/primitives";
import { pageMetadata } from "@/lib/seo";
import { pick } from "@/lib/utils";

export function generateStaticParams() {
  return policies.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/policies/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const locale = await rootLocale();
  const policy = getPolicy(slug);
  if (!policy) return {};
  return pageMetadata({ locale, path: `/policies/${slug}`, title: pick(policy.title, locale), description: pick(policy.description, locale) });
}

export default async function PolicyPage({ params }: PageProps<"/[locale]/policies/[slug]">) {
  const { slug } = await params;
  const locale = await rootLocale();
  const policy = getPolicy(slug);
  if (!policy) notFound();

  return (
    <>
    <PageHero tone="dawn" compact eyebrow={locale === "mr" ? "धोरणे" : "Policies"} title={pick(policy.title, locale)} intro={pick(policy.description, locale)} />
    <div className="container-page pb-16 pt-4">
      <div className="prose-sn mx-auto">
        <Callout tone="gold" icon={<FileWarning />} className="mb-6">
          {locale === "mr"
            ? "हा अजून मसुदा आहे. वेबसाइट प्रत्यक्ष सुरू होण्याआधी मालकाने (आणि शक्य असल्यास वकिलाने) तो तपासणे आवश्यक आहे. हा कायदेशीर सल्ला नाही."
            : "This is a draft. It must be reviewed with the owner (and ideally a lawyer) before the live launch. It is not legal advice."}
        </Callout>
        {policy.sections.map((s) => (
          <section key={s.heading.en}>
            <h2>{pick(s.heading, locale)}</h2>
            {pick(s.body, locale).map((p, i) => (
              <p key={i}><OwnerText text={p} /></p>
            ))}
          </section>
        ))}
      </div>
    </div>
    </>
  );
}
