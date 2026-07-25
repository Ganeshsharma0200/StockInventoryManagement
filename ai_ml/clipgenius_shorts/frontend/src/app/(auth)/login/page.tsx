'use client';

import { signIn } from 'next-auth/react';
import Logo from '@/components/shared/Logo';

const features = [
  {
    title: 'AI-Powered Clips',
    description: 'Our AI identifies the most viral-worthy moments from your long-form videos automatically.',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </svg>
    ),
    gradient: 'from-purple-500/20 to-blue-500/20',
    iconColor: 'text-purple-400',
  },
  {
    title: 'Viral Score Prediction',
    description: 'Get AI-predicted viral scores for each generated short to focus on winners.',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
    ),
    gradient: 'from-amber-500/20 to-rose-500/20',
    iconColor: 'text-amber-400',
  },
  {
    title: 'Auto Captions & Crop',
    description: 'Automatically add trending caption styles and smart-crop to 9:16 portrait format.',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
        <line x1="7" y1="2" x2="7" y2="22" />
        <line x1="17" y1="2" x2="17" y2="22" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <line x1="2" y1="7" x2="7" y2="7" />
        <line x1="2" y1="17" x2="7" y2="17" />
        <line x1="17" y1="17" x2="22" y2="17" />
        <line x1="17" y1="7" x2="22" y2="7" />
      </svg>
    ),
    gradient: 'from-emerald-500/20 to-cyan-500/20',
    iconColor: 'text-emerald-400',
  },
];

export default function LoginPage() {
  const handleGoogleSignIn = () => {
    signIn('google', { callbackUrl: '/dashboard' });
  };

  return (
    <div className="flex flex-col items-center px-4 py-12 max-w-lg mx-auto">
      {/* Logo */}
      <div className="animate-slide-up">
        <Logo size="lg" />
      </div>

      {/* Tagline */}
      <p className="mt-3 text-lg text-muted-foreground text-center animate-slide-up" style={{ animationDelay: '0.1s' }}>
        AI-Powered Video Shorts Generator
      </p>

      {/* Login Card */}
      <div
        className="w-full mt-10 glass-strong rounded-2xl p-8 animate-slide-up"
        style={{ animationDelay: '0.2s' }}
      >
        <h2 className="text-xl font-semibold text-foreground text-center mb-2">
          Welcome back
        </h2>
        <p className="text-sm text-muted-foreground text-center mb-8">
          Sign in to start creating viral shorts
        </p>

        {/* Google Sign In — wired to Auth.js */}
        <button
          onClick={handleGoogleSignIn}
          className="w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl bg-white text-gray-800 font-medium text-sm hover:bg-gray-50 transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] shadow-lg cursor-pointer"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24">
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
          </svg>
          Continue with Google
        </button>

        {/* Divider */}
        <div className="flex items-center gap-3 my-6">
          <div className="flex-1 h-px bg-border" />
          <span className="text-xs text-muted uppercase tracking-wider">or</span>
          <div className="flex-1 h-px bg-border" />
        </div>

        {/* Email sign in (placeholder) */}
        <div className="space-y-3">
          <input
            type="email"
            placeholder="Enter your email"
            className="w-full px-4 py-3 rounded-xl bg-surface/60 border border-border text-sm text-foreground placeholder:text-muted transition-all focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
          />
          <button className="w-full py-3 rounded-xl gradient-primary text-white font-medium text-sm hover:opacity-90 transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] shadow-lg shadow-primary/20 cursor-pointer">
            Continue with Email
          </button>
        </div>

        {/* Terms */}
        <p className="mt-6 text-[11px] text-muted text-center leading-relaxed">
          By continuing, you agree to our{' '}
          <span className="text-primary-light hover:underline cursor-pointer">Terms of Service</span>
          {' '}and{' '}
          <span className="text-primary-light hover:underline cursor-pointer">Privacy Policy</span>
        </p>
      </div>

      {/* Feature cards */}
      <div className="w-full mt-12 grid gap-4">
        {features.map((feature, idx) => (
          <div
            key={feature.title}
            className="glass rounded-xl p-5 flex items-start gap-4 animate-slide-up hover:-translate-y-0.5 transition-transform duration-300"
            style={{ animationDelay: `${0.3 + idx * 0.1}s` }}
          >
            <div
              className={`shrink-0 p-2.5 rounded-xl bg-gradient-to-br ${feature.gradient} ${feature.iconColor}`}
            >
              {feature.icon}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground">{feature.title}</h3>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                {feature.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
