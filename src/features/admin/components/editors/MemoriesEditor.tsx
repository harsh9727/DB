'use client';

import React from 'react';
import { Film, Image as ImageIcon, Plus } from 'lucide-react';
import type { SiteContentConfig } from '@/lib/cms/siteContentSchema';
import { reorderArrayItem } from '@/lib/utils/arrayUtils';
import type { MemoryItem } from '@/features/memories/constants/memoriesData';
import type { OpenMediaPickerFn } from '../../types/admin.types';
import {
  FieldInput,
  MediaField,
  ReorderControls,
  SectionCard,
  SegmentedToggle,
} from '../AdminFormPrimitives';

export function MemoriesEditor({
  content,
  onChange,
  onPickMedia,
}: {
  content: SiteContentConfig;
  onChange: (next: SiteContentConfig) => void;
  onPickMedia: OpenMediaPickerFn;
}) {
  const mem = content.memories;

  const updateMemoriesSection = (patch: Partial<typeof mem>) =>
    onChange({ ...content, memories: { ...mem, ...patch } });

  const updateItem = (index: number, patch: Partial<MemoryItem>) => {
    updateMemoriesSection({
      items: mem.items.map((item, idx) =>
        idx === index ? { ...item, ...patch } : item
      ),
    });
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
        description="Add both photos and videos! Upload or pick media, edit captions, dates, titles, or reorder along the fairy-light string."
      >
        <div className="space-y-4">
          {mem.items.map((item, idx) => {
            const activeType: 'image' | 'video' =
              item.mediaType === 'video' ? 'video' : 'image';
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

                    <SegmentedToggle
                      compact
                      value={activeType}
                      onChange={(nextType) => updateItem(idx, { mediaType: nextType })}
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

                  <ReorderControls
                    index={idx}
                    total={mem.items.length}
                    onMoveUp={() =>
                      updateMemoriesSection({
                        items: reorderArrayItem(mem.items, idx, -1),
                      })
                    }
                    onMoveDown={() =>
                      updateMemoriesSection({
                        items: reorderArrayItem(mem.items, idx, 1),
                      })
                    }
                    onRemove={() => removeMemory(idx)}
                    disableRemove={mem.items.length <= 1}
                  />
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
