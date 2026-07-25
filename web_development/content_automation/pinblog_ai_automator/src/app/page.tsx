import Link from "next/link";
import { ArrowRight, Bot, CalendarClock, Pin } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <nav className="flex items-center justify-between px-6 py-5 lg:px-10">
        <Link href="/" className="text-lg font-semibold">PinBlog AI Automator</Link>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm text-slate-300">Login</Link>
          <Button asChild>
            <Link href="/signup">Start free</Link>
          </Button>
        </div>
      </nav>
      <section className="grid min-h-[78vh] items-center gap-10 px-6 py-10 lg:grid-cols-[1fr_520px] lg:px-10">
        <div className="max-w-3xl">
          <p className="mb-4 inline-flex rounded-full bg-blue-500/15 px-3 py-1 text-sm text-blue-200">Daily 9:00 AM IST automation</p>
          <h1 className="text-4xl font-semibold leading-tight lg:text-6xl">Publish Blogger posts and Pinterest Pins from one workflow.</h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-300">
            Connect Gemini, Blogger, and Pinterest. Generate SEO blog posts, publish to Blogger, create a Pin on your selected board, and send Pinterest traffic to the Blogger post URL.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/signup">Create your workspace <ArrowRight className="h-4 w-4" /></Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/login">Login</Link>
            </Button>
          </div>
        </div>
        <div className="rounded-lg border border-white/10 bg-white/10 p-4 shadow-2xl">
          <div className="rounded-lg bg-white p-5 text-slate-950">
            <div className="grid gap-3">
              {[
                ["Gemini", "SEO blog package generated", Bot],
                ["Blogger", "Post URL saved", CalendarClock],
                ["Pinterest", "Pin links to Blogger URL", Pin]
              ].map(([title, text, Icon]) => (
                <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-4" key={String(title)}>
                  <Icon className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-medium">{title as string}</p>
                    <p className="text-sm text-slate-500">{text as string}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

