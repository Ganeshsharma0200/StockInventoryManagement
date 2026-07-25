import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" />
        <div className="absolute top-40 right-10 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse animation-delay-2000" />
        <div className="absolute bottom-20 left-1/3 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse animation-delay-4000" />
      </div>

      {/* Sign In Card */}
      <div className="relative z-10">
        <div className="bg-slate-900/50 border border-white/10 rounded-2xl backdrop-blur-xl p-8 w-full max-w-md shadow-2xl">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-white mb-2">Welcome Back</h1>
            <p className="text-slate-400">Sign in to your AI Finance Platform account</p>
          </div>

          <style>{`
            .cl-card { background: transparent !important; border: none !important; }
            .cl-headerTitle, .cl-formFieldLabel, .cl-button { color: white !important; }
            .cl-formFieldInput { background: #1e293b !important; border: 1px solid #334155 !important; color: white !important; }
            .cl-footerActionLink { color: #60a5fa !important; }
            .cl-dividerText { color: #cbd5e1 !important; }
            * { color: white !important; }
          `}</style>

          <div className="mb-6">
            <SignIn 
              appearance={{
                elements: {
                  rootBox: "w-full",
                  card: "bg-transparent border-0 shadow-none",
                  cardBox: "bg-transparent",
                  header: "mb-6",
                  headerTitle: "text-white text-2xl font-bold",
                  headerSubtitle: "text-slate-300",
                  socialButtonsBlockButton: "bg-slate-800 border border-slate-700 text-white hover:bg-slate-700",
                  formButtonPrimary: "bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold",
                  formFieldInput: "bg-slate-800 border border-slate-700 text-white placeholder-slate-500",
                  formFieldLabel: "text-slate-200 font-semibold",
                  footerActionLink: "text-blue-400 hover:text-blue-300 font-bold",
                  dividerLine: "bg-slate-700",
                  dividerText: "text-slate-400 font-bold",
                },
                variables: {
                  colorPrimary: "#3b82f6",
                  colorBackground: "#0f172a",
                  colorInputBackground: "#1e293b",
                  colorInputText: "#f1f5f9",
                  colorText: "#f1f5f9",
                  colorTextSecondary: "#cbd5e1",
                },
              }}
              signUpUrl="/sign-up"
            />
          </div>

          <div className="pt-6 border-t border-white/10">
            <p className="text-center text-sm text-slate-400">
              Don't have an account?{" "}
              <a href="/sign-up" className="text-blue-400 hover:text-blue-300 font-semibold transition-colors">
                Create one
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
