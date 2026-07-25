import Link from "next/link";
import { AuthForm } from "@/components/forms/auth-form";

export default function LoginPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 p-4">
      <div className="w-full max-w-md">
        <AuthForm mode="login" />
        <p className="mt-4 text-center text-sm text-slate-500">
          New here? <Link className="font-medium text-blue-600" href="/signup">Create account</Link>
        </p>
      </div>
    </main>
  );
}

