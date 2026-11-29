import { LoginForm } from "@/components/admin/login-form";
import { Logo } from "@/components/layout/logo";

export default function AdminLoginPage() {
  return (
    <main id="main" className="flex min-h-dvh items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <Logo size={72} />
          <h1 className="mt-4 text-2xl">Shree Nature · Admin</h1>
          <p className="mt-1 text-sm text-muted">Sign in with an allowlisted admin account.</p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
