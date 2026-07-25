import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Zap, TrendingUp, BarChart3, Shield, Brain, Smartphone } from "lucide-react";

export default async function Home() {
  const { userId } = await auth();

  if (userId) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 overflow-hidden">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-20 left-10 w-48 sm:w-72 h-48 sm:h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" />
        <div className="absolute top-40 right-10 w-48 sm:w-72 h-48 sm:h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse animation-delay-2000" />
        <div className="absolute bottom-20 left-1/3 w-48 sm:w-72 h-48 sm:h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse animation-delay-4000" />
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Hero Section */}
        <div className="min-h-screen flex flex-col items-center justify-center px-4 pt-20 sm:pt-32">
          {/* Badge */}
          <div className="mb-6 sm:mb-8 inline-flex items-center gap-2 px-3 sm:px-4 py-2 bg-white/10 border border-white/20 rounded-full backdrop-blur-sm hover:bg-white/20 transition-all text-xs sm:text-sm">
            <Zap className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-400 flex-shrink-0" />
            <span className="text-white font-medium">Powered by AI & Advanced Analytics</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white text-center mb-4 sm:mb-6 leading-tight">
            Your Financial <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400">Life Simplified</span>
          </h1>

          {/* Subheading */}
          <p className="text-base sm:text-lg md:text-xl text-slate-300 text-center mb-8 sm:mb-12 max-w-2xl px-2">
            Track, analyze, and optimize your finances with AI-powered insights. Manage multiple accounts, budgets, and get smart recommendations—all in one beautiful platform.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-12 sm:mb-16 w-full sm:w-auto px-2 sm:px-0">
            <Link href="/sign-up" className="group w-full sm:w-auto">
              <Button type="button" className="w-full sm:w-auto bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-6 sm:px-8 py-3 sm:py-6 text-base sm:text-lg font-semibold rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl hover:scale-105">
                Get Started Free
                <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link href="/sign-in" className="group">
              <Button variant="outline" className="w-full sm:w-auto border-white/30 text-white hover:bg-white/10 px-8 py-6 text-lg font-semibold rounded-xl backdrop-blur-sm transition-all duration-300 hover:border-white/50">
                Sign In
              </Button>
            </Link>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20 max-w-4xl">
            {[
              { icon: Brain, title: "AI Receipt Scanner", desc: "Snap & auto-fill transactions instantly" },
              { icon: BarChart3, title: "Smart Analytics", desc: "Track spending patterns & trends" },
              { icon: TrendingUp, title: "Budget Goals", desc: "Set & monitor monthly budgets" },
            ].map((feature, i) => (
              <div key={i} className="group relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl opacity-0 group-hover:opacity-100 blur transition-opacity duration-300" />
                <div className="relative bg-slate-900/50 border border-white/10 p-6 rounded-xl backdrop-blur-sm group-hover:border-white/30 transition-all duration-300">
                  <div className="bg-gradient-to-r from-blue-500 to-purple-600 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-white font-bold text-lg mb-2">{feature.title}</h3>
                  <p className="text-slate-400 text-sm">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Features Section */}
        <div className="py-24 px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl md:text-5xl font-bold text-center text-white mb-16">Everything you need for financial mastery</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                { icon: Smartphone, title: "Multi-Account Support", desc: "Manage personal, work, and savings accounts in one place" },
                { icon: Brain, title: "AI Insights", desc: "Get personalized spending habits and savings recommendations" },
                { icon: Shield, title: "Bank-Level Security", desc: "Your data is protected with enterprise-grade encryption" },
                { icon: TrendingUp, title: "Real-time Analytics", desc: "Watch your finances update as you spend" },
                { icon: BarChart3, title: "Budget Alerts", desc: "Get notified before you exceed your budget limits" },
                { icon: Zap, title: "Automation", desc: "Auto-categorize transactions and schedule recurring payments" },
              ].map((feature, i) => (
                <div key={i} className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-white/10 p-8 rounded-2xl backdrop-blur-sm hover:border-white/20 transition-all duration-300 hover:scale-105">
                  <div className="bg-gradient-to-r from-blue-500 to-purple-600 w-14 h-14 rounded-xl flex items-center justify-center mb-6">
                    <feature.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-white font-bold text-lg mb-3">{feature.title}</h3>
                  <p className="text-slate-400">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="py-16 px-4 border-t border-white/10">
          <div className="max-w-4xl mx-auto text-center">
            <h3 className="text-3xl md:text-4xl font-bold text-white mb-6">Ready to transform your finances?</h3>
            <p className="text-slate-400 mb-8 text-lg">Join thousands who are already taking control of their money with AI Finance Platform</p>
            <Link href="/sign-up">
              <Button className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-8 py-6 text-lg font-semibold rounded-xl">
                Start Free Today
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
