"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export default function ErrorBoundary({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("error");
  const tc = useTranslations("common");
  return (
    <div className="container-page py-24 text-center">
      <h1 className="text-4xl">{t("title")}</h1>
      <p className="mx-auto mt-3 max-w-md text-muted">{t("text")}</p>
      <Button size="lg" className="mt-8" onClick={reset}>{tc("tryAgain")}</Button>
    </div>
  );
}
