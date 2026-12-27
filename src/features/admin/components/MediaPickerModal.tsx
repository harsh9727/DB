'use client';

import React, { useRef, useState } from 'react';
import {
  Check,
  Film,
  Image as ImageIcon,
  Loader2,
  Music,
  Upload,
  X,
} from 'lucide-react';
import type { MediaPickerKind, PublicMediaAssets } from '@/types/shared.types';
import { derivePosterUrl } from '@/lib/media/mediaTypes';
import { uploadAdminMedia } from '../services/adminApi';

interface MediaPickerModalProps {
  isOpen: boolean;
  mediaKind?: MediaPickerKind;
  currentValue: string;
  mediaAssets: PublicMediaAssets;
  onSelect: (url: string) => void;
  onMediaUploaded: (newUrl: string, updatedAssets: PublicMediaAssets) => void;
  onClose: () => void;
}

const PICKER_META: Record<
  MediaPickerKind,
  { title: string; uploadBtn: string; accept: string; limitHint: string }
> = {
  image: {
    title: 'Choose or Upload Photo',
    uploadBtn: 'Upload New Photo',
    accept: 'image/jpeg,image/png,image/webp,image/gif',
    limitHint: 'Select an existing photo below or upload a new photo (max 10 MB).',
  },
  video: {
    title: 'Choose or Upload Video',
    uploadBtn: 'Upload New Video',
    accept: 'video/mp4,video/webm,video/quicktime',
    limitHint: 'Select an existing video or upload an MP4/WebM/MOV file (max 80 MB).',
  },
  audio: {
    title: 'Choose or Upload Background Music',
    uploadBtn: 'Upload Music Track',
    accept: 'audio/mpeg,audio/wav,audio/ogg,audio/mp4',
    limitHint: 'Select an existing audio file or upload an MP3/WAV/M4A track (max 25 MB).',
  },
};

export function MediaPickerModal({
  isOpen,
  mediaKind = 'image',
  currentValue,
  mediaAssets,
  onSelect,
  onMediaUploaded,
  onClose,
}: MediaPickerModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  if (!isOpen) return null;

  const items =
    mediaKind === 'video'
      ? mediaAssets.videos
      : mediaKind === 'audio'
      ? mediaAssets.audios
      : mediaAssets.images;

  const meta = PICKER_META[mediaKind];
  const HeaderIcon =
    mediaKind === 'video' ? Film : mediaKind === 'audio' ? Music : ImageIcon;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError(null);

    try {
      const result = await uploadAdminMedia(file);
      if (!result.ok || !result.data) {
        setUploadError(result.error ?? 'Failed to upload file.');
        return;
      }

      onMediaUploaded(result.data.url, result.data.mediaAssets);
      onSelect(result.data.url);
      onClose();
    } catch {
      setUploadError('Network error while uploading.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm select-text"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-rose-300/25 bg-[#1e060c] text-cream-50 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-rose-300/15 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <HeaderIcon className="h-5 w-5 text-rose-400" />
            <h3 className="font-serif text-lg font-semibold text-cream-50">
              {meta.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-rose-200/70 hover:bg-rose-500/20 hover:text-white cursor-pointer"
            aria-label="Close media picker"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rose-300/10 bg-burgundy-950/60 px-5 py-3">
          <p className="text-xs text-rose-200/80">{meta.limitHint}</p>
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept={meta.accept}
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500 disabled:opacity-60 cursor-pointer transition-colors"
            >
              {isUploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              <span>{isUploading ? 'Uploading...' : meta.uploadBtn}</span>
            </button>
          </div>
        </div>

        {uploadError && (
          <div className="mx-5 mt-3 rounded-xl border border-rose-500/40 bg-rose-950/70 px-3 py-2 text-xs text-rose-200">
            {uploadError}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="py-12 text-center text-sm text-rose-200/60">
              No local {mediaKind} files found yet. Upload one using the button above!
            </div>
          ) : mediaKind === 'audio' ? (
            <div className="space-y-2.5">
              {items.map((audioUrl) => {
                const isSelected = currentValue === audioUrl;
                const fileName = audioUrl.split('/').pop() ?? audioUrl;
                return (
                  <div
                    key={audioUrl}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-3 transition-all ${
                      isSelected
                        ? 'border-rose-400 ring-2 ring-rose-400/50 bg-rose-950/50'
                        : 'border-rose-300/15 bg-burgundy-950/60 hover:border-rose-300/45'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Music className="h-4 w-4 text-champagne-gold shrink-0" />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-cream-50">
                          {fileName}
                        </p>
                        <p className="truncate text-[10px] text-rose-200/55">
                          {audioUrl}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <audio
                        src={audioUrl}
                        controls
                        preload="none"
                        className="h-8 max-w-[200px]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          onSelect(audioUrl);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer shrink-0"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>{isSelected ? 'Selected' : 'Use'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {items.map((mediaUrl) => {
                const isSelected = currentValue === mediaUrl;
                const fileName = mediaUrl.split('/').pop() ?? mediaUrl;
                return (
                  <button
                    key={mediaUrl}
                    type="button"
                    onClick={() => {
                      onSelect(mediaUrl);
                      onClose();
                    }}
                    className={`group relative flex flex-col overflow-hidden rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-rose-400 ring-2 ring-rose-400/50 bg-rose-950/50'
                        : 'border-rose-300/15 bg-burgundy-950/60 hover:border-rose-300/45'
                    }`}
                  >
                    <div
                      data-protected-media="true"
                      onContextMenu={(e) => e.preventDefault()}
                      className="protected-media relative aspect-[4/3] w-full overflow-hidden bg-black/40 flex items-center justify-center"
                    >
                      {mediaKind === 'video' ? (
                        <div className="relative h-full w-full flex items-center justify-center bg-burgundy-950/80">
                          {/* Load lightweight generated WebP poster instead of 16 eager videos */}
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={derivePosterUrl(mediaUrl)}
                            alt={fileName}
                            loading="lazy"
                            draggable={false}
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          <div className="pointer-events-none absolute bottom-2 left-2 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-rose-300 border border-white/15">
                            <Film className="h-3 w-3" />
                          </div>
                        </div>
                      ) : (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={mediaUrl}
                          alt={fileName}
                          loading="lazy"
                          draggable={false}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      )}
                      {isSelected && (
                        <div className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-rose-500 text-white shadow">
                          <Check className="h-3.5 w-3.5" />
                        </div>
                      )}
                    </div>
                    <div className="px-2.5 py-2">
                      <p className="truncate text-[11px] font-medium text-cream-100">
                        {fileName}
                      </p>
                      <p className="truncate text-[10px] text-rose-200/55">
                        {mediaUrl}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
