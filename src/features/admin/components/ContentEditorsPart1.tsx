'use client';

import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import type { SiteContentConfig } from '@/lib/cms/siteContentSchema';
import {
  SectionCard,
  FieldInput,
  FieldTextArea,
  ImageField,
} from './AdminFormPrimitives';

export function GeneralEditor({
  content,
  onChange,
  onPickImage,
}: {
  content: SiteContentConfig;
  onChange: (next: SiteContentConfig) => void;
  onPickImage: (currentUrl: string, onSelect: (url: string) => void) => void;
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

        {/* Passwords Chips */}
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

export function CakeAndPuzzleEditor({
  content,
  onChange,
  onPickImage,
}: {
  content: SiteContentConfig;
  onChange: (next: SiteContentConfig) => void;
  onPickImage: (currentUrl: string, onSelect: (url: string) => void) => void;
}) {
  const { cake, puzzle, general } = content;

  const updateCake = (patch: Partial<typeof cake>) =>
    onChange({ ...content, cake: { ...cake, ...patch } });

  const updatePuzzle = (patch: Partial<typeof puzzle>) =>
    onChange({ ...content, puzzle: { ...puzzle, ...patch } });

  return (
    <div className="space-y-5">
      <SectionCard
        title="Step 03 • Birthday Cupcake Messages"
        description="Customize the interactive prompts and button labels across each cake-cutting stage."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldInput
            label="Before Lighting Sparkler Message"
            value={cake.unlitMessage}
            onChange={(val) => updateCake({ unlitMessage: val })}
          />
          <FieldInput
            label="Light Sparkler Button"
            value={cake.lightButtonLabel}
            onChange={(val) => updateCake({ lightButtonLabel: val })}
          />
          <FieldInput
            label="While Sparkler Lit Message"
            value={cake.litMessage}
            onChange={(val) => updateCake({ litMessage: val })}
          />
          <FieldInput
            label="Blow Sparkler Button"
            value={cake.blowButtonLabel}
            onChange={(val) => updateCake({ blowButtonLabel: val })}
          />
          <FieldInput
            label="Ready to Cut Message"
            value={cake.cutMessage}
            onChange={(val) => updateCake({ cutMessage: val })}
          />
          <FieldInput
            label="Pick Up Knife Button"
            value={cake.pickKnifeLabel}
            onChange={(val) => updateCake({ pickKnifeLabel: val })}
          />
          <FieldInput
            label="Cut Cupcake Button"
            value={cake.cutButtonLabel}
            onChange={(val) => updateCake({ cutButtonLabel: val })}
          />
          <FieldInput
            label="Celebration Badge"
            value={cake.celebrationBadge}
            onChange={(val) => updateCake({ celebrationBadge: val })}
          />
        </div>
        <FieldInput
          label="Continue Button Label"
          value={cake.nextButtonLabel}
          onChange={(val) => updateCake({ nextButtonLabel: val })}
        />
      </SectionCard>

      <SectionCard
        title="Step 04 • Interactive Memory Puzzle"
        description="Change the puzzle photograph, intro copy, board headings, and completion modal."
      >
        <ImageField
          label="Puzzle Couple / Memory Photo"
          value={general.media.puzzlePhoto ?? ''}
          onChange={(val) =>
            onChange({
              ...content,
              general: {
                ...general,
                media: { ...general.media, puzzlePhoto: val },
              },
            })
          }
          onOpenPicker={() =>
            onPickImage(general.media.puzzlePhoto ?? '', (url) =>
              onChange({
                ...content,
                general: {
                  ...general,
                  media: { ...general.media, puzzlePhoto: url },
                },
              })
            )
          }
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldInput
            label="Intro Badge"
            value={puzzle.introBadge}
            onChange={(val) => updatePuzzle({ introBadge: val })}
          />
          <FieldInput
            label="Intro Heading"
            value={puzzle.introHeading}
            onChange={(val) => updatePuzzle({ introHeading: val })}
          />
        </div>
        <FieldTextArea
          label="Intro Subtitle"
          rows={2}
          value={puzzle.introSubtitle}
          onChange={(val) => updatePuzzle({ introSubtitle: val })}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldInput
            label="Start Game Button"
            value={puzzle.introStartLabel}
            onChange={(val) => updatePuzzle({ introStartLabel: val })}
          />
          <FieldInput
            label="Board Heading"
            value={puzzle.gameHeading}
            onChange={(val) => updatePuzzle({ gameHeading: val })}
          />
          <FieldInput
            label="Board Subtitle"
            value={puzzle.gameSubtitle}
            onChange={(val) => updatePuzzle({ gameSubtitle: val })}
          />
          <FieldInput
            label="Completion Heading"
            value={puzzle.completionHeading}
            onChange={(val) => updatePuzzle({ completionHeading: val })}
          />
        </div>
        <FieldTextArea
          label="Completion Message"
          rows={2}
          value={puzzle.completionSubtitle}
          onChange={(val) => updatePuzzle({ completionSubtitle: val })}
        />
        <FieldInput
          label="Completion Continue Button"
          value={puzzle.completionButtonLabel}
          onChange={(val) => updatePuzzle({ completionButtonLabel: val })}
        />
      </SectionCard>
    </div>
  );
}

export function GiftEditor({
  content,
  onChange,
  onPickImage,
}: {
  content: SiteContentConfig;
  onChange: (next: SiteContentConfig) => void;
  onPickImage: (currentUrl: string, onSelect: (url: string) => void) => void;
}) {
  const g = content.gift;
  const updateGift = (patch: Partial<typeof g>) =>
    onChange({ ...content, gift: { ...g, ...patch } });

  return (
    <div className="space-y-5">
      <SectionCard
        title="One Special Gift • 3D Gift Box Content"
        description="Customize the intro prompt, surprise photo, optional video path, and reveal message."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldInput
            label="Intro Heading"
            value={g.introHeading}
            onChange={(val) => updateGift({ introHeading: val })}
          />
          <FieldInput
            label="Tap Prompt Label"
            value={g.tapInstruction}
            onChange={(val) => updateGift({ tapInstruction: val })}
          />
        </div>
        <FieldTextArea
          label="Intro Subtitle"
          rows={2}
          value={g.introSubtitle}
          onChange={(val) => updateGift({ introSubtitle: val })}
        />
        <FieldInput
          label="Celebration Reveal Heading"
          value={g.celebrationHeading}
          onChange={(val) => updateGift({ celebrationHeading: val })}
        />
        <FieldTextArea
          label="Special Romantic Message"
          rows={3}
          value={g.specialMessage}
          onChange={(val) => updateGift({ specialMessage: val })}
        />

        <ImageField
          label="Revealed Gift Photo"
          value={g.media.photoUrl}
          onChange={(val) =>
            updateGift({ media: { ...g.media, photoUrl: val } })
          }
          onOpenPicker={() =>
            onPickImage(g.media.photoUrl, (url) =>
              updateGift({ media: { ...g.media, photoUrl: url } })
            )
          }
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldInput
            label="Photo Caption"
            value={g.media.photoCaption ?? ''}
            onChange={(val) =>
              updateGift({ media: { ...g.media, photoCaption: val } })
            }
          />
          <FieldInput
            label="Optional Local Video Path"
            value={g.media.videoUrl ?? ''}
            onChange={(val) =>
              updateGift({ media: { ...g.media, videoUrl: val } })
            }
            helper="Hidden automatically if no valid video exists at this path."
          />
          <FieldInput
            label="Continue Button Label"
            value={g.continueButtonLabel}
            onChange={(val) => updateGift({ continueButtonLabel: val })}
          />
          <FieldInput
            label="Back Button Label"
            value={g.backButtonLabel}
            onChange={(val) => updateGift({ backButtonLabel: val })}
          />
        </div>
      </SectionCard>
    </div>
  );
}

export function FireworksEditor({
  content,
  onChange,
  onPickImage,
}: {
  content: SiteContentConfig;
  onChange: (next: SiteContentConfig) => void;
  onPickImage: (currentUrl: string, onSelect: (url: string) => void) => void;
}) {
  const fw = content.fireworks;
  const updateFw = (patch: Partial<typeof fw>) =>
    onChange({ ...content, fireworks: { ...fw, ...patch } });

  return (
    <div className="space-y-5">
      <SectionCard
        title="Midnight Fireworks Celebration"
        description="Edit the particle-revealed portrait photo, sky text, romantic dedication, and CTA button."
      >
        <ImageField
          label="Firework Particle Reveal Photo"
          value={fw.photoPath}
          onChange={(val) => updateFw({ photoPath: val })}
          onOpenPicker={() =>
            onPickImage(fw.photoPath, (url) => updateFw({ photoPath: url }))
          }
          helper="This photograph is formed out of golden & blush firework sparkles in the night sky."
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldInput
            label="Sky Sparkle Text"
            value={fw.celebrationText}
            onChange={(val) => updateFw({ celebrationText: val })}
            helper="Displayed across the sky in golden firework sparkles."
          />
          <FieldInput
            label="Final Dedication Heading"
            value={fw.finalHeading}
            onChange={(val) => updateFw({ finalHeading: val })}
          />
        </div>
        <FieldTextArea
          label="Final Dedication Subtitle"
          rows={2}
          value={fw.finalSubtitle}
          onChange={(val) => updateFw({ finalSubtitle: val })}
        />
        <FieldInput
          label="Continue Button Label"
          value={fw.continueButtonLabel}
          onChange={(val) => updateFw({ continueButtonLabel: val })}
        />
      </SectionCard>
    </div>
  );
}
