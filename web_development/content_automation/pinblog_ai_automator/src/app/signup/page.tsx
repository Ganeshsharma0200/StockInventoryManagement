import Link from "next/link";
import { AuthForm } from "@/components/forms/auth-form";

export default function SignupPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 p-4">
      <div className="w-full max-w-md">
        <AuthForm mode="signup" />
        <p className="mt-4 text-center text-sm text-slate-500">
          Already have an account? <Link className="font-medium text-blue-600" href="/login">Login</Link>
        </p>
      </div>
    </main>
  );
}

