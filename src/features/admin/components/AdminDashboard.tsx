'use client';

import React from 'react';
import {
  AlertTriangle,
  Cake,
  CheckCircle2,
  ExternalLink,
  Gift,
  HelpCircle,
  Images,
  KeyRound,
  Layers,
  Loader2,
  LogOut,
  Mail,
  Save,
  Shield,
  Sparkles,
} from 'lucide-react';
import { useAdminDashboard } from '../hooks/useAdminDashboard';
import type { AdminTabId } from '../types/admin.types';
import { AdminLoginScreen } from './AdminLoginScreen';
import { ContentProtectionProvider } from '@/components/security/ContentProtectionProvider';
import { MediaPickerModal } from './MediaPickerModal';
import { StepManagerTab } from './StepManagerTab';
import { BackupAndSecurityEditor } from './editors/BackupAndSecurityEditor';
import { CakeAndPuzzleEditor } from './editors/CakeAndPuzzleEditor';
import { FireworksEditor } from './editors/FireworksEditor';
import { GeneralEditor } from './editors/GeneralEditor';
import { GiftEditor } from './editors/GiftEditor';
import { LetterEditor } from './editors/LetterEditor';
import { MemoriesEditor } from './editors/MemoriesEditor';
import { QuizEditor } from './editors/QuizEditor';

interface TabItem {
  id: AdminTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ADMIN_TABS: readonly TabItem[] = [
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

export function AdminDashboard() {
  const {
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
  } = useAdminDashboard();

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

  if (!isAuthenticated || !content) {
    return <AdminLoginScreen onSuccess={handleLoginSuccess} />;
  }

  return (
    <ContentProtectionProvider initialPrivacyEnabled={false} protectKeyboardShortcuts={false}>
    <div className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-gradient-to-br from-[#140206] via-[#21050c] to-[#120205] text-cream-50 select-text">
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
          <span
            className={`rounded-full px-3 py-1 text-[11px] font-medium border ${
              hasUnsavedChanges
                ? 'border-amber-400/40 bg-amber-500/15 text-amber-200'
                : 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
            }`}
          >
            {hasUnsavedChanges ? 'Unsaved edits' : 'Saved'}
          </span>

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

          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-champagne/35 bg-burgundy-900/70 px-3.5 py-2 text-xs font-medium text-champagne hover:bg-champagne/15 transition-colors"
          >
            <span className="hidden sm:inline">Live Site</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>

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

      <div className="flex flex-1 min-h-0 flex-col md:flex-row">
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
                onPickMedia={openMediaPicker}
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
                onPrivacyShieldChange={(enabled) =>
                  handleContentChange({ ...content, privacyShieldEnabled: enabled })
                }
                newAdminPasscode={newAdminPasscode}
                onNewAdminPasscodeChange={handleNewPasscodeChange}
                onImportContent={handleImportContent}
                onResetDefaults={handleResetDefaults}
              />
            )}
          </div>
        </div>
      </div>

      <MediaPickerModal
        isOpen={mediaPickerState.isOpen}
        mediaKind={mediaPickerState.mediaKind}
        currentValue={mediaPickerState.currentValue}
        mediaAssets={mediaAssets}
        onSelect={mediaPickerState.onSelect}
        onMediaUploaded={handleMediaUploaded}
        onClose={closeMediaPicker}
      />
    </div>
    </ContentProtectionProvider>
  );
}
