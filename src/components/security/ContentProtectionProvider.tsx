'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

interface ContentProtectionContextValue {
  privacyModeEnabled: boolean;
  setPrivacyModeEnabled: (enabled: boolean) => void;
  isTabHidden: boolean;
  shouldObscureMedia: boolean;
}

const ContentProtectionContext = createContext<ContentProtectionContextValue>({
  privacyModeEnabled: true,
  setPrivacyModeEnabled: () => {},
  isTabHidden: false,
  shouldObscureMedia: false,
});

interface ContentProtectionProviderProps {
  initialPrivacyEnabled?: boolean;
  protectKeyboardShortcuts?: boolean;
  children: React.ReactNode;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target instanceof HTMLElement && target.isContentEditable) return true;
  return Boolean(target.closest('input, textarea, select, [contenteditable="true"]'));
}

function isProtectedMediaTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (isEditableElement(target)) return false;
  if (target.tagName === 'IMG' || target.tagName === 'VIDEO' || target.tagName === 'CANVAS') {
    return true;
  }
  return Boolean(target.closest('[data-protected-media="true"]'));
}

/**
 * Centralized client-side screenshot deterrence & media protection provider.
 * Implements targeted context-menu, drag-and-drop, save/print shortcut deterrence,
 * and optional tab-visibility blur without breaking keyboard accessibility,
 * text inputs, Admin editing, or audio/video playback.
 */
export function ContentProtectionProvider({
  initialPrivacyEnabled = true,
  protectKeyboardShortcuts = true,
  children,
}: ContentProtectionProviderProps) {
  const [privacyModeEnabled, setPrivacyModeEnabled] = useState<boolean>(initialPrivacyEnabled);
  const [isTabHidden, setIsTabHidden] = useState<boolean>(false);

  useEffect(() => {
    setPrivacyModeEnabled(initialPrivacyEnabled);
  }, [initialPrivacyEnabled]);

  useEffect(() => {
    if (typeof document === 'undefined') return;

    const handleVisibilityChange = () => {
      setIsTabHidden(document.visibilityState === 'hidden');
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (isProtectedMediaTarget(e.target)) {
        e.preventDefault();
      }
    };

    const handleDragStart = (e: DragEvent) => {
      if (isProtectedMediaTarget(e.target)) {
        e.preventDefault();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!protectKeyboardShortcuts || isEditableElement(e.target)) return;
      const key = e.key.toLowerCase();
      // Deter casual full-page save (Ctrl/Cmd+S) & print/PDF capture (Ctrl/Cmd+P)
      // while leaving DevTools, Tab, Enter, Space, Escape, and accessibility intact.
      if ((e.ctrlKey || e.metaKey) && !e.altKey && (key === 's' || key === 'p')) {
        e.preventDefault();
      }
    };

    handleVisibilityChange();
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('dragstart', handleDragStart);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('dragstart', handleDragStart);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [protectKeyboardShortcuts]);

  const handleSetPrivacyModeEnabled = useCallback((enabled: boolean) => {
    setPrivacyModeEnabled(enabled);
  }, []);

  const shouldObscureMedia = privacyModeEnabled && isTabHidden;

  return (
    <ContentProtectionContext.Provider
      value={{
        privacyModeEnabled,
        setPrivacyModeEnabled: handleSetPrivacyModeEnabled,
        isTabHidden,
        shouldObscureMedia,
      }}
    >
      {children}
    </ContentProtectionContext.Provider>
  );
}

export function useContentProtection(): ContentProtectionContextValue {
  return useContext(ContentProtectionContext);
}
