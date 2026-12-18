'use client';

import React from 'react';
import type { SiteContentConfig } from '@/lib/cms/siteContentSchema';
import {
  FieldInput,
  FieldTextArea,
  ImageField,
  SectionCard,
} from '../AdminFormPrimitives';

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
