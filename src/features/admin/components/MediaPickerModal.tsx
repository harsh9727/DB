'use client';

import React, { useRef, useState } from 'react';
import {
  X,
  Upload,
  Check,
  Image as ImageIcon,
  Film,
  Music,
  Loader2,
} from 'lucide-react';
import type { PublicMediaAssets } from '@/lib/cms/cmsServer';

export type MediaPickerKind = 'image' | 'video' | 'audio';

interface MediaPickerModalProps {
  isOpen: boolean;
  mediaKind?: MediaPickerKind;
  currentValue: string;
  mediaAssets: PublicMediaAssets;
  adminPasscode: string;
  onSelect: (url: string) => void;
  onMediaUploaded: (newUrl: string, updatedAssets: PublicMediaAssets) => void;
  onClose: () => void;
}

export function MediaPickerModal({
  isOpen,
  mediaKind = 'image',
  currentValue,
  mediaAssets,
  adminPasscode,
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

  const titleLabel =
    mediaKind === 'video'
      ? 'Choose or Upload Video'
      : mediaKind === 'audio'
      ? 'Choose or Upload Background Music'
      : 'Choose or Upload Photo';

  const uploadBtnLabel =
    mediaKind === 'video'
      ? 'Upload New Video'
      : mediaKind === 'audio'
      ? 'Upload Music Track'
      : 'Upload New Photo';

  const acceptMime =
    mediaKind === 'video'
      ? 'video/*'
      : mediaKind === 'audio'
      ? 'audio/*'
      : 'image/*';

  const limitHint =
    mediaKind === 'video'
      ? 'Select an existing video or upload an MP4/WebM/MOV file (max 80 MB).'
      : mediaKind === 'audio'
      ? 'Select an existing audio file or upload an MP3/WAV/M4A track (max 25 MB).'
      : 'Select an existing photo below or upload a new photo from your device (max 10 MB).';

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'x-admin-passcode': adminPasscode,
        },
        body: formData,
      });

      const data = (await res.json()) as {
        ok?: boolean;
        url?: string;
        mediaAssets?: PublicMediaAssets;
        error?: string;
      };

      if (!res.ok || !data.url) {
        setUploadError(data.error ?? 'Failed to upload file.');
        return;
      }

      const nextAssets: PublicMediaAssets = data.mediaAssets ?? {
        ...mediaAssets,
        images:
          mediaKind === 'image'
            ? [data.url, ...mediaAssets.images]
            : mediaAssets.images,
        videos:
          mediaKind === 'video'
            ? [data.url, ...mediaAssets.videos]
            : mediaAssets.videos,
        audios:
          mediaKind === 'audio'
            ? [data.url, ...mediaAssets.audios]
            : mediaAssets.audios,
      };

      onMediaUploaded(data.url, nextAssets);
      onSelect(data.url);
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

  const HeaderIcon =
    mediaKind === 'video' ? Film : mediaKind === 'audio' ? Music : ImageIcon;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm select-text"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-rose-300/25 bg-[#1e060c] text-cream-50 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-rose-300/15 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <HeaderIcon className="h-5 w-5 text-rose-400" />
            <h3 className="font-serif text-lg font-semibold text-cream-50">
              {titleLabel}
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

        {/* Upload Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rose-300/10 bg-burgundy-950/60 px-5 py-3">
          <p className="text-xs text-rose-200/80">{limitHint}</p>
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept={acceptMime}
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
              <span>{isUploading ? 'Uploading...' : uploadBtnLabel}</span>
            </button>
          </div>
        </div>

        {uploadError && (
          <div className="mx-5 mt-3 rounded-xl border border-rose-500/40 bg-rose-950/70 px-3 py-2 text-xs text-rose-200">
            {uploadError}
          </div>
        )}

        {/* Media Grid / List */}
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
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-black/40 flex items-center justify-center">
                      {mediaKind === 'video' ? (
                        <video
                          src={mediaUrl}
                          muted
                          playsInline
                          preload="metadata"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={mediaUrl}
                          alt={fileName}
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
