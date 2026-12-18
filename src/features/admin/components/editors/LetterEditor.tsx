'use client';

import React from 'react';
import { Plus } from 'lucide-react';
import type { SiteContentConfig } from '@/lib/cms/siteContentSchema';
import { reorderArrayItem } from '@/lib/utils/arrayUtils';
import type {
  LetterParagraph,
  LetterParagraphRole,
} from '@/features/love-letter/constants/letterContent';
import {
  FieldInput,
  FieldTextArea,
  ReorderControls,
  SectionCard,
  SegmentedToggle,
} from '../AdminFormPrimitives';

function parseRole(val: string): LetterParagraphRole {
  if (val === 'chapter' || val === 'wish') return val;
  return 'body';
}

export function LetterEditor({
  content,
  onChange,
}: {
  content: SiteContentConfig;
  onChange: (next: SiteContentConfig) => void;
}) {
  const lt = content.letter;
  const ty = content.thankyou;

  const updateLetter = (patch: Partial<typeof lt>) =>
    onChange({ ...content, letter: { ...lt, ...patch } });

  const updateThankYou = (patch: Partial<typeof ty>) =>
    onChange({ ...content, thankyou: { ...ty, ...patch } });

  const updateParagraph = (index: number, patch: Partial<LetterParagraph>) => {
    updateLetter({
      paragraphs: lt.paragraphs.map((p, idx) =>
        idx === index ? { ...p, ...patch } : p
      ),
    });
  };

  const getMaxPageNumber = () =>
    lt.paragraphs.reduce((max, p) => {
      const n = typeof p.page === 'number' && p.page >= 1 ? Math.floor(p.page) : 1;
      return Math.max(max, n);
    }, 1);

  const addParagraph = (options?: { role?: LetterParagraphRole; page?: number }) => {
    const targetPage = options?.page ?? getMaxPageNumber();
    const role = options?.role ?? 'body';
    const nextPara: LetterParagraph = {
      id: `p-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      text:
        role === 'chapter'
          ? 'Chapter Title: A Special Memory...'
          : 'Write a new paragraph from your heart...',
      role,
      page: targetPage,
    };
    updateLetter({ paragraphs: [...lt.paragraphs, nextPara] });
  };

  const isCustomPagination = lt.paginationMode === 'custom';

  const pageSummary = React.useMemo(() => {
    const map = new Map<number, { count: number; chars: number }>();
    for (const p of lt.paragraphs) {
      const pageNum = typeof p.page === 'number' && p.page >= 1 ? Math.floor(p.page) : 1;
      const existing = map.get(pageNum);
      if (existing) {
        existing.count += 1;
        existing.chars += p.text.length;
      } else {
        map.set(pageNum, { count: 1, chars: p.text.length });
      }
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [lt.paragraphs]);

  const removeParagraph = (index: number) => {
    if (lt.paragraphs.length <= 1) return;
    updateLetter({
      paragraphs: lt.paragraphs.filter((_, idx) => idx !== index),
    });
  };

  return (
    <div className="space-y-5">
      <SectionCard
        title="Vintage Love Letter • Header, Signature & Typing Speed"
        description="Adding more paragraphs automatically triggers pagination across pages inside the vintage paper card."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldInput
            label="Letter Heading"
            value={lt.heading}
            onChange={(val) => updateLetter({ heading: val })}
          />
          <FieldInput
            label="Salutation"
            value={lt.salutation}
            onChange={(val) => updateLetter({ salutation: val })}
          />
          <FieldInput
            label="Closing Line"
            value={lt.closing}
            onChange={(val) => updateLetter({ closing: val })}
          />
          <FieldInput
            label="Handwritten Signature"
            value={lt.signature}
            onChange={(val) => updateLetter({ signature: val })}
          />
          <FieldInput
            label="Final Right-Side Wish Line"
            value={lt.finalWish ?? ''}
            onChange={(val) => updateLetter({ finalWish: val })}
            placeholder="Happy Birthday Once Again! 🎂✨"
          />
          <FieldInput
            label="Next Page Button Label"
            value={lt.skipButtonLabel}
            onChange={(val) => updateLetter({ skipButtonLabel: val })}
          />
          <FieldInput
            label="Continue Button Label (if more steps follow)"
            value={lt.continueButtonLabel}
            onChange={(val) => updateLetter({ continueButtonLabel: val })}
          />
          <FieldInput
            label="Typing Speed (Chars per Tick)"
            type="number"
            value={lt.charsPerTick}
            onChange={(val) => {
              const n = parseInt(val, 10);
              updateLetter({ charsPerTick: Number.isFinite(n) && n > 0 ? n : 2 });
            }}
          />
          <FieldInput
            label="Tick Interval (ms, lower = faster)"
            type="number"
            value={lt.tickIntervalMs}
            onChange={(val) => {
              const n = parseInt(val, 10);
              updateLetter({
                tickIntervalMs: Number.isFinite(n) && n >= 10 ? n : 26,
              });
            }}
          />
        </div>
      </SectionCard>

      <SectionCard
        title={`Letter Chapters, Pages & Paragraphs (${lt.paragraphs.length})`}
        description="Choose Auto Balanced or Custom Page-by-Page pagination. In Custom mode, assign any Page # and add Chapter headings."
      >
        <div className="rounded-xl border border-champagne/25 bg-burgundy-950/75 p-3.5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-champagne-light">
                Pagination Mode
              </label>
              <p className="text-[11px] text-rose-200/70">
                Use Custom Page-by-Page to control exactly how much content appears on each page.
              </p>
            </div>
            <SegmentedToggle
              value={isCustomPagination ? 'custom' : 'auto'}
              onChange={(nextMode) => updateLetter({ paginationMode: nextMode })}
              options={[
                { id: 'auto', label: 'Auto Balanced' },
                { id: 'custom', label: 'Custom Page-by-Page' },
              ]}
            />
          </div>

          {isCustomPagination && (
            <div className="flex flex-wrap items-center gap-2 border-t border-rose-300/15 pt-2.5">
              <span className="text-[11px] font-medium text-rose-200/80">Page Summary:</span>
              {pageSummary.map(([pageNum, stats]) => (
                <span
                  key={pageNum}
                  className="inline-flex items-center gap-1 rounded-full border border-champagne/30 bg-burgundy-900/70 px-2.5 py-0.5 text-[11px] text-champagne-light"
                >
                  Page {pageNum}: {stats.count} {stats.count === 1 ? 'block' : 'blocks'} ({stats.chars} chars)
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          {lt.paragraphs.map((p, idx) => (
            <div
              key={p.id}
              className="rounded-xl border border-rose-300/20 bg-burgundy-950/60 p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-rose-500/20 px-2.5 py-1 text-xs font-bold text-rose-200">
                    {p.role === 'chapter' ? `Chapter • #${idx + 1}` : `Block #${idx + 1}`}
                  </span>
                  {isCustomPagination && (
                    <span className="rounded-lg bg-amber-500/20 px-2 py-0.5 text-[11px] font-semibold text-champagne-light border border-amber-400/30">
                      Page {typeof p.page === 'number' && p.page >= 1 ? Math.floor(p.page) : 1}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {isCustomPagination && (
                    <label className="inline-flex items-center gap-1.5 rounded-lg border border-champagne/30 bg-burgundy-900 px-2 py-1 text-xs text-champagne-light">
                      <span>Page</span>
                      <input
                        type="number"
                        min={1}
                        value={typeof p.page === 'number' && p.page >= 1 ? Math.floor(p.page) : 1}
                        onChange={(e) => {
                          const n = parseInt(e.target.value, 10);
                          updateParagraph(idx, {
                            page: Number.isFinite(n) && n >= 1 ? n : 1,
                          });
                        }}
                        className="w-12 rounded bg-burgundy-950 px-1.5 py-0.5 text-center text-xs text-cream-50 outline-none"
                      />
                    </label>
                  )}
                  <select
                    value={p.role ?? 'body'}
                    onChange={(e) =>
                      updateParagraph(idx, {
                        role: parseRole(e.target.value),
                      })
                    }
                    className="rounded-lg border border-rose-300/25 bg-burgundy-900 px-2.5 py-1 text-xs text-cream-50 outline-none"
                  >
                    <option value="body">Normal Body</option>
                    <option value="chapter">Chapter Heading</option>
                    <option value="wish">Wish Highlight</option>
                  </select>
                  <ReorderControls
                    index={idx}
                    total={lt.paragraphs.length}
                    onMoveUp={() =>
                      updateLetter({
                        paragraphs: reorderArrayItem(lt.paragraphs, idx, -1),
                      })
                    }
                    onMoveDown={() =>
                      updateLetter({
                        paragraphs: reorderArrayItem(lt.paragraphs, idx, 1),
                      })
                    }
                    onRemove={() => removeParagraph(idx)}
                    disableRemove={lt.paragraphs.length <= 1}
                  />
                </div>
              </div>

              <FieldTextArea
                label={p.role === 'chapter' ? 'Chapter Heading Text' : 'Paragraph Text'}
                rows={p.role === 'chapter' ? 1 : 3}
                value={p.text}
                onChange={(val) => updateParagraph(idx, { text: val })}
              />

              <FieldInput
                label="Highlight Phrases (comma-separated, exact match)"
                value={(p.highlights ?? []).join(', ')}
                onChange={(val) =>
                  updateParagraph(idx, {
                    highlights: val
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                placeholder="e.g., every ordinary day"
              />
            </div>
          ))}

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => addParagraph({ role: 'body' })}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-400/40 bg-rose-600/25 px-4 py-2.5 text-xs font-semibold text-rose-100 hover:bg-rose-600/40 transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Paragraph</span>
            </button>

            <button
              type="button"
              onClick={() => addParagraph({ role: 'chapter' })}
              className="inline-flex items-center gap-2 rounded-xl border border-champagne/35 bg-amber-500/15 px-4 py-2.5 text-xs font-semibold text-champagne-light hover:bg-amber-500/25 transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Chapter Heading</span>
            </button>

            {isCustomPagination && (
              <button
                type="button"
                onClick={() =>
                  addParagraph({ role: 'chapter', page: getMaxPageNumber() + 1 })
                }
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 transition-colors cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Start New Page (Page {getMaxPageNumber() + 1})</span>
              </button>
            )}
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="Final Screen • Thank You Page ❤️"
        description="Customize the minimal final Thank You heading, heartfelt message, and closing lines."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldInput
            label="Thank You Heading"
            value={ty.heading}
            onChange={(val) => updateThankYou({ heading: val })}
          />
          <FieldInput
            label="Closing Line"
            value={ty.closingLine}
            onChange={(val) => updateThankYou({ closingLine: val })}
          />
        </div>
        <FieldTextArea
          label="Emotional Message"
          rows={3}
          value={ty.message}
          onChange={(val) => updateThankYou({ message: val })}
        />
        <FieldInput
          label="Sub-Closing Tagline"
          value={ty.subClosingLine}
          onChange={(val) => updateThankYou({ subClosingLine: val })}
        />
      </SectionCard>
    </div>
  );
}
