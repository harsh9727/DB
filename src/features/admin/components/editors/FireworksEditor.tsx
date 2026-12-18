'use client';

import React from 'react';
import type { SiteContentConfig } from '@/lib/cms/siteContentSchema';
import {
  FieldInput,
  FieldTextArea,
  ImageField,
  SectionCard,
} from '../AdminFormPrimitives';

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
