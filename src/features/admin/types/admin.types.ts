import type { MediaPickerKind, PublicMediaAssets } from '@/types/shared.types';

export type AdminTabId =
  | 'steps'
  | 'general'
  | 'cake-puzzle'
  | 'quiz'
  | 'gift'
  | 'memories'
  | 'fireworks'
  | 'letter'
  | 'security';

export interface AdminToastState {
  type: 'success' | 'error';
  message: string;
}

export type OpenMediaPickerFn = (
  currentValue: string,
  onSelect: (url: string) => void,
  mediaKind?: MediaPickerKind
) => void;

export interface MediaPickerModalState {
  isOpen: boolean;
  mediaKind: MediaPickerKind;
  currentValue: string;
  onSelect: (url: string) => void;
}

export const EMPTY_MEDIA_ASSETS: PublicMediaAssets = {
  images: [],
  videos: [],
  audios: [],
};
