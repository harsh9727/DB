'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import type { SiteContentConfig } from '@/lib/cms/siteContentSchema';
import type { MediaPickerKind, PublicMediaAssets } from '@/types/shared.types';
import {
  fetchAdminSession,
  logoutAdminSession,
  normalizeAssets,
  resetCmsContent,
  saveCmsContent,
} from '../services/adminApi';
import {
  EMPTY_MEDIA_ASSETS,
  type AdminTabId,
  type AdminToastState,
  type MediaPickerModalState,
  type OpenMediaPickerFn,
} from '../types/admin.types';

/**
 * Manages Admin CMS authentication state (HttpOnly cookie session),
 * draft editing state, toast timers, media picker modal, and persistence calls.
 */
export function useAdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [content, setContent] = useState<SiteContentConfig | null>(null);
  const [mediaAssets, setMediaAssets] = useState<PublicMediaAssets>(EMPTY_MEDIA_ASSETS);
  const [activeTab, setActiveTab] = useState<AdminTabId>('steps');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [newAdminPasscode, setNewAdminPasscode] = useState('');
  const [toast, setToast] = useState<AdminToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [mediaPickerState, setMediaPickerState] = useState<MediaPickerModalState>({
    isOpen: false,
    mediaKind: 'image',
    currentValue: '',
    onSelect: () => {},
  });

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ type, message });
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
      toastTimerRef.current = null;
    }, 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Warn before closing tab if unsaved edits exist
  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  // Check existing HttpOnly cookie session on mount
  useEffect(() => {
    let active = true;
    const restoreSession = async () => {
      try {
        const result = await fetchAdminSession();
        if (active && result.ok && result.data?.authenticated && result.data.content) {
          setIsAuthenticated(true);
          setContent(result.data.content);
          setMediaAssets(normalizeAssets(result.data.mediaAssets));
        }
      } catch {
        // Require manual sign-in
      } finally {
        if (active) setIsCheckingSession(false);
      }
    };

    restoreSession().catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleLoginSuccess = useCallback(
    (loadedContent: SiteContentConfig, assets: PublicMediaAssets) => {
      setIsAuthenticated(true);
      setContent(loadedContent);
      setMediaAssets(normalizeAssets(assets));
      setHasUnsavedChanges(false);
    },
    []
  );

  const handleLogout = useCallback(() => {
    logoutAdminSession().catch(() => {});
    setIsAuthenticated(false);
    setContent(null);
    setHasUnsavedChanges(false);
    setNewAdminPasscode('');
  }, []);

  const handleContentChange = useCallback((nextContent: SiteContentConfig) => {
    setContent(nextContent);
    setHasUnsavedChanges(true);
  }, []);

  const handleNewPasscodeChange = useCallback((val: string) => {
    setNewAdminPasscode(val);
    setHasUnsavedChanges(true);
  }, []);

  const handleImportContent = useCallback(
    (imported: SiteContentConfig) => {
      setContent(imported);
      setHasUnsavedChanges(true);
      showToast(
        'success',
        'Backup imported into editor. Click "Save All Changes" to publish.'
      );
    },
    [showToast]
  );

  const handleSaveAll = useCallback(async () => {
    if (!content || !isAuthenticated) return;
    setIsSaving(true);
    try {
      const result = await saveCmsContent(content, newAdminPasscode);
      if (!result.ok || !result.data) {
        if (result.status === 401) {
          setIsAuthenticated(false);
        }
        showToast('error', result.error ?? 'Failed to save changes.');
        return;
      }

      if (newAdminPasscode.trim().length > 0) {
        setNewAdminPasscode('');
      }
      setContent(result.data.content);
      setMediaAssets(normalizeAssets(result.data.mediaAssets));
      setHasUnsavedChanges(false);
      showToast('success', 'All changes saved and live on the website! ❤️');
    } catch {
      showToast('error', 'Network error while saving changes.');
    } finally {
      setIsSaving(false);
    }
  }, [content, isAuthenticated, newAdminPasscode, showToast]);

  const handleResetDefaults = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsSaving(true);
    try {
      const result = await resetCmsContent();
      if (!result.ok || !result.data) {
        if (result.status === 401) {
          setIsAuthenticated(false);
        }
        showToast('error', result.error ?? 'Reset failed.');
        return;
      }

      setContent(result.data.content);
      setMediaAssets(normalizeAssets(result.data.mediaAssets));
      setHasUnsavedChanges(false);
      showToast('success', 'All steps and content restored to defaults.');
    } catch {
      showToast('error', 'Network error during reset.');
    } finally {
      setIsSaving(false);
    }
  }, [isAuthenticated, showToast]);

  const openMediaPicker: OpenMediaPickerFn = useCallback(
    (
      currentValue: string,
      onSelect: (url: string) => void,
      mediaKind: MediaPickerKind = 'image'
    ) => {
      setMediaPickerState({
        isOpen: true,
        mediaKind,
        currentValue,
        onSelect,
      });
    },
    []
  );

  const closeMediaPicker = useCallback(() => {
    setMediaPickerState((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const handleMediaUploaded = useCallback(
    (_newUrl: string, updatedAssets: PublicMediaAssets) => {
      setMediaAssets(updatedAssets);
    },
    []
  );

  return {
    isAuthenticated,
    isCheckingSession,
    content,
    mediaAssets,
    activeTab,
    setActiveTab,
    hasUnsavedChanges,
    isSaving,
    newAdminPasscode,
    toast,
    mediaPickerState,
    handleLoginSuccess,
    handleLogout,
    handleContentChange,
    handleNewPasscodeChange,
    handleImportContent,
    handleSaveAll,
    handleResetDefaults,
    openMediaPicker,
    closeMediaPicker,
    handleMediaUploaded,
  };
}
