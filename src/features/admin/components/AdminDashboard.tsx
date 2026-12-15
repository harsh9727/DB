'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Layers,
  KeyRound,
  Cake,
  HelpCircle,
  Gift,
  Images,
  Sparkles,
  Mail,
  Shield,
  Save,
  ExternalLink,
  LogOut,
  CheckCircle2,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import type { SiteContentConfig } from '@/lib/cms/siteContentSchema';
import type { PublicMediaAssets } from '@/lib/cms/cmsServer';
import { AdminLoginScreen } from './AdminLoginScreen';
import { StepManagerTab } from './StepManagerTab';
import { MediaPickerModal, type MediaPickerKind } from './MediaPickerModal';
import {
  GeneralEditor,
  CakeAndPuzzleEditor,
  GiftEditor,
  FireworksEditor,
} from './ContentEditorsPart1';
import {
  QuizEditor,
  MemoriesEditor,
  LetterEditor,
  BackupAndSecurityEditor,
} from './ContentEditorsPart2';

type AdminTabId =
  | 'steps'
  | 'general'
  | 'cake-puzzle'
  | 'quiz'
  | 'gift'
  | 'memories'
  | 'fireworks'
  | 'letter'
  | 'security';

interface TabItem {
  id: AdminTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ADMIN_TABS: TabItem[] = [
  { id: 'steps', label: 'Steps & Flow', icon: Layers },
  { id: 'general', label: 'Password & Welcome', icon: KeyRound },
  { id: 'cake-puzzle', label: 'Cake & Puzzle', icon: Cake },
  { id: 'quiz', label: 'Love Quiz', icon: HelpCircle },
  { id: 'gift', label: 'Special Gift', icon: Gift },
  { id: 'memories', label: 'Memories Wall', icon: Images },
  { id: 'fireworks', label: 'Fireworks', icon: Sparkles },
  { id: 'letter', label: 'Letter & Thank You', icon: Mail },
  { id: 'security', label: 'Backup & Security', icon: Shield },
];

const SESSION_KEY = 'birthday_admin_passcode';

export function AdminDashboard() {
  const [adminPasscode, setAdminPasscode] = useState<string | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [content, setContent] = useState<SiteContentConfig | null>(null);
  const [mediaAssets, setMediaAssets] = useState<PublicMediaAssets>({
    images: [],
    videos: [],
    audios: [],
  });
  const [activeTab, setActiveTab] = useState<AdminTabId>('steps');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [newAdminPasscode, setNewAdminPasscode] = useState('');
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Media Picker modal state
  const [mediaPickerState, setMediaPickerState] = useState<{
    isOpen: boolean;
    mediaKind: MediaPickerKind;
    currentValue: string;
    onSelect: (url: string) => void;
  }>({
    isOpen: false,
    mediaKind: 'image',
    currentValue: '',
    onSelect: () => {},
  });

  const showToast = useCallback(
    (type: 'success' | 'error', message: string) => {
      setToast({ type, message });
      window.setTimeout(() => {
        setToast((prev) => (prev?.message === message ? null : prev));
      }, 4000);
    },
    []
  );

  // Restore admin session from sessionStorage if valid
  useEffect(() => {
    let active = true;
    const restoreSession = async () => {
      try {
        const savedPasscode = sessionStorage.getItem(SESSION_KEY);
        if (!savedPasscode) {
          if (active) setIsCheckingSession(false);
          return;
        }

        const res = await fetch('/api/cms', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'verify', passcode: savedPasscode }),
        });

        const data = (await res.json()) as {
          valid?: boolean;
          content?: SiteContentConfig;
          mediaImages?: string[];
          mediaAssets?: PublicMediaAssets;
        };

        if (active && res.ok && data.valid && data.content) {
          setAdminPasscode(savedPasscode);
          setContent(data.content);
          setMediaAssets(
            data.mediaAssets ?? {
              images: data.mediaImages ?? [],
              videos: [],
              audios: [],
            }
          );
        } else {
          sessionStorage.removeItem(SESSION_KEY);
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

  const handleLoginSuccess = (
    passcode: string,
    loadedContent: SiteContentConfig,
    assets: PublicMediaAssets
  ) => {
    try {
      sessionStorage.setItem(SESSION_KEY, passcode);
    } catch {
      // Ignore storage failures
    }
    setAdminPasscode(passcode);
    setContent(loadedContent);
    setMediaAssets(assets);
    setHasUnsavedChanges(false);
  };

  const handleLogout = () => {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore
    }
    setAdminPasscode(null);
    setContent(null);
    setHasUnsavedChanges(false);
    setNewAdminPasscode('');
  };

  const handleContentChange = (nextContent: SiteContentConfig) => {
    setContent(nextContent);
    setHasUnsavedChanges(true);
  };

  const handleSaveAll = async () => {
    if (!content || !adminPasscode) return;
    setIsSaving(true);

    try {
      const res = await fetch('/api/cms', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-passcode': adminPasscode,
        },
        body: JSON.stringify({
          content,
          newAdminPasscode: newAdminPasscode.trim() || undefined,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        content?: SiteContentConfig;
        mediaImages?: string[];
        mediaAssets?: PublicMediaAssets;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.content) {
        showToast('error', data.error ?? 'Failed to save changes.');
        return;
      }

      if (newAdminPasscode.trim().length > 0) {
        const nextCode = newAdminPasscode.trim();
        setAdminPasscode(nextCode);
        try {
          sessionStorage.setItem(SESSION_KEY, nextCode);
        } catch {
          // Ignore
        }
        setNewAdminPasscode('');
      }

      setContent(data.content);
      if (data.mediaAssets) {
        setMediaAssets(data.mediaAssets);
      } else if (data.mediaImages) {
        setMediaAssets((prev) => ({ ...prev, images: data.mediaImages ?? prev.images }));
      }
      setHasUnsavedChanges(false);
      showToast('success', 'All changes saved and live on the website! ❤️');
    } catch {
      showToast('error', 'Network error while saving changes.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    if (!adminPasscode) return;
    setIsSaving(true);

    try {
      const res = await fetch('/api/cms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-passcode': adminPasscode,
        },
        body: JSON.stringify({ action: 'reset' }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        content?: SiteContentConfig;
        mediaImages?: string[];
        mediaAssets?: PublicMediaAssets;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.content) {
        showToast('error', data.error ?? 'Reset failed.');
        return;
      }

      setContent(data.content);
      if (data.mediaAssets) {
        setMediaAssets(data.mediaAssets);
      } else if (data.mediaImages) {
        setMediaAssets((prev) => ({ ...prev, images: data.mediaImages ?? prev.images }));
      }
      setHasUnsavedChanges(false);
      showToast('success', 'All steps and content restored to defaults.');
    } catch {
      showToast('error', 'Network error during reset.');
    } finally {
      setIsSaving(false);
    }
  };

  const openMediaPicker = (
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
  };

  if (isCheckingSession) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#150307] text-rose-200">
        <div className="flex items-center gap-2.5 text-sm">
          <Loader2 className="h-5 w-5 animate-spin text-rose-400" />
          <span>Loading Admin Panel...</span>
        </div>
      </div>
    );
  }

  if (!adminPasscode || !content) {
    return <AdminLoginScreen onSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-gradient-to-br from-[#140206] via-[#21050c] to-[#120205] text-cream-50 select-text">
      {/* Top Header Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-rose-300/15 bg-burgundy-950/90 px-4 py-3 sm:px-6 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-rose-600 to-pink-400 text-white shadow">
            <Sparkles className="h-4.5 w-4.5" />
          </div>
          <div>
            <h1 className="font-serif text-base sm:text-lg font-bold text-cream-50 leading-tight">
              Birthday Experience CMS
            </h1>
            <p className="text-[11px] text-rose-200/70">
              Manage all content, photos, and step order
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Unsaved / Saved Badge */}
          <span
            className={`rounded-full px-3 py-1 text-[11px] font-medium border ${
              hasUnsavedChanges
                ? 'border-amber-400/40 bg-amber-500/15 text-amber-200'
                : 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
            }`}
          >
            {hasUnsavedChanges ? 'Unsaved edits' : 'Saved'}
          </span>

          {/* Save Button */}
          <button
            type="button"
            disabled={isSaving}
            onClick={handleSaveAll}
            className="btn-romantic inline-flex items-center gap-1.5 rounded-full px-4 sm:px-5 py-2 text-xs font-semibold text-white shadow-lg disabled:opacity-60 cursor-pointer"
          >
            {isSaving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            <span>{isSaving ? 'Saving...' : 'Save All Changes'}</span>
          </button>

          {/* Open Live Site */}
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-champagne/35 bg-burgundy-900/70 px-3.5 py-2 text-xs font-medium text-champagne hover:bg-champagne/15 transition-colors"
          >
            <span className="hidden sm:inline">Live Site</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>

          {/* Lock / Logout */}
          <button
            type="button"
            onClick={handleLogout}
            title="Lock Admin Panel"
            className="inline-flex items-center gap-1.5 rounded-full border border-rose-300/20 bg-burgundy-900/70 px-3 py-2 text-xs font-medium text-rose-200 hover:bg-rose-500/20 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Lock</span>
          </button>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[110] flex items-center gap-2 rounded-2xl border border-rose-300/30 bg-burgundy-950/95 px-4 py-3 text-xs sm:text-sm shadow-2xl backdrop-blur-md">
          {toast.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
          )}
          <span className="text-cream-50">{toast.message}</span>
        </div>
      )}

      {/* Body: Responsive Sidebar + Scrollable Content Area */}
      <div className="flex flex-1 min-h-0 flex-col md:flex-row">
        {/* Sidebar Navigation */}
        <aside className="flex md:w-64 shrink-0 flex-row md:flex-col gap-1.5 overflow-x-auto md:overflow-y-auto border-b md:border-b-0 md:border-r border-rose-300/15 bg-burgundy-950/60 p-3">
          {ADMIN_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex md:flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-rose-600/80 to-rose-500/60 text-white shadow-md border border-rose-300/30'
                    : 'text-rose-200/80 hover:bg-rose-500/15 hover:text-white border border-transparent'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Main Editor Panel */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 md:p-8">
          <div className="mx-auto max-w-4xl pb-16">
            {activeTab === 'steps' && (
              <StepManagerTab
                steps={content.steps}
                navigationMode={content.navigationMode ?? 'after-password'}
                onNavigationModeChange={(mode) =>
                  handleContentChange({ ...content, navigationMode: mode })
                }
                onChange={(nextSteps) =>
                  handleContentChange({ ...content, steps: nextSteps })
                }
                onPickMedia={openMediaPicker}
              />
            )}

            {activeTab === 'general' && (
              <GeneralEditor
                content={content}
                onChange={handleContentChange}
                onPickImage={openMediaPicker}
              />
            )}

            {activeTab === 'cake-puzzle' && (
              <CakeAndPuzzleEditor
                content={content}
                onChange={handleContentChange}
                onPickImage={openMediaPicker}
              />
            )}

            {activeTab === 'quiz' && (
              <QuizEditor content={content} onChange={handleContentChange} />
            )}

            {activeTab === 'gift' && (
              <GiftEditor
                content={content}
                onChange={handleContentChange}
                onPickImage={openMediaPicker}
              />
            )}

            {activeTab === 'memories' && (
              <MemoriesEditor
                content={content}
                onChange={handleContentChange}
                onPickMedia={openMediaPicker}
              />
            )}

            {activeTab === 'fireworks' && (
              <FireworksEditor
                content={content}
                onChange={handleContentChange}
                onPickImage={openMediaPicker}
              />
            )}

            {activeTab === 'letter' && (
              <LetterEditor content={content} onChange={handleContentChange} />
            )}

            {activeTab === 'security' && (
              <BackupAndSecurityEditor
                content={content}
                newAdminPasscode={newAdminPasscode}
                onNewAdminPasscodeChange={(val) => {
                  setNewAdminPasscode(val);
                  setHasUnsavedChanges(true);
                }}
                onImportContent={(imported) => {
                  setContent(imported);
                  setHasUnsavedChanges(true);
                  showToast(
                    'success',
                    'Backup imported into editor. Click "Save All Changes" to publish.'
                  );
                }}
                onResetDefaults={handleResetDefaults}
              />
            )}
          </div>
        </div>
      </div>

      {/* Media Picker Modal */}
      <MediaPickerModal
        isOpen={mediaPickerState.isOpen}
        mediaKind={mediaPickerState.mediaKind}
        currentValue={mediaPickerState.currentValue}
        mediaAssets={mediaAssets}
        adminPasscode={adminPasscode}
        onSelect={mediaPickerState.onSelect}
        onMediaUploaded={(_newUrl, updatedAssets) => setMediaAssets(updatedAssets)}
        onClose={() =>
          setMediaPickerState((prev) => ({ ...prev, isOpen: false }))
        }
      />
    </div>
  );
}
