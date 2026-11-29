"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/form";

export function ContactForm() {
  const t = useTranslations("contact");
  const locale = useLocale();
  const [state, setState] = React.useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = React.useState<string | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setState("sending");
    setMessage(null);
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        phone: form.get("phone"),
        subject: form.get("subject"),
        orderNumber: form.get("orderNumber"),
        message: form.get("message"),
        website: form.get("website"),
        locale,
      }),
    }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    if (res?.ok) {
      setState("sent");
      setMessage(t("sent", { reference: data.reference ?? "" }));
    } else {
      setState("error");
      setMessage(res?.status === 429 ? t("rate") : t("error"));
    }
  }

  if (state === "sent") {
    return (
      <div role="status" className="flex gap-3 rounded-2xl bg-sage-100 p-5 text-forest">
        <CheckCircle2 className="size-6 shrink-0" aria-hidden /> <p>{message}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <Field label={t("name")} htmlFor="c-name"><Input id="c-name" name="name" required maxLength={80} autoComplete="name" /></Field>
      <Field label={t("email")} htmlFor="c-email"><Input id="c-email" name="email" type="email" required maxLength={120} autoComplete="email" /></Field>
      <Field label={t("phone")} htmlFor="c-phone"><Input id="c-phone" name="phone" type="tel" maxLength={20} autoComplete="tel" /></Field>
      <Field label={t("orderNumber")} htmlFor="c-order"><Input id="c-order" name="orderNumber" maxLength={40} /></Field>
      <Field label={t("subject")} htmlFor="c-subject" className="sm:col-span-2"><Input id="c-subject" name="subject" maxLength={120} /></Field>
      <Field label={t("message")} htmlFor="c-message" className="sm:col-span-2"><Textarea id="c-message" name="message" required minLength={10} maxLength={3000} /></Field>
      {/* Honeypot: hidden from people, tempting for bots. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      {message ? <p role="alert" className="text-sm font-medium text-danger sm:col-span-2">{message}</p> : null}
      <div className="sm:col-span-2">
        <Button type="submit" size="lg" disabled={state === "sending"}>
          {state === "sending" ? <Loader2 className="animate-spin" aria-hidden /> : <Send aria-hidden />}
          {state === "sending" ? t("sending") : t("send")}
        </Button>
        <p className="mt-3 text-sm text-muted">{t("privacy")}</p>
      </div>
    </form>
  );
}
