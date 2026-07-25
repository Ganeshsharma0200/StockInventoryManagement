'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

export default function SettingsForm() {
  const { data: session } = useSession();
  const router = useRouter();
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [captionStyle, setCaptionStyle] = useState('mrbeast');
  const [autoCrop, setAutoCrop] = useState(true);

  // Usage state
  const [usage, setUsage] = useState<{ videos_used: number; videos_limit: number; plan: string } | null>(null);

  useEffect(() => {
    if (session?.user?.name) {
      setName(session.user.name);
    }
    // Fetch usage
    api.payments.usage()
      .then((data) => setUsage(data as unknown as { videos_used: number; videos_limit: number; plan: string }))
      .catch(() => {});
  }, [session]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.users.update({ name } as Record<string, unknown>);
    } catch {
      // Silently fail
    } finally {
      setTimeout(() => setSaving(false), 500);
    }
  };

  const usagePercent = usage ? Math.round((usage.videos_used / usage.videos_limit) * 100) : 0;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Profile Section */}
      <div className="glass rounded-xl border border-border p-6 space-y-4">
        <h3 className="text-lg font-semibold text-foreground">Profile</h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1.5">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-surface/60 border border-border text-foreground focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1.5">Email</label>
            <input
              type="email"
              value={session?.user?.email || ''}
              disabled
              className="w-full px-3 py-2.5 rounded-lg bg-surface/30 border border-border text-muted-foreground cursor-not-allowed"
            />
            <p className="text-xs text-muted mt-1">Email cannot be changed (linked to Google).</p>
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2.5 rounded-lg gradient-primary text-white font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Plan & Usage Section */}
      <div className="glass rounded-xl border border-border p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground">Plan & Usage</h3>
          <span className="px-3 py-1 rounded-full text-xs font-medium bg-primary/20 text-primary capitalize">
            {usage?.plan || 'free'}
          </span>
        </div>

        {usage && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Videos this month</span>
              <span className="text-foreground font-medium">{usage.videos_used} / {usage.videos_limit}</span>
            </div>
            <div className="h-2 rounded-full bg-surface-light overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${usagePercent >= 90 ? 'bg-error' : usagePercent >= 70 ? 'bg-warning' : 'bg-primary'}`}
                style={{ width: `${Math.min(usagePercent, 100)}%` }}
              />
            </div>
          </div>
        )}

        <button
          onClick={() => router.push('/billing')}
          className="px-4 py-2 rounded-lg border border-primary/50 text-primary text-sm font-medium hover:bg-primary/10 transition-colors"
        >
          Upgrade Plan
        </button>
      </div>

      {/* Preferences Section */}
      <div className="glass rounded-xl border border-border p-6 space-y-4">
        <h3 className="text-lg font-semibold text-foreground">Preferences</h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1.5">Default Caption Style</label>
            <select
              value={captionStyle}
              onChange={(e) => setCaptionStyle(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-surface/60 border border-border text-foreground focus:outline-none focus:border-primary/50"
            >
              <option value="mrbeast">MrBeast (Bold, Animated)</option>
              <option value="minimal">Minimal (Clean)</option>
              <option value="neon">Neon (Colorful)</option>
              <option value="karaoke">Karaoke (Word-by-word)</option>
            </select>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">Auto Face Crop</p>
              <p className="text-xs text-muted-foreground">Automatically center-crop on detected faces</p>
            </div>
            <button
              onClick={() => setAutoCrop(!autoCrop)}
              className={`relative w-11 h-6 rounded-full transition-colors ${autoCrop ? 'bg-primary' : 'bg-surface-light'}`}
            >
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${autoCrop ? 'translate-x-5' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
