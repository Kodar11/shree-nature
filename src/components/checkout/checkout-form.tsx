"use client";

import * as React from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocale, useTranslations } from "next-intl";
import { Loader2, Lock, ShieldCheck, FlaskConical } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import { useCart } from "@/components/cart/cart-provider";
import { OrderSummaryTotals, useCartTotals } from "@/components/cart/cart-view";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, Callout } from "@/components/ui/primitives";
import { Field, Input } from "@/components/ui/form";
import { Combobox } from "@/components/ui/combobox";
import { DISTRICTS_BY_STATE } from "@/data/india-districts";
import type { CalcNakshatra } from "@/components/calculator/types";
import { INDIAN_STATES } from "@/lib/validation/checkout";
import { formatInr } from "@/lib/pricing";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void; on: (event: string, cb: (resp: { error?: { metadata?: { payment_id?: string } } }) => void) => void };
  }
}

interface CreatedOrder {
  orderNumber: string;
  publicToken: string;
  razorpayOrderId: string;
  amountPaise: number;
  currency: "INR";
  keyId: string;
  mode: "test" | "live";
  prefill: { name: string; email: string; contact: string };
}

function loadRazorpay(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

/** Map India Post's district spelling (e.g. "Ahmed Nagar") onto our list ("Ahilyanagar (Ahmednagar)"). */
function matchDistrict(state: string, raw: string): string {
  const key = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");
  const target = key(raw);
  for (const d of DISTRICTS_BY_STATE[state] ?? []) {
    const names = [d, ...(d.match(/\(([^)]+)\)/)?.slice(1) ?? []), d.replace(/\s*\(.*\)$/, "")];
    if (names.some((n) => key(n) === target)) return d;
  }
  return raw;
}

async function postJson(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

export function CheckoutForm({ nakshatras, isDemo }: { nakshatras: CalcNakshatra[]; isDemo: boolean }) {
  const t = useTranslations("checkout");
  const tc = useTranslations("calculator");
  const locale = useLocale() as "en" | "mr";
  const router = useRouter();
  const { items, hydrated, clear } = useCart();
  const totals = useCartTotals(items);
  const [stage, setStage] = React.useState<"form" | "creating" | "paying" | "verifying">("form");
  const [error, setError] = React.useState<string | null>(null);
  const [created, setCreated] = React.useState<CreatedOrder | null>(null);
  const L = (v: { en: string; mr: string }) => (locale === "mr" ? v.mr : v.en);

  const required = locale === "mr" ? "हे आवश्यक आहे" : "This field is required";
  const schema = React.useMemo(
    () =>
      z.object({
        fullName: z.string().trim().min(1, required).max(80),
        email: z.string().trim().email(locale === "mr" ? "योग्य ईमेल भरा" : "Enter a valid email"),
        phone: z.string().trim().regex(/^(?:\+91|0)?[\s-]*[6-9](?:[\s-]*\d){9}$/, locale === "mr" ? "योग्य १० अंकी मोबाइल क्रमांक भरा" : "Enter a valid 10-digit Indian mobile number"),
        addressLine1: z.string().trim().min(1, required).max(120),
        addressLine2: z.string().trim().max(120).optional(),
        locality: z.string().trim().min(1, required).max(80),
        district: z.string().trim().min(1, required).max(60),
        city: z.string().trim().min(1, required).max(60),
        state: z.enum(INDIAN_STATES, { message: locale === "mr" ? "यादीतून राज्य निवडा" : "Choose a state from the list" }),
        pinCode: z.string().trim().regex(/^[1-9]\d{5}$/, locale === "mr" ? "योग्य ६ अंकी पिन कोड भरा" : "Enter a valid 6-digit PIN code"),
        acceptTerms: z.literal(true, { message: locale === "mr" ? "पुढे जाण्यासाठी अटी मान्य करा" : "Please accept the terms to continue" }),
      }),
    [locale, required],
  );
  type FormValues = z.infer<typeof schema>;
  const { register, handleSubmit, control, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onBlur",
    defaultValues: { state: "Maharashtra", district: "", city: "", locality: "" },
  });

  // ── PIN code → state / district / city ────────────────────────────────
  const [pin, setPin] = React.useState<{ status: "idle" | "loading" | "filled" | "notfound" | "error"; places: string[]; city: string | null; district: string | null }>(
    { status: "idle", places: [], city: null, district: null },
  );
  // Lets the handler drop responses for a PIN that was since changed.
  const lastPinRef = React.useRef("");
  const pinField = register("pinCode");
  const stateValue = useWatch({ control, name: "state" }) as string;

  async function lookupPin(raw: string) {
    const value = raw.trim();
    if (!/^[1-9]\d{5}$/.test(value) || value === lastPinRef.current) return;
    lastPinRef.current = value;
    setPin((p) => ({ ...p, status: "loading" }));
    try {
      const res = await fetch(`/api/pincode/${value}`);
      if (lastPinRef.current !== value) return; // a newer PIN was typed meanwhile
      if (res.status === 404) return setPin({ status: "notfound", places: [], city: null, district: null });
      if (!res.ok) return setPin({ status: "error", places: [], city: null, district: null });
      const data = (await res.json()) as { state: string | null; district: string | null; city: string | null; places: string[] };
      const opts = { shouldValidate: true, shouldDirty: true } as const;
      if (data.state) setValue("state", data.state as FormValues["state"], opts);
      const district = data.district ? matchDistrict(data.state ?? "", data.district) : null;
      if (district) setValue("district", district, opts);
      if (data.city) setValue("city", data.city, opts);
      if (data.places.length === 1) setValue("locality", data.places[0], opts);
      setPin({ status: "filled", places: data.places, city: data.city, district });
    } catch {
      if (lastPinRef.current === value) setPin({ status: "error", places: [], city: null, district: null });
    }
  }

  const districtOptions = React.useMemo(() => {
    const list = DISTRICTS_BY_STATE[stateValue] ?? [];
    return pin.district && !list.includes(pin.district) ? [...list, pin.district] : list;
  }, [stateValue, pin.district]);
  const cityOptions = React.useMemo(() => [...new Set([pin.city, pin.district].filter((v): v is string => Boolean(v)))], [pin.city, pin.district]);
  const pinHint = {
    idle: t("pinHint"),
    loading: t("pinLooking"),
    filled: t("pinFilled"),
    notfound: t("pinNotFound"),
    error: t("pinUnavailable"),
  }[pin.status];

  function openCheckout(order: CreatedOrder) {
    if (!window.Razorpay) {
      setError(t("errorGeneric"));
      setStage("form");
      return;
    }
    setStage("paying");
    const rzp = new window.Razorpay({
      key: order.keyId,
      amount: order.amountPaise,
      currency: order.currency,
      order_id: order.razorpayOrderId,
      name: "Shree Nature",
      description: `Order ${order.orderNumber}`,
      image: "/brand/logo-192.png",
      prefill: order.prefill,
      notes: { orderNumber: order.orderNumber },
      theme: { color: "#173D2D" },
      handler: async (resp: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
        setStage("verifying");
        const r = await postJson("/api/payments/verify", {
          orderNumber: order.orderNumber,
          razorpayOrderId: resp.razorpay_order_id,
          razorpayPaymentId: resp.razorpay_payment_id,
          razorpaySignature: resp.razorpay_signature,
        });
        // Go to the status page either way: it shows the server's verified state.
        if (r.ok) clear();
        router.push(`/order/${order.publicToken}`);
      },
      modal: {
        ondismiss: () => {
          void postJson("/api/payments/failed", { orderNumber: order.orderNumber, razorpayOrderId: order.razorpayOrderId });
          setStage("form");
          setError(t("paymentCancelled"));
        },
      },
    });
    rzp.on("payment.failed", (resp) => {
      void postJson("/api/payments/failed", {
        orderNumber: order.orderNumber,
        razorpayOrderId: order.razorpayOrderId,
        razorpayPaymentId: resp.error?.metadata?.payment_id,
      });
      setError(t("paymentFailed"));
    });
    rzp.open();
  }

  async function onSubmit(values: FormValues) {
    setError(null);
    setStage("creating");
    const scriptReady = loadRazorpay();
    const res = await postJson("/api/checkout", {
      customer: { fullName: values.fullName, email: values.email, phone: values.phone },
      address: {
        addressLine1: values.addressLine1,
        addressLine2: values.addressLine2 ?? "",
        locality: values.locality,
        district: values.district,
        city: values.city,
        state: values.state,
        pinCode: values.pinCode,
        country: "IN",
      },
      cart: items.map((i) => ({ id: i.id, productId: i.productId, nakshatraSlug: i.nakshatraSlug, recipientName: i.recipientName ?? "", quantity: i.quantity })),
      acceptTerms: values.acceptTerms,
      locale,
    });
    if (!res.ok) {
      setStage("form");
      setError(res.status === 429 ? t("errorRate") : res.status === 503 ? t("errorConfig") : t("errorGeneric"));
      return;
    }
    const order = res.data as CreatedOrder;
    setCreated(order);
    if (!(await scriptReady)) {
      setStage("form");
      setError(t("errorGeneric"));
      return;
    }
    openCheckout(order);
  }

  if (!hydrated) return <p className="text-muted">…</p>;
  if (items.length === 0 && !created) {
    return (
      <Card className="p-10 text-center">
        <p className="text-lg">{t("emptyCart")}</p>
        <Link href="/discover" className={`${buttonVariants({ size: "lg" })} mt-5`}>{tc("submit")}</Link>
      </Card>
    );
  }

  const busy = stage !== "form";
  const amount = formatInr(created?.amountPaise ?? totals.total, locale);
  const err = (k: keyof FormValues) => errors[k]?.message as string | undefined;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-8 lg:grid-cols-[1fr_24rem]">
      <div className="space-y-6">
        {isDemo ? <Callout tone="gold" icon={<FlaskConical />}>{t("testMode")}</Callout> : null}
        <Card className="p-5 sm:p-6">
          <h2 className="mb-5 text-2xl">{t("contact")}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t("fullName")} htmlFor="fullName" error={err("fullName")} className="sm:col-span-2">
              <Input id="fullName" autoComplete="name" aria-invalid={!!errors.fullName} {...register("fullName")} />
            </Field>
            <Field label={t("email")} htmlFor="email" error={err("email")}>
              <Input id="email" type="email" inputMode="email" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} />
            </Field>
            <Field label={t("phone")} htmlFor="phone" hint={t("phoneHint")} error={err("phone")}>
              <Input id="phone" type="tel" inputMode="tel" autoComplete="tel-national" aria-invalid={!!errors.phone} {...register("phone")} />
            </Field>
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <h2 className="mb-5 text-2xl">{t("delivery")}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t("address1")} htmlFor="addressLine1" error={err("addressLine1")} className="sm:col-span-2">
              <Input id="addressLine1" autoComplete="address-line1" aria-invalid={!!errors.addressLine1} {...register("addressLine1")} />
            </Field>
            <Field label={t("address2")} htmlFor="addressLine2" className="sm:col-span-2">
              <Input id="addressLine2" autoComplete="address-line2" {...register("addressLine2")} />
            </Field>
            <Field
              label={t("pin")}
              htmlFor="pinCode"
              error={err("pinCode")}
              className="sm:col-span-2"
              hint={
                <span aria-live="polite" className={pin.status === "filled" ? "text-forest" : pin.status === "notfound" || pin.status === "error" ? "text-gold-700" : undefined}>
                  {pin.status === "loading" ? <Loader2 className="mr-1 inline size-3.5 animate-spin align-[-2px]" aria-hidden /> : null}
                  {pinHint}
                </span>
              }
            >
              <Input
                id="pinCode"
                inputMode="numeric"
                maxLength={6}
                autoComplete="postal-code"
                placeholder="e.g. 411001"
                className="sm:max-w-56"
                aria-invalid={!!errors.pinCode}
                {...pinField}
                onChange={(e) => {
                  void pinField.onChange(e);
                  void lookupPin(e.target.value);
                }}
              />
            </Field>
            <Field label={t("state")} htmlFor="state" error={err("state")}>
              <Controller
                control={control}
                name="state"
                render={({ field }) => (
                  <Combobox
                    id="state"
                    ref={field.ref}
                    name={field.name}
                    value={(field.value as string) ?? ""}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    options={INDIAN_STATES}
                    allowCustom={false}
                    autoComplete="address-level1"
                    placeholder={t("statePlaceholder")}
                    emptyText={t("noStateMatch")}
                    toggleLabel={t("showAll")}
                    invalid={!!errors.state}
                  />
                )}
              />
            </Field>
            <Field label={t("district")} htmlFor="district" error={err("district")}>
              <Controller
                control={control}
                name="district"
                render={({ field }) => (
                  <Combobox
                    id="district"
                    ref={field.ref}
                    name={field.name}
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    options={districtOptions}
                    placeholder={t("districtPlaceholder")}
                    emptyText={t("noMatches")}
                    toggleLabel={t("showAll")}
                    invalid={!!errors.district}
                  />
                )}
              />
            </Field>
            <Field label={t("city")} htmlFor="city" error={err("city")}>
              <Controller
                control={control}
                name="city"
                render={({ field }) => (
                  <Combobox
                    id="city"
                    ref={field.ref}
                    name={field.name}
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    options={cityOptions}
                    autoComplete="address-level2"
                    placeholder={t("cityPlaceholder")}
                    emptyText={t("noMatches")}
                    toggleLabel={t("showAll")}
                    invalid={!!errors.city}
                  />
                )}
              />
            </Field>
            <Field label={t("locality")} htmlFor="locality" error={err("locality")}>
              <Controller
                control={control}
                name="locality"
                render={({ field }) => (
                  <Combobox
                    id="locality"
                    ref={field.ref}
                    name={field.name}
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    options={pin.places}
                    autoComplete="address-level3"
                    placeholder={t("localityPlaceholder")}
                    emptyText={t("noMatches")}
                    toggleLabel={t("showAll")}
                    invalid={!!errors.locality}
                  />
                )}
              />
            </Field>
            <Field label={t("country")} htmlFor="country" className="sm:col-span-2">
              <Input id="country" value={t("india")} readOnly disabled />
            </Field>
          </div>
        </Card>
        <p className="flex gap-2 text-sm text-muted"><Lock className="mt-0.5 size-4 shrink-0" aria-hidden /> {t("noBirthData")}</p>
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <Card className="p-5">
          <h2 className="mb-4 text-xl">{t("summary")}</h2>
          <ul className="mb-4 space-y-2 text-[0.95rem]">
            {items.map((i) => {
              const n = nakshatras.find((x) => x.slug === i.nakshatraSlug);
              return (
                <li key={i.id} className="flex justify-between gap-3">
                  <span>{n ? L(n.tree) : i.nakshatraSlug}{i.recipientName ? <span className="text-muted"> · {i.recipientName}</span> : null}</span>
                  <span className="shrink-0 text-muted">× {i.quantity}</span>
                </li>
              );
            })}
          </ul>
          <OrderSummaryTotals {...totals} />

          <label className="mt-5 flex cursor-pointer gap-3 text-sm">
            <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-[var(--color-forest)]" aria-invalid={!!errors.acceptTerms} {...register("acceptTerms")} />
            <span>
              {t.rich("terms", {
                terms: () => <Link href="/policies/terms" target="_blank" className="underline">{t("termsLink")}</Link>,
                privacy: () => <Link href="/policies/privacy" target="_blank" className="underline">{t("privacyLink")}</Link>,
                refund: () => <Link href="/policies/cancellation-refund" target="_blank" className="underline">{t("refundLink")}</Link>,
              })}
            </span>
          </label>
          {errors.acceptTerms ? <p role="alert" className="mt-1 text-sm text-danger">{err("acceptTerms")}</p> : null}

          {error ? <p role="alert" className="mt-4 rounded-xl bg-danger-50 px-3 py-2 text-sm font-medium text-danger">{error}</p> : null}

          {created && stage === "form" ? (
            <Button size="lg" className="mt-5 w-full" onClick={() => openCheckout(created)}>{t("retry")}</Button>
          ) : (
            <Button type="submit" size="lg" className="mt-5 w-full" disabled={busy} data-testid="pay-button">
              {busy ? <Loader2 className="animate-spin" aria-hidden /> : <ShieldCheck aria-hidden />}
              {stage === "verifying" ? t("verifying") : busy ? t("processing") : isDemo ? t("payTest", { amount }) : t("pay", { amount })}
            </Button>
          )}
          <p className="mt-3 flex gap-2 text-xs text-muted"><Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden /> {t("secure")}</p>
        </Card>
      </aside>
    </form>
  );
}
