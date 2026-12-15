'use client';

import React, { useRef, useState } from 'react';
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Download,
  Upload,
  RotateCcw,
  KeyRound,
  Image as ImageIcon,
  Film,
} from 'lucide-react';
import {
  mergeSiteContent,
  type SiteContentConfig,
} from '@/lib/cms/siteContentSchema';
import type { QuizQuestion } from '@/features/love-quiz/constants/quizContent';
import type { MemoryItem } from '@/features/memories/constants/memoriesData';
import type {
  LetterParagraph,
  LetterParagraphRole,
} from '@/features/love-letter/constants/letterContent';
import {
  SectionCard,
  FieldInput,
  FieldTextArea,
  MediaField,
} from './AdminFormPrimitives';
import type { MediaPickerKind } from './MediaPickerModal';

export function QuizEditor({
  content,
  onChange,
}: {
  content: SiteContentConfig;
  onChange: (next: SiteContentConfig) => void;
}) {
  const qz = content.quiz;
  const updateQuiz = (patch: Partial<typeof qz>) =>
    onChange({ ...content, quiz: { ...qz, ...patch } });

  const addQuestion = () => {
    const nextQuestion: QuizQuestion = {
      id: `q-${Date.now()}`,
      question: 'New romantic question about us?',
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      correctIndex: 0,
    };
    updateQuiz({ questions: [...qz.questions, nextQuestion] });
  };

  const updateQuestion = (index: number, patch: Partial<QuizQuestion>) => {
    const nextList = qz.questions.map((item, idx) =>
      idx === index ? { ...item, ...patch } : item
    );
    updateQuiz({ questions: nextList });
  };

  const updateOption = (qIndex: number, optIndex: number, val: string) => {
    const target = qz.questions[qIndex];
    const nextOptions = [...target.options] as [string, string, string, string];
    nextOptions[optIndex] = val;
    updateQuestion(qIndex, { options: nextOptions });
  };

  const removeQuestion = (index: number) => {
    if (qz.questions.length <= 1) return;
    updateQuiz({
      questions: qz.questions.filter((_, idx) => idx !== index),
    });
  };

  const moveQuestion = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= qz.questions.length) return;
    const copy = [...qz.questions];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    updateQuiz({ questions: copy });
  };

  return (
    <div className="space-y-5">
      <SectionCard
        title="Love Quiz • General Settings"
        description="Edit intro headings, answer feedback, behavior toggles, and final score screen copy."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldInput
            label="Quiz Title"
            value={qz.title}
            onChange={(val) => updateQuiz({ title: val })}
          />
          <FieldInput
            label="Intro Badge"
            value={qz.introBadge}
            onChange={(val) => updateQuiz({ introBadge: val })}
          />
        </div>
        <FieldTextArea
          label="Intro Description"
          rows={2}
          value={qz.introDescription}
          onChange={(val) => updateQuiz({ introDescription: val })}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FieldInput
            label="Start Button Label"
            value={qz.startButtonLabel}
            onChange={(val) => updateQuiz({ startButtonLabel: val })}
          />
          <FieldInput
            label="Correct Feedback"
            value={qz.correctFeedback}
            onChange={(val) => updateQuiz({ correctFeedback: val })}
          />
          <FieldInput
            label="Incorrect Feedback"
            value={qz.incorrectFeedback}
            onChange={(val) => updateQuiz({ incorrectFeedback: val })}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldInput
            label="Free-Choice Saved Feedback"
            value={qz.selectionSavedFeedback}
            onChange={(val) => updateQuiz({ selectionSavedFeedback: val })}
          />
          <FieldInput
            label="Continue Button Label"
            value={qz.continueButtonLabel}
            onChange={(val) => updateQuiz({ continueButtonLabel: val })}
          />
        </div>
        <FieldTextArea
          label="Final Result Keepsake Message"
          rows={2}
          value={qz.finalMessage}
          onChange={(val) => updateQuiz({ finalMessage: val })}
        />

        <div className="flex flex-wrap gap-4 pt-1">
          <label className="inline-flex items-center gap-2 text-xs text-rose-100 cursor-pointer">
            <input
              type="checkbox"
              checked={qz.revealAnswersAtEnd}
              onChange={(e) =>
                updateQuiz({ revealAnswersAtEnd: e.target.checked })
              }
              className="h-4 w-4 rounded accent-rose-500"
            />
            <span>Reveal score & right/wrong counts at end (allow any selection)</span>
          </label>
          <label className="inline-flex items-center gap-2 text-xs text-rose-100 cursor-pointer">
            <input
              type="checkbox"
              checked={qz.allowUnlimitedRetries}
              onChange={(e) =>
                updateQuiz({ allowUnlimitedRetries: e.target.checked })
              }
              className="h-4 w-4 rounded accent-rose-500"
            />
            <span>Allow unlimited retries on wrong answers</span>
          </label>
        </div>
      </SectionCard>

      <SectionCard
        title={`Quiz Questions (${qz.questions.length})`}
        description="Add, reorder, remove, or edit quiz questions and choose the correct answer for each."
      >
        <div className="space-y-4">
          {qz.questions.map((q, qIdx) => (
            <div
              key={q.id}
              className="rounded-xl border border-rose-300/20 bg-burgundy-950/60 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-lg bg-rose-500/20 px-2.5 py-1 text-xs font-bold text-rose-200">
                  Question #{qIdx + 1}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={qIdx === 0}
                    onClick={() => moveQuestion(qIdx, -1)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-300/20 bg-burgundy-900/70 text-rose-100 hover:bg-rose-500/25 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={qIdx === qz.questions.length - 1}
                    onClick={() => moveQuestion(qIdx, 1)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-300/20 bg-burgundy-900/70 text-rose-100 hover:bg-rose-500/25 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={qz.questions.length <= 1}
                    onClick={() => removeQuestion(qIdx)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-400/25 bg-rose-950/80 text-rose-300 hover:bg-rose-600 hover:text-white disabled:opacity-30 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <FieldInput
                label="Question Text"
                value={q.question}
                onChange={(val) => updateQuestion(qIdx, { question: val })}
              />

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const isCorrect = q.correctIndex === optIdx;
                  const letter = ['A', 'B', 'C', 'D'][optIdx];
                  return (
                    <div
                      key={optIdx}
                      className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 ${
                        isCorrect
                          ? 'border-emerald-400/50 bg-emerald-950/30'
                          : 'border-rose-300/15 bg-burgundy-900/35'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`correct-${q.id}`}
                        checked={isCorrect}
                        onChange={() =>
                          updateQuestion(qIdx, {
                            correctIndex: optIdx as 0 | 1 | 2 | 3,
                          })
                        }
                        title="Mark as correct answer"
                        className="h-4 w-4 accent-emerald-400 cursor-pointer shrink-0"
                      />
                      <span className="text-xs font-bold text-rose-300/80">
                        {letter}.
                      </span>
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) =>
                          updateOption(qIdx, optIdx, e.target.value)
                        }
                        className="flex-1 bg-transparent text-xs sm:text-sm text-cream-50 outline-none select-text"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addQuestion}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-400/40 bg-rose-600/25 px-4 py-2.5 text-xs font-semibold text-rose-100 hover:bg-rose-600/40 transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add New Question</span>
          </button>
        </div>
      </SectionCard>
    </div>
  );
}

export function MemoriesEditor({
  content,
  onChange,
  onPickMedia,
}: {
  content: SiteContentConfig;
  onChange: (next: SiteContentConfig) => void;
  onPickMedia: (
    currentUrl: string,
    onSelect: (url: string) => void,
    mediaKind?: MediaPickerKind
  ) => void;
}) {
  const mem = content.memories;

  const updateMemoriesSection = (patch: Partial<typeof mem>) =>
    onChange({ ...content, memories: { ...mem, ...patch } });

  const updateItem = (index: number, patch: Partial<MemoryItem>) => {
    const nextItems = mem.items.map((item, idx) =>
      idx === index ? { ...item, ...patch } : item
    );
    updateMemoriesSection({ items: nextItems });
  };

  const addMemory = (kind: 'image' | 'video') => {
    const maxId = mem.items.reduce((m, it) => Math.max(m, it.id), 0);
    const nextItem: MemoryItem = {
      id: maxId + 1,
      mediaType: kind,
      image: '/memories/memory-01.jpg',
      video: kind === 'video' ? '' : undefined,
      title: kind === 'video' ? 'A Cherished Video Memory' : 'A Special New Memory',
      date: 'Cherished Moment',
      description:
        kind === 'video'
          ? 'Write the story behind this special video moment.'
          : 'Write a heartfelt story behind this photograph.',
      caption: 'Forever in my heart ❤️',
      row: 1,
      rotation: mem.items.length % 2 === 0 ? -1.8 : 1.8,
    };
    updateMemoriesSection({ items: [...mem.items, nextItem] });
  };

  const removeMemory = (index: number) => {
    if (mem.items.length <= 1) return;
    updateMemoriesSection({
      items: mem.items.filter((_, idx) => idx !== index),
    });
  };

  const moveMemory = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= mem.items.length) return;
    const copy = [...mem.items];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    updateMemoriesSection({ items: copy });
  };

  return (
    <div className="space-y-5">
      <SectionCard
        title="Memories Wall • Header & CTA"
        description="Customize the heading, subtitle, and bottom button on the horizontal Polaroid memory wall."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldInput
            label="Wall Heading"
            value={mem.heading}
            onChange={(val) => updateMemoriesSection({ heading: val })}
          />
          <FieldInput
            label="Continue Button Label"
            value={mem.continueButtonLabel}
            onChange={(val) =>
              updateMemoriesSection({ continueButtonLabel: val })
            }
          />
        </div>
        <FieldInput
          label="Wall Subtitle"
          value={mem.subtitle}
          onChange={(val) => updateMemoriesSection({ subtitle: val })}
        />
      </SectionCard>

      <SectionCard
        title={`Hanging Polaroid Memories (${mem.items.length})`}
        description="Add both photos and videos! Upload or pick media, edit captions, dates, titles, stories, or reorder along the fairy-light string."
      >
        <div className="space-y-4">
          {mem.items.map((item, idx) => {
            const activeType = item.mediaType === 'video' ? 'video' : 'image';
            return (
              <div
                key={`${item.id}-${idx}`}
                className="rounded-xl border border-rose-300/20 bg-burgundy-950/60 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-rose-500/20 px-2.5 py-1 text-xs font-bold text-rose-200">
                      Polaroid #{idx + 1} (ID #{item.id})
                    </span>

                    {/* Photo vs Video Type Toggle */}
                    <div className="inline-flex rounded-lg border border-rose-300/25 bg-burgundy-900/70 p-0.5">
                      <button
                        type="button"
                        onClick={() => updateItem(idx, { mediaType: 'image' })}
                        className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                          activeType === 'image'
                            ? 'bg-rose-600 text-white'
                            : 'text-rose-200/75 hover:text-white'
                        }`}
                      >
                        <ImageIcon className="h-3 w-3" />
                        <span>Photo</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => updateItem(idx, { mediaType: 'video' })}
                        className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                          activeType === 'video'
                            ? 'bg-rose-600 text-white'
                            : 'text-rose-200/75 hover:text-white'
                        }`}
                      >
                        <Film className="h-3 w-3" />
                        <span>Video</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveMemory(idx, -1)}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-300/20 bg-burgundy-900/70 text-rose-100 hover:bg-rose-500/25 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === mem.items.length - 1}
                      onClick={() => moveMemory(idx, 1)}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-300/20 bg-burgundy-900/70 text-rose-100 hover:bg-rose-500/25 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={mem.items.length <= 1}
                      onClick={() => removeMemory(idx)}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-400/25 bg-rose-950/80 text-rose-300 hover:bg-rose-600 hover:text-white disabled:opacity-30 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {activeType === 'video' ? (
                  <div className="space-y-3">
                    <MediaField
                      label="Video File (MP4 / WebM / MOV)"
                      mediaKind="video"
                      value={item.video ?? ''}
                      onChange={(val) => updateItem(idx, { video: val })}
                      onOpenPicker={() =>
                        onPickMedia(
                          item.video ?? '',
                          (url) => updateItem(idx, { video: url }),
                          'video'
                        )
                      }
                    />
                    <MediaField
                      label="Optional Video Poster Thumbnail"
                      mediaKind="image"
                      value={item.image}
                      onChange={(val) => updateItem(idx, { image: val })}
                      onOpenPicker={() =>
                        onPickMedia(
                          item.image,
                          (url) => updateItem(idx, { image: url }),
                          'image'
                        )
                      }
                    />
                  </div>
                ) : (
                  <div className="space-y-3">
                    <MediaField
                      label="Polaroid Photo"
                      mediaKind="image"
                      value={item.image}
                      onChange={(val) => updateItem(idx, { image: val })}
                      onOpenPicker={() =>
                        onPickMedia(
                          item.image,
                          (url) => updateItem(idx, { image: url }),
                          'image'
                        )
                      }
                    />
                    <MediaField
                      label="Optional Photo Music (MP3 / WAV / M4A)"
                      mediaKind="audio"
                      value={item.music ?? ''}
                      onChange={(val) => updateItem(idx, { music: val })}
                      onOpenPicker={() =>
                        onPickMedia(
                          item.music ?? '',
                          (url) => updateItem(idx, { music: url }),
                          'audio'
                        )
                      }
                      helper="Optional: plays this song when the recipient opens this photo."
                    />
                  </div>
                )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <FieldInput
                  label="Title (in Lightbox)"
                  value={item.title}
                  onChange={(val) => updateItem(idx, { title: val })}
                />
                <FieldInput
                  label="Date / Moment Label"
                  value={item.date}
                  onChange={(val) => updateItem(idx, { date: val })}
                />
                <FieldInput
                  label="Polaroid Tilt (deg)"
                  type="number"
                  value={item.rotation}
                  onChange={(val) => {
                    const num = parseFloat(val);
                    updateItem(idx, {
                      rotation: Number.isFinite(num) ? num : 0,
                    });
                  }}
                />
              </div>

              <FieldInput
                label="Handwritten Caption (below photo)"
                value={item.caption}
                onChange={(val) => updateItem(idx, { caption: val })}
              />
              <FieldTextArea
                label="Memory Story / Description"
                rows={2}
                value={item.description}
                onChange={(val) => updateItem(idx, { description: val })}
              />
            </div>
            );
          })}

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => addMemory('image')}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-400/40 bg-rose-600/25 px-4 py-2.5 text-xs font-semibold text-rose-100 hover:bg-rose-600/40 transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Photo Memory</span>
            </button>

            <button
              type="button"
              onClick={() => addMemory('video')}
              className="inline-flex items-center gap-2 rounded-xl border border-champagne/40 bg-champagne/15 px-4 py-2.5 text-xs font-semibold text-champagne hover:bg-champagne/25 transition-colors cursor-pointer"
            >
              <Film className="h-4 w-4" />
              <span>Add Video Memory</span>
            </button>
          </div>
        </div>
      </SectionCard>
    </div>
  );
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
    const nextList = lt.paragraphs.map((p, idx) =>
      idx === index ? { ...p, ...patch } : p
    );
    updateLetter({ paragraphs: nextList });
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

  const moveParagraph = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= lt.paragraphs.length) return;
    const copy = [...lt.paragraphs];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    updateLetter({ paragraphs: copy });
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
            label="Skip Button Label"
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
        description="Choose Auto Balanced or Custom Page-by-Page pagination. In Custom mode, assign any Page # (e.g. Page 1 heavy content, Page 2 short lines, Page 3 medium) and add Chapter headings."
      >
        <div className="rounded-xl border border-champagne/25 bg-burgundy-950/75 p-3.5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-champagne-light">
                Pagination Mode
              </label>
              <p className="text-[11px] text-rose-200/70">
                Use Custom Page-by-Page to control exactly how much content appears on Page 1, Page 2, Page 3, etc.
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-rose-300/25 bg-burgundy-900/80 p-1 shrink-0">
              <button
                type="button"
                onClick={() => updateLetter({ paginationMode: 'auto' })}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  !isCustomPagination
                    ? 'bg-rose-500 text-white shadow'
                    : 'text-rose-200/75 hover:text-white'
                }`}
              >
                Auto Balanced
              </button>
              <button
                type="button"
                onClick={() => updateLetter({ paginationMode: 'custom' })}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  isCustomPagination
                    ? 'bg-rose-500 text-white shadow'
                    : 'text-rose-200/75 hover:text-white'
                }`}
              >
                Custom Page-by-Page
              </button>
            </div>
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
                        role: e.target.value as LetterParagraphRole,
                      })
                    }
                    className="rounded-lg border border-rose-300/25 bg-burgundy-900 px-2.5 py-1 text-xs text-cream-50 outline-none"
                  >
                    <option value="body">Normal Body</option>
                    <option value="chapter">Chapter Heading</option>
                    <option value="wish">Wish Highlight</option>
                  </select>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveParagraph(idx, -1)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-300/20 bg-burgundy-900/70 text-rose-100 hover:bg-rose-500/25 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === lt.paragraphs.length - 1}
                    onClick={() => moveParagraph(idx, 1)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-300/20 bg-burgundy-900/70 text-rose-100 hover:bg-rose-500/25 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={lt.paragraphs.length <= 1}
                    onClick={() => removeParagraph(idx)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-400/25 bg-rose-950/80 text-rose-300 hover:bg-rose-600 hover:text-white disabled:opacity-30 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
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

export function BackupAndSecurityEditor({
  content,
  newAdminPasscode,
  onNewAdminPasscodeChange,
  onImportContent,
  onResetDefaults,
}: {
  content: SiteContentConfig;
  newAdminPasscode: string;
  onNewAdminPasscodeChange: (val: string) => void;
  onImportContent: (imported: SiteContentConfig) => void;
  onResetDefaults: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  const handleExport = () => {
    const exportPayload: SiteContentConfig = {
      ...content,
      adminPasscode: '',
    };
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `birthday-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<SiteContentConfig>;
      const merged = mergeSiteContent(parsed);
      onImportContent(merged);
    } catch {
      setImportError('Invalid JSON backup file.');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-5">
      <SectionCard
        title="Admin Panel Passcode"
        description="Leave blank to keep your existing admin passcode. Applied when you click Save All Changes."
      >
        <div className="max-w-sm">
          <FieldInput
            label="New Admin Passcode"
            type="password"
            value={newAdminPasscode}
            onChange={onNewAdminPasscodeChange}
            placeholder="Enter new passcode (optional)..."
            helper="Current default if unchanged: admin123"
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Backup & Restore"
        description="Download a JSON backup of all steps and content, or restore from a previous backup."
      >
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-xl border border-champagne/40 bg-burgundy-950/80 px-4 py-2.5 text-xs font-semibold text-champagne hover:bg-champagne/15 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Export Backup JSON</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-300/30 bg-burgundy-950/80 px-4 py-2.5 text-xs font-semibold text-rose-100 hover:bg-rose-500/20 cursor-pointer"
          >
            <Upload className="h-4 w-4" />
            <span>Import Backup JSON</span>
          </button>
        </div>

        {importError && (
          <p className="text-xs text-rose-300">{importError}</p>
        )}
      </SectionCard>

      <SectionCard
        title="Factory Reset"
        description="Restore every step, photo path, quiz question, memory, and love letter back to original defaults."
      >
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/80 px-4 py-2.5 text-xs font-semibold text-rose-200 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset All Content to Defaults</span>
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-rose-500/50 bg-rose-950/70 p-3">
            <KeyRound className="h-4 w-4 text-rose-400 shrink-0" />
            <span className="text-xs text-rose-100">
              Are you sure? All custom edits will be overwritten with defaults.
            </span>
            <button
              type="button"
              onClick={() => {
                setConfirmReset(false);
                onResetDefaults();
              }}
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer"
            >
              Yes, Reset Everything
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-lg border border-rose-300/25 px-3 py-1.5 text-xs text-rose-200 hover:bg-white/10 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}
      </SectionCard>
    </div>
  );
}
