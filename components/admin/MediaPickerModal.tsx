'use client';

import React, { useRef, useState } from 'react';
import { X, Upload, Check, Image as ImageIcon, Loader2 } from 'lucide-react';

interface MediaPickerModalProps {
  isOpen: boolean;
  currentValue: string;
  mediaImages: string[];
  adminPasscode: string;
  onSelect: (url: string) => void;
  onMediaUploaded: (newUrl: string, updatedList: string[]) => void;
  onClose: () => void;
}

export function MediaPickerModal({
  isOpen,
  currentValue,
  mediaImages,
  adminPasscode,
  onSelect,
  onMediaUploaded,
  onClose,
}: MediaPickerModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  if (!isOpen) return null;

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
        mediaImages?: string[];
        error?: string;
      };

      if (!res.ok || !data.url) {
        setUploadError(data.error ?? 'Failed to upload image.');
        return;
      }

      onMediaUploaded(data.url, data.mediaImages ?? [data.url, ...mediaImages]);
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
            <ImageIcon className="h-5 w-5 text-rose-400" />
            <h3 className="font-serif text-lg font-semibold text-cream-50">
              Choose or Upload Photo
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
          <p className="text-xs text-rose-200/80">
            Select an existing photo below or upload a new photo from your device (max 10 MB).
          </p>
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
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
              <span>{isUploading ? 'Uploading...' : 'Upload New Photo'}</span>
            </button>
          </div>
        </div>

        {uploadError && (
          <div className="mx-5 mt-3 rounded-xl border border-rose-500/40 bg-rose-950/70 px-3 py-2 text-xs text-rose-200">
            {uploadError}
          </div>
        )}

        {/* Images Grid */}
        <div className="flex-1 overflow-y-auto p-5">
          {mediaImages.length === 0 ? (
            <div className="py-12 text-center text-sm text-rose-200/60">
              No local images found yet. Upload one using the button above!
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {mediaImages.map((imgUrl) => {
                const isSelected = currentValue === imgUrl;
                const fileName = imgUrl.split('/').pop() ?? imgUrl;
                return (
                  <button
                    key={imgUrl}
                    type="button"
                    onClick={() => {
                      onSelect(imgUrl);
                      onClose();
                    }}
                    className={`group relative flex flex-col overflow-hidden rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-rose-400 ring-2 ring-rose-400/50 bg-rose-950/50'
                        : 'border-rose-300/15 bg-burgundy-950/60 hover:border-rose-300/45'
                    }`}
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-black/40">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imgUrl}
                        alt={fileName}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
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
                        {imgUrl}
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
