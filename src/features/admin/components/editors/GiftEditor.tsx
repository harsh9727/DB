'use client';

import React from 'react';
import type { SiteContentConfig } from '@/lib/cms/siteContentSchema';
import {
  FieldInput,
  FieldTextArea,
  ImageField,
  SectionCard,
} from '../AdminFormPrimitives';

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
