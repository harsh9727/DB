import type { SiteContentConfig } from '@/lib/cms/siteContentSchema';

export type MediaPickerKind = 'image' | 'video' | 'audio';

export interface PublicMediaAssets {
  images: string[];
  videos: string[];
  audios: string[];
}

export interface ApiErrorResponse {
  error: string;
  retryAfterSec?: number;
}

export interface CmsGetResponse {
  authenticated?: boolean;
  content: SiteContentConfig;
  mediaAssets?: PublicMediaAssets;
}

export interface CmsVerifyRequest {
  action: 'verify';
  passcode: string;
}

export interface CmsResetRequest {
  action: 'reset';
}

export interface CmsLogoutRequest {
  action: 'logout';
}

export type CmsPostRequest =
  | CmsVerifyRequest
  | CmsResetRequest
  | CmsLogoutRequest;

export interface CmsAuthVerifyResponse {
  valid: boolean;
  content: SiteContentConfig;
  mediaAssets: PublicMediaAssets;
}

export interface CmsSaveRequest {
  content: Partial<SiteContentConfig>;
  newAdminPasscode?: string;
}

export interface CmsMutationResponse {
  ok: boolean;
  content: SiteContentConfig;
  mediaAssets: PublicMediaAssets;
}

export interface CmsLogoutResponse {
  ok: boolean;
}

export interface UploadSuccessResponse {
  ok: boolean;
  url: string;
  mediaAssets: PublicMediaAssets;
}
