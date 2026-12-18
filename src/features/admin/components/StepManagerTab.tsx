'use client';

import React from 'react';
import {
  CheckCheck,
  ExternalLink,
  Eye,
  EyeOff,
  GripVertical,
  Music,
  Target,
} from 'lucide-react';
import type {
  ManagedStepItem,
  StepNavigationMode,
} from '@/lib/cms/siteContentSchema';
import { reorderArrayItem } from '@/lib/utils/arrayUtils';
import type { OpenMediaPickerFn } from '../types/admin.types';
import {
  FieldInput,
  MediaField,
  ReorderControls,
  SegmentedToggle,
} from './AdminFormPrimitives';

interface StepManagerTabProps {
  steps: ManagedStepItem[];
  navigationMode: StepNavigationMode;
  onNavigationModeChange: (mode: StepNavigationMode) => void;
  onChange: (nextSteps: ManagedStepItem[]) => void;
  onPickMedia: OpenMediaPickerFn;
}

const STEP_DESCRIPTIONS: Record<string, string> = {
  password: 'Secret Passcode Lock Screen',
  welcome: 'Romantic Birthday Welcome Screen',
  cake: 'Interactive 3D / 2D Cupcake Cutting',
  puzzle: '3x3 Romantic Photo Jigsaw Puzzle',
  quiz: 'How Well Do You Know Us? Interactive Quiz',
  gift: '3D Blush Gift Box Unwrapping & Reveal',
  memories: 'Fairy Lights & Polaroid Photo Wall',
  fireworks: 'Midnight Sky Particle Photo & Text Finale',
  letter: 'Vintage Paper Handwritten Love Letter',
  thankyou: 'Peaceful Minimal Final Thank You Screen',
};

export function StepManagerTab({
  steps,
  navigationMode,
  onNavigationModeChange,
  onChange,
  onPickMedia,
}: StepManagerTabProps) {
  const enabledCount = steps.filter((s) => s.enabled).length;

  const activateAllSteps = () => {
    onChange(steps.map((s) => ({ ...s, enabled: true })));
  };

  const focusOnlyStep = (targetIndex: number) => {
    onChange(
      steps.map((s, idx) => ({
        ...s,
        enabled: idx === targetIndex,
      }))
    );
  };

  const toggleEnabled = (index: number) => {
    const target = steps[index];
    if (target.enabled && enabledCount <= 1) return;
    onChange(
      steps.map((s, idx) =>
        idx === index ? { ...s, enabled: !s.enabled } : s
      )
    );
  };

  const updateField = (
    index: number,
    field: 'title' | 'subtitle' | 'music',
    value: string
  ) => {
    onChange(
      steps.map((s, idx) => (idx === index ? { ...s, [field]: value } : s))
    );
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-rose-300/20 bg-burgundy-950/60 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-semibold text-cream-50">
              Journey Steps & Sequence
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-rose-200/75">
              Set each screen Active or Inactive, reorder steps, or jump straight to any dot. Currently{' '}
              <span className="font-semibold text-champagne">{enabledCount}</span> of{' '}
              <span className="font-semibold text-champagne">{steps.length}</span> active.
            </p>
          </div>
          {enabledCount < steps.length && (
            <button
              type="button"
              onClick={activateAllSteps}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/20 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/30 transition-colors cursor-pointer"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              <span>Activate All Screens</span>
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-t border-rose-300/15 pt-3">
          <div>
            <span className="block text-xs font-semibold text-champagne-light">
              Top Progress Dot Navigation Mode
            </span>
            <span className="text-[11px] text-rose-200/70">
              Allow clicking any step dot (1–{steps.length}) directly without repeating earlier steps.
            </span>
          </div>
          <SegmentedToggle
            value={navigationMode}
            onChange={onNavigationModeChange}
            options={[
              { id: 'after-password', label: 'Unlock All After Password' },
              { id: 'always-free', label: 'Always Clickable (Test)' },
              { id: 'sequential', label: 'Step-by-Step Lock' },
            ]}
          />
        </div>
      </div>

      <div className="space-y-3">
        {steps.map((step, index) => {
          const isLastEnabled = step.enabled && enabledCount <= 1;
          return (
            <div
              key={step.id}
              className={`rounded-2xl border p-4 transition-all ${
                step.enabled
                  ? 'border-rose-300/25 bg-burgundy-900/45 shadow-md'
                  : 'border-rose-300/10 bg-burgundy-950/40 opacity-65'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <GripVertical className="h-4 w-4 text-rose-300/40 shrink-0" />
                  <span className="inline-flex h-7 min-w-[28px] items-center justify-center rounded-lg bg-rose-500/20 px-2 text-xs font-bold text-rose-200 border border-rose-400/25">
                    #{index + 1}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-cream-50">
                        {step.title || step.id}
                      </span>
                      <span className="rounded bg-black/35 px-1.5 py-0.5 font-mono text-[10px] text-champagne/80">
                        {step.id}
                      </span>
                      {Boolean(step.music?.trim()) && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-medium text-champagne-light border border-amber-400/30">
                          <Music className="h-2.5 w-2.5" />
                          <span>Music Set</span>
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-rose-200/65">
                      {STEP_DESCRIPTIONS[step.id] ?? 'Journey step'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <ReorderControls
                    index={index}
                    total={steps.length}
                    onMoveUp={() => onChange(reorderArrayItem(steps, index, -1))}
                    onMoveDown={() => onChange(reorderArrayItem(steps, index, 1))}
                  />

                  {step.enabled && (
                    <a
                      href={`/?step=${step.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-champagne/30 bg-burgundy-950/70 px-2.5 py-1.5 text-xs font-medium text-champagne hover:bg-champagne/15 transition-colors"
                    >
                      <span>Preview</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => focusOnlyStep(index)}
                    title="Make ONLY this screen active and set others inactive"
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-400/30 bg-amber-500/15 px-2.5 py-1.5 text-xs font-medium text-champagne-light hover:bg-amber-500/25 transition-colors cursor-pointer"
                  >
                    <Target className="h-3.5 w-3.5" />
                    <span>Only This</span>
                  </button>

                  <button
                    type="button"
                    disabled={isLastEnabled}
                    onClick={() => toggleEnabled(index)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50 ${
                      step.enabled
                        ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/35 hover:bg-emerald-500/30'
                        : 'bg-rose-950/80 text-rose-300/80 border border-rose-400/20 hover:bg-rose-900/60'
                    }`}
                  >
                    {step.enabled ? (
                      <>
                        <Eye className="h-3.5 w-3.5" />
                        <span>Active</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        <span>Inactive</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="mt-3 space-y-3 border-t border-rose-300/10 pt-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <FieldInput
                    label="Step Display Title"
                    value={step.title}
                    onChange={(val) => updateField(index, 'title', val)}
                  />
                  <FieldInput
                    label="Step Subtitle"
                    value={step.subtitle}
                    onChange={(val) => updateField(index, 'subtitle', val)}
                  />
                </div>

                <MediaField
                  label="Screen Background Music (Optional)"
                  mediaKind="audio"
                  value={step.music ?? ''}
                  onChange={(val) => updateField(index, 'music', val)}
                  onOpenPicker={() =>
                    onPickMedia(
                      step.music ?? '',
                      (url) => updateField(index, 'music', url),
                      'audio'
                    )
                  }
                  helper="Separate MP3 / WAV / M4A track played automatically while viewing this screen."
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
