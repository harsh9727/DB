'use client';

import type { SiteContentConfig } from '@/lib/cms/siteContentSchema';
import type {
  ApiErrorResponse,
  CmsAuthVerifyResponse,
  CmsGetResponse,
  CmsMutationResponse,
  PublicMediaAssets,
  UploadSuccessResponse,
} from '@/types/shared.types';
import { EMPTY_MEDIA_ASSETS } from '../types/admin.types';

export interface AdminApiResult<T> {
  ok: boolean;
  status: number;
  data?: T;
  error?: string;
}

async function readJsonSafe<T>(res: Response): Promise<T | null> {
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchAdminSession(): Promise<AdminApiResult<CmsGetResponse>> {
  const res = await fetch('/api/cms', {
    method: 'GET',
    cache: 'no-store',
    credentials: 'same-origin',
  });
  const data = await readJsonSafe<CmsGetResponse & ApiErrorResponse>(res);
  if (!res.ok || !data) {
    return { ok: false, status: res.status, error: data?.error ?? 'Unable to load session.' };
  }
  return { ok: true, status: res.status, data };
}

export async function verifyAdminPasscode(
  passcode: string
): Promise<AdminApiResult<CmsAuthVerifyResponse>> {
  const res = await fetch('/api/cms', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'verify', passcode: passcode.trim() }),
  });
  const data = await readJsonSafe<CmsAuthVerifyResponse & ApiErrorResponse>(res);
  if (!res.ok || !data?.valid || !data.content) {
    return {
      ok: false,
      status: res.status,
      error: data?.error ?? 'Incorrect admin passcode. Please try again.',
    };
  }
  return { ok: true, status: res.status, data };
}

export async function logoutAdminSession(): Promise<void> {
  await fetch('/api/cms', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'logout' }),
  }).catch(() => {});
}

export async function saveCmsContent(
  content: SiteContentConfig,
  newAdminPasscode?: string
): Promise<AdminApiResult<CmsMutationResponse>> {
  const trimmedNew = newAdminPasscode?.trim() ?? '';
  const res = await fetch('/api/cms', {
    method: 'PUT',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      content,
      newAdminPasscode: trimmedNew.length > 0 ? trimmedNew : undefined,
    }),
  });
  const data = await readJsonSafe<CmsMutationResponse & ApiErrorResponse>(res);
  if (!res.ok || !data?.ok || !data.content) {
    return {
      ok: false,
      status: res.status,
      error: data?.error ?? 'Failed to save changes.',
    };
  }
  return { ok: true, status: res.status, data };
}

export async function resetCmsContent(): Promise<AdminApiResult<CmsMutationResponse>> {
  const res = await fetch('/api/cms', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'reset' }),
  });
  const data = await readJsonSafe<CmsMutationResponse & ApiErrorResponse>(res);
  if (!res.ok || !data?.ok || !data.content) {
    return {
      ok: false,
      status: res.status,
      error: data?.error ?? 'Reset failed.',
    };
  }
  return { ok: true, status: res.status, data };
}

export async function uploadAdminMedia(
  file: File
): Promise<AdminApiResult<UploadSuccessResponse>> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch('/api/upload', {
    method: 'POST',
    credentials: 'same-origin',
    body: formData,
  });

  const data = await readJsonSafe<UploadSuccessResponse & ApiErrorResponse>(res);
  if (!res.ok || !data?.ok || !data.url) {
    return {
      ok: false,
      status: res.status,
      error: data?.error ?? 'Failed to upload file.',
    };
  }

  return {
    ok: true,
    status: res.status,
    data: {
      ...data,
      mediaAssets: data.mediaAssets ?? EMPTY_MEDIA_ASSETS,
    },
  };
}

export function normalizeAssets(assets?: PublicMediaAssets): PublicMediaAssets {
  return assets ?? EMPTY_MEDIA_ASSETS;
}
