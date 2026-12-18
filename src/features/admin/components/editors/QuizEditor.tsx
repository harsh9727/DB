'use client';

import React from 'react';
import { Plus } from 'lucide-react';
import type { SiteContentConfig } from '@/lib/cms/siteContentSchema';
import { reorderArrayItem } from '@/lib/utils/arrayUtils';
import type { QuizQuestion } from '@/features/love-quiz/constants/quizContent';
import {
  FieldInput,
  FieldTextArea,
  ReorderControls,
  SectionCard,
} from '../AdminFormPrimitives';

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
    updateQuiz({
      questions: qz.questions.map((item, idx) =>
        idx === index ? { ...item, ...patch } : item
      ),
    });
  };

  const updateOption = (qIndex: number, optIndex: number, val: string) => {
    const target = qz.questions[qIndex];
    const nextOptions: [string, string, string, string] = [
      target.options[0],
      target.options[1],
      target.options[2],
      target.options[3],
    ];
    nextOptions[optIndex] = val;
    updateQuestion(qIndex, { options: nextOptions });
  };

  const removeQuestion = (index: number) => {
    if (qz.questions.length <= 1) return;
    updateQuiz({
      questions: qz.questions.filter((_, idx) => idx !== index),
    });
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
                <ReorderControls
                  index={qIdx}
                  total={qz.questions.length}
                  onMoveUp={() =>
                    updateQuiz({ questions: reorderArrayItem(qz.questions, qIdx, -1) })
                  }
                  onMoveDown={() =>
                    updateQuiz({ questions: reorderArrayItem(qz.questions, qIdx, 1) })
                  }
                  onRemove={() => removeQuestion(qIdx)}
                  disableRemove={qz.questions.length <= 1}
                />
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
                        onChange={() => {
                          if (optIdx === 0 || optIdx === 1 || optIdx === 2 || optIdx === 3) {
                            updateQuestion(qIdx, { correctIndex: optIdx });
                          }
                        }}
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
