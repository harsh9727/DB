'use client';

import React from 'react';
import { Image as ImageIcon, Film, Music } from 'lucide-react';
import type { MediaPickerKind } from './MediaPickerModal';

export function SectionCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-rose-300/20 bg-burgundy-900/40 p-4 sm:p-5 shadow-md space-y-4">
      <div className="border-b border-rose-300/10 pb-3">
        <h3 className="font-serif text-lg font-semibold text-cream-50">{title}</h3>
        {description && (
          <p className="mt-0.5 text-xs text-rose-200/70">{description}</p>
        )}
      </div>
      {children}
    </div>
  );
}

export function FieldInput({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  helper,
}: {
  label: string;
  value: string | number;
  onChange: (val: string) => void;
  placeholder?: string;
  type?: 'text' | 'number' | 'password';
  helper?: string;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-rose-100/90">
        {label}
      </label>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-rose-300/20 bg-burgundy-950/80 px-3.5 py-2.5 text-sm text-cream-50 placeholder-rose-200/35 outline-none focus:border-rose-400 focus:ring-1 focus:ring-rose-400/40 select-text"
      />
      {helper && (
        <p className="mt-1 text-[11px] text-rose-200/55">{helper}</p>
      )}
    </div>
  );
}

export function FieldTextArea({
  label,
  value,
  onChange,
  rows = 3,
  placeholder,
  helper,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  rows?: number;
  placeholder?: string;
  helper?: string;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-rose-100/90">
        {label}
      </label>
      <textarea
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-rose-300/20 bg-burgundy-950/80 px-3.5 py-2.5 text-sm text-cream-50 placeholder-rose-200/35 outline-none focus:border-rose-400 focus:ring-1 focus:ring-rose-400/40 select-text"
      />
      {helper && (
        <p className="mt-1 text-[11px] text-rose-200/55">{helper}</p>
      )}
    </div>
  );
}

export function ImageField({
  label,
  value,
  onChange,
  onOpenPicker,
  helper,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  onOpenPicker: () => void;
  helper?: string;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-rose-100/90">
        {label}
      </label>
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-rose-300/25 bg-black/40">
          {value ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={value}
              alt={label}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-rose-300/40">
              <ImageIcon className="h-5 w-5" />
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="flex-1 rounded-xl border border-rose-300/20 bg-burgundy-950/80 px-3 py-2 text-xs sm:text-sm text-cream-50 outline-none focus:border-rose-400 select-text"
          />
          <button
            type="button"
            onClick={onOpenPicker}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-champagne/35 bg-burgundy-950/90 px-4 py-2 text-xs font-semibold text-champagne hover:bg-champagne/15 transition-colors cursor-pointer shrink-0"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            <span>Pick / Upload</span>
          </button>
        </div>
      </div>
      {helper && (
        <p className="mt-1 text-[11px] text-rose-200/55">{helper}</p>
      )}
    </div>
  );
}

export function MediaField({
  label,
  mediaKind,
  value,
  onChange,
  onOpenPicker,
  helper,
}: {
  label: string;
  mediaKind: MediaPickerKind;
  value: string;
  onChange: (val: string) => void;
  onOpenPicker: () => void;
  helper?: string;
}) {
  const Icon =
    mediaKind === 'video' ? Film : mediaKind === 'audio' ? Music : ImageIcon;

  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-rose-100/90">
        {label}
      </label>
      <div className="flex flex-col gap-2.5">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {mediaKind === 'video' ? (
            <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-rose-300/25 bg-black/50 flex items-center justify-center">
              {value ? (
                <video
                  src={value}
                  muted
                  playsInline
                  preload="metadata"
                  className="h-full w-full object-cover"
                />
              ) : (
                <Film className="h-5 w-5 text-rose-300/40" />
              )}
            </div>
          ) : mediaKind === 'image' ? (
            <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-rose-300/25 bg-black/40 flex items-center justify-center">
              {value ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={value}
                  alt={label}
                  className="h-full w-full object-cover"
                />
              ) : (
                <ImageIcon className="h-5 w-5 text-rose-300/40" />
              )}
            </div>
          ) : null}

          <div className="flex flex-1 flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={
                mediaKind === 'video'
                  ? '/uploads/memory-video.mp4'
                  : mediaKind === 'audio'
                  ? '/audio/memories-background.mp3'
                  : '/memories/memory-01.jpg'
              }
              className="flex-1 rounded-xl border border-rose-300/20 bg-burgundy-950/80 px-3 py-2 text-xs sm:text-sm text-cream-50 outline-none focus:border-rose-400 select-text"
            />
            <button
              type="button"
              onClick={onOpenPicker}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-champagne/35 bg-burgundy-950/90 px-4 py-2 text-xs font-semibold text-champagne hover:bg-champagne/15 transition-colors cursor-pointer shrink-0"
            >
              <Icon className="h-3.5 w-3.5" />
              <span>Pick / Upload</span>
            </button>
          </div>
        </div>

        {mediaKind === 'audio' && value && (
          <audio
            src={value}
            controls
            preload="metadata"
            className="h-9 w-full max-w-md"
          />
        )}
      </div>
      {helper && (
        <p className="mt-1 text-[11px] text-rose-200/55">{helper}</p>
      )}
    </div>
  );
}
