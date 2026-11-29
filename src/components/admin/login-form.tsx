"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogIn } from "lucide-react";
import { authClient } from "@/lib/auth/client";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { Card } from "@/components/ui/primitives";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const el = e.currentTarget;
    const form = new FormData(el);
    setBusy(true);
    setError(null);
    const { error } = await authClient.signIn.email({
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
    });
    setBusy(false);
    if (error) {
      const pw = el.elements.namedItem("password");
      if (pw instanceof HTMLInputElement) pw.value = "";
      setError(error.status === 429 ? "Too many sign-in attempts. Please wait 15 minutes and try again." : "Email or password is incorrect.");
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <Card className="p-6">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email" htmlFor="admin-email">
          <Input id="admin-email" name="email" type="email" autoComplete="username" required />
        </Field>
        <Field label="Password" htmlFor="admin-password">
          <Input id="admin-password" name="password" type="password" autoComplete="current-password" required />
        </Field>
        {error ? <p role="alert" className="text-sm font-medium text-danger">{error}</p> : null}
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? <Loader2 className="animate-spin" aria-hidden /> : <LogIn aria-hidden />} Sign in
        </Button>
      </form>
    </Card>
  );
}
