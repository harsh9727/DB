'use client';

import React, { useState } from 'react';
import { Lock, Eye, EyeOff, ArrowRight, Heart, AlertCircle } from 'lucide-react';
import type { SiteContentConfig } from '@/lib/cms/siteContentSchema';
import type { PublicMediaAssets } from '@/lib/cms/cmsServer';

interface AdminLoginScreenProps {
  onSuccess: (
    passcode: string,
    content: SiteContentConfig,
    mediaAssets: PublicMediaAssets
  ) => void;
}

export function AdminLoginScreen({ onSuccess }: AdminLoginScreenProps) {
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim()) {
      setError('Please enter your admin passcode.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/cms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify', passcode: passcode.trim() }),
      });

      const data = (await res.json()) as {
        valid?: boolean;
        content?: SiteContentConfig;
        mediaImages?: string[];
        mediaAssets?: PublicMediaAssets;
      };

      if (!res.ok || !data.valid || !data.content) {
        setError('Incorrect admin passcode. Please try again.');
        return;
      }

      onSuccess(
        passcode.trim(),
        data.content,
        data.mediaAssets ?? {
          images: data.mediaImages ?? [],
          videos: [],
          audios: [],
        }
      );
    } catch {
      setError('Unable to reach server. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gradient-to-br from-[#160206] via-[#26060f] to-[#120205] p-4 select-text">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(244,63,94,0.16)_0%,_transparent_65%)]" />

      <div className="glass-romantic-card relative z-10 w-full max-w-md rounded-3xl p-7 sm:p-9 shadow-2xl border border-rose-300/25 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-rose-600 to-pink-400 text-white shadow-lg shadow-rose-600/35">
          <Lock className="h-7 w-7" />
        </div>

        <h1 className="font-playfair italic text-2xl sm:text-3xl font-bold text-cream-50">
          Surprise Admin Panel
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm text-rose-200/80">
          Manage all steps, photos, quiz questions, memories, and your love letter.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4 text-left">
          <div className="relative">
            <label htmlFor="admin-passcode" className="mb-1.5 block text-xs font-medium text-rose-100">
              Admin Passcode
            </label>
            <div className="relative">
              <input
                id="admin-passcode"
                type={showPasscode ? 'text' : 'password'}
                value={passcode}
                onChange={(e) => {
                  setPasscode(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Enter admin passcode..."
                autoFocus
                className="glass-input h-12 w-full rounded-xl pl-4 pr-11 text-sm text-cream-50 placeholder-rose-200/40 outline-none focus:ring-2 focus:ring-rose-400/50"
              />
              <button
                type="button"
                onClick={() => setShowPasscode((prev) => !prev)}
                aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-rose-200/70 hover:text-white cursor-pointer"
              >
                {showPasscode ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/75 px-3 py-2 text-xs text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="btn-romantic flex h-12 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold text-white shadow-lg disabled:opacity-60 cursor-pointer"
          >
            <span>{isLoading ? 'Verifying...' : 'Open Admin Dashboard'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-5 flex flex-col items-center gap-2 border-t border-rose-300/15 pt-4 text-[11px] text-rose-200/65">
          <span>
            Default passcode: <code className="rounded bg-black/40 px-1.5 py-0.5 text-champagne">admin123</code> (changeable inside Security tab)
          </span>
          <a
            href="/"
            className="inline-flex items-center gap-1 text-rose-300 hover:text-white transition-colors"
          >
            <Heart className="h-3 w-3 fill-current" />
            <span>Back to Birthday Website</span>
          </a>
        </div>
      </div>
    </div>
  );
}
