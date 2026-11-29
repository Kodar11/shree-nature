import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";
import { Logo } from "@/components/layout/logo";

export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <div className="container-page flex flex-col items-center py-24 text-center">
      <Logo size={96} />
      <h1 className="mt-6 text-4xl">{t("title")}</h1>
      <p className="mt-3 max-w-md text-muted">{t("text")}</p>
      <Link href="/" className={`${buttonVariants({ size: "lg" })} mt-8`}>{t("cta")}</Link>
    </div>
  );
}
