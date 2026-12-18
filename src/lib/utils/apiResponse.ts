import { NextResponse } from 'next/server';
import type { ApiErrorResponse } from '@/types/shared.types';

const SECURITY_HEADERS: Record<string, string> = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, private',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

export function apiSuccess<T>(
  payload: T,
  status = 200,
  extraHeaders?: Record<string, string>
): NextResponse<T> {
  return NextResponse.json(payload, {
    status,
    headers: {
      ...SECURITY_HEADERS,
      ...(extraHeaders ?? {}),
    },
  });
}

export function apiError(
  error: string,
  status: number,
  extra?: { retryAfterSec?: number; headers?: Record<string, string> }
): NextResponse<ApiErrorResponse> {
  const body: ApiErrorResponse = extra?.retryAfterSec
    ? { error, retryAfterSec: extra.retryAfterSec }
    : { error };

  const headers: Record<string, string> = {
    ...SECURITY_HEADERS,
    ...(extra?.headers ?? {}),
  };

  if (extra?.retryAfterSec) {
    headers['Retry-After'] = String(extra.retryAfterSec);
  }

  return NextResponse.json(body, { status, headers });
}
