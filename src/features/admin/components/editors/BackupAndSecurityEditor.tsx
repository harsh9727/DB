'use client';

import React, { useRef, useState } from 'react';
import { Download, KeyRound, RotateCcw, Shield, Upload } from 'lucide-react';
import { ADMIN_AUTH_CONFIG } from '@/config/app.config';
import {
  mergeSiteContent,
  type SiteContentConfig,
} from '@/lib/cms/siteContentSchema';
import { validateSiteContentPayload } from '@/lib/cms/cmsValidation';
import { FieldInput, SectionCard, SegmentedToggle } from '../AdminFormPrimitives';

export function BackupAndSecurityEditor({
  content,
  onPrivacyShieldChange,
  newAdminPasscode,
  onNewAdminPasscodeChange,
  onImportContent,
  onResetDefaults,
}: {
  content: SiteContentConfig;
  onPrivacyShieldChange: (enabled: boolean) => void;
  newAdminPasscode: string;
  onNewAdminPasscodeChange: (val: string) => void;
  onImportContent: (imported: SiteContentConfig) => void;
  onResetDefaults: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  const handleExport = () => {
    const exportPayload: SiteContentConfig = {
      ...content,
      adminPasscode: '',
    };
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `birthday-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const validated = validateSiteContentPayload(parsed);
      if (!validated.ok) {
        setImportError(validated.error);
        return;
      }
      const merged = mergeSiteContent(validated.data);
      onImportContent(merged);
    } catch {
      setImportError('Invalid JSON backup file.');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-5">
      <SectionCard
        title="Content Protection & Tab Privacy Shield"
        description="Configure subtle watermarks and automatic tab-switch blurring for personal photos and videos. Browser-level measures deter casual saving and printing, though OS-level capture cannot be guaranteed blocked."
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-champagne-light">
              <Shield className="h-3.5 w-3.5 text-rose-400" />
              <span>Obscure Media When Tab Is Hidden</span>
            </div>
            <p className="text-[11px] text-rose-200/75">
              Temporarily blurs protected photos and videos when switching tabs or minimizing, without interrupting playback or resetting progress.
            </p>
          </div>
          <SegmentedToggle
            value={(content.privacyShieldEnabled ?? true) ? 'on' : 'off'}
            onChange={(val) => onPrivacyShieldChange(val === 'on')}
            options={[
              { id: 'on', label: 'Enabled' },
              { id: 'off', label: 'Disabled' },
            ]}
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Admin Panel Passcode"
        description="Leave blank to keep your existing admin passcode. Applied when you click Save All Changes."
      >
        <div className="max-w-sm">
          <FieldInput
            label="New Admin Passcode"
            type="password"
            value={newAdminPasscode}
            onChange={onNewAdminPasscodeChange}
            placeholder="Enter new passcode (optional)..."
            helper={`Minimum ${ADMIN_AUTH_CONFIG.MIN_PASSCODE_LENGTH} characters. Stored salted & scrypt-hashed on the server.`}
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Backup & Restore"
        description="Download a JSON backup of all steps and content, or restore from a previous backup."
      >
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-xl border border-champagne/40 bg-burgundy-950/80 px-4 py-2.5 text-xs font-semibold text-champagne hover:bg-champagne/15 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Export Backup JSON</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-300/30 bg-burgundy-950/80 px-4 py-2.5 text-xs font-semibold text-rose-100 hover:bg-rose-500/20 cursor-pointer"
          >
            <Upload className="h-4 w-4" />
            <span>Import Backup JSON</span>
          </button>
        </div>

        {importError && (
          <p className="text-xs text-rose-300">{importError}</p>
        )}
      </SectionCard>

      <SectionCard
        title="Factory Reset"
        description="Restore every step, photo path, quiz question, memory, and love letter back to original defaults while keeping your admin passcode."
      >
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/80 px-4 py-2.5 text-xs font-semibold text-rose-200 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset All Content to Defaults</span>
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-rose-500/50 bg-rose-950/70 p-3">
            <KeyRound className="h-4 w-4 text-rose-400 shrink-0" />
            <span className="text-xs text-rose-100">
              Are you sure? All custom edits will be overwritten with defaults.
            </span>
            <button
              type="button"
              onClick={() => {
                setConfirmReset(false);
                onResetDefaults();
              }}
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer"
            >
              Yes, Reset Everything
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-lg border border-rose-300/25 px-3 py-1.5 text-xs text-rose-200 hover:bg-white/10 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}
      </SectionCard>
    </div>
  );
}
