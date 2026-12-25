'use client';

import React, { useState } from 'react';
import { Plus, X, Image as ImageIcon, Film } from 'lucide-react';
import type { SiteContentConfig } from '@/lib/cms/siteContentSchema';
import {
  FieldInput,
  FieldTextArea,
  ImageField,
  MediaField,
  SectionCard,
  SegmentedToggle,
} from '../AdminFormPrimitives';
import type { MediaPickerKind } from '@/types/shared.types';

export function GeneralEditor({
  content,
  onChange,
  onPickImage,
  onPickMedia,
}: {
  content: SiteContentConfig;
  onChange: (next: SiteContentConfig) => void;
  onPickImage: (currentUrl: string, onSelect: (url: string) => void) => void;
  onPickMedia: (
    currentUrl: string,
    onSelect: (url: string) => void,
    mediaKind?: MediaPickerKind
  ) => void;
}) {
  const [newPassword, setNewPassword] = useState('');
  const g = content.general;

  const updateGeneral = (patch: Partial<typeof g>) => {
    onChange({
      ...content,
      general: {
        ...g,
        ...patch,
      },
    });
  };

  const updateMedia = (patch: Partial<typeof g.media>) => {
    updateGeneral({
      media: {
        ...g.media,
        ...patch,
      },
    });
  };

  const handleAddPassword = () => {
    const trimmed = newPassword.trim();
    if (!trimmed) return;
    if (!g.passwords.some((p) => p.toLowerCase() === trimmed.toLowerCase())) {
      updateGeneral({ passwords: [...g.passwords, trimmed] });
    }
    setNewPassword('');
  };

  const handleRemovePassword = (idx: number) => {
    if (g.passwords.length <= 1) return;
    updateGeneral({
      passwords: g.passwords.filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="space-y-5">
      <SectionCard
        title="Step 01 • Secret Password Lock Screen"
        description="Customize the greeting title, accepted secret passcodes, hint, and master background image."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldInput
            label="Recipient Name"
            value={g.recipientName}
            onChange={(val) => updateGeneral({ recipientName: val })}
          />
          <FieldInput
            label="Lock Screen Heading"
            value={g.romanticTitle}
            onChange={(val) => updateGeneral({ romanticTitle: val })}
          />
        </div>

        <FieldInput
          label="Passcode Hint"
          value={g.passwordHint ?? ''}
          onChange={(val) => updateGeneral({ passwordHint: val })}
        />

        <div>
          <label className="mb-1.5 block text-xs font-medium text-rose-100/90">
            Accepted Passcodes (case-insensitive)
          </label>
          <div className="flex flex-wrap gap-2 mb-2.5">
            {g.passwords.map((pwd, idx) => (
              <span
                key={`${pwd}-${idx}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/35 bg-rose-950/70 px-3 py-1 text-xs font-medium text-rose-100"
              >
                <span>{pwd}</span>
                {g.passwords.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemovePassword(idx)}
                    aria-label={`Remove passcode ${pwd}`}
                    className="rounded-full p-0.5 text-rose-300/80 hover:bg-rose-500/30 hover:text-white cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </span>
            ))}
          </div>
          <div className="flex gap-2 max-w-sm">
            <input
              type="text"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddPassword();
                }
              }}
              placeholder="Add another valid passcode..."
              className="flex-1 rounded-xl border border-rose-300/20 bg-burgundy-950/80 px-3 py-2 text-xs text-cream-50 outline-none focus:border-rose-400 select-text"
            />
            <button
              type="button"
              onClick={handleAddPassword}
              className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        <ImageField
          label="Master Background Image (Shared across Screens)"
          value={g.media.passwordBackground}
          onChange={(val) => updateMedia({ passwordBackground: val })}
          onOpenPicker={() =>
            onPickImage(g.media.passwordBackground, (url) =>
              updateMedia({ passwordBackground: url })
            )
          }
        />
      </SectionCard>

      <SectionCard
        title="Step 02 • Birthday Welcome Screen"
        description="Edit the celebratory welcome badge, main birthday headline, subtitle message, and CTA button."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldInput
            label="Top Badge Label"
            value={g.welcomeBadge}
            onChange={(val) => updateGeneral({ welcomeBadge: val })}
          />
          <FieldInput
            label="Start Journey Button Text"
            value={g.welcomeCtaLabel}
            onChange={(val) => updateGeneral({ welcomeCtaLabel: val })}
          />
        </div>
        <FieldInput
          label="Main Birthday Heading"
          value={g.welcomeMessage}
          onChange={(val) => updateGeneral({ welcomeMessage: val })}
        />
        <FieldTextArea
          label="Romantic Welcome Subtitle"
          rows={3}
          value={g.welcomeSubtitle}
          onChange={(val) => updateGeneral({ welcomeSubtitle: val })}
        />
        {/* Portrait Photo or Video Card (mirrors Memories Wall Photo / Video uploader) */}
        <div className="rounded-xl border border-rose-300/20 bg-burgundy-950/60 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-cream-50">
                Left-Side Welcome Media (Photo or Video)
              </p>
              <p className="text-[11px] text-rose-200/70">
                Upload or pick either a portrait photo or a birthday video clip for the left showcase frame.
              </p>
            </div>
            <SegmentedToggle
              compact
              value={g.media.welcomeMediaType === 'video' ? 'video' : 'image'}
              onChange={(nextType) =>
                updateMedia({ welcomeMediaType: nextType })
              }
              options={[
                {
                  id: 'image',
                  label: 'Photo',
                  icon: <ImageIcon className="h-3 w-3" />,
                },
                {
                  id: 'video',
                  label: 'Video',
                  icon: <Film className="h-3 w-3" />,
                },
              ]}
            />
          </div>

          {g.media.welcomeMediaType === 'video' ? (
            <div className="space-y-3">
              <MediaField
                label="Welcome Showcase Video (MP4 / WebM / MOV)"
                mediaKind="video"
                value={g.media.welcomePortraitVideo ?? ''}
                onChange={(val) => updateMedia({ welcomePortraitVideo: val })}
                onOpenPicker={() =>
                  onPickMedia(
                    g.media.welcomePortraitVideo ?? '',
                    (url) => updateMedia({ welcomePortraitVideo: url }),
                    'video'
                  )
                }
                helper="Autoplays muted in the left portrait card with optional sound toggle."
              />
              <MediaField
                label="Optional Video Poster Thumbnail"
                mediaKind="image"
                value={g.media.welcomePhoto ?? ''}
                onChange={(val) => updateMedia({ welcomePhoto: val })}
                onOpenPicker={() =>
                  onPickMedia(
                    g.media.welcomePhoto ?? '',
                    (url) => updateMedia({ welcomePhoto: url }),
                    'image'
                  )
                }
              />
            </div>
          ) : (
            <MediaField
              label="Birthday Girl Portrait Photo"
              mediaKind="image"
              value={g.media.welcomePhoto ?? '/images/birthday-girl.jpg'}
              onChange={(val) => updateMedia({ welcomePhoto: val })}
              onOpenPicker={() =>
                onPickMedia(
                  g.media.welcomePhoto ?? '/images/birthday-girl.jpg',
                  (url) => updateMedia({ welcomePhoto: url }),
                  'image'
                )
              }
              helper="Displayed in the rounded rose-gold portrait frame on the left side of Step 02."
            />
          )}
        </div>
        <ImageField
          label="Welcome Screen Background Image"
          value={g.media.welcomeBackground}
          onChange={(val) => updateMedia({ welcomeBackground: val })}
          onOpenPicker={() =>
            onPickImage(g.media.welcomeBackground, (url) =>
              updateMedia({ welcomeBackground: url })
            )
          }
        />
      </SectionCard>
    </div>
  );
}
