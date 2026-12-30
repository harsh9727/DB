'use client';

import React, { createContext, useContext } from 'react';
import type { SiteContentConfig } from '@/lib/cms/siteContentSchema';

const SiteContentContext = createContext<SiteContentConfig | null>(null);

interface SiteContentProviderProps {
  content: SiteContentConfig;
  children: React.ReactNode;
}

export function SiteContentProvider({
  content,
  children,
}: SiteContentProviderProps) {
  return (
    <SiteContentContext.Provider value={content}>
      {children}
    </SiteContentContext.Provider>
  );
}

/**
 * Accesses live CMS-managed site content provided by BirthdayExperience.
 */
export function useSiteContent(): SiteContentConfig {
  const ctx = useContext(SiteContentContext);
  if (!ctx) {
    throw new Error('useSiteContent must be used inside SiteContentProvider');
  }
  return ctx;
}
