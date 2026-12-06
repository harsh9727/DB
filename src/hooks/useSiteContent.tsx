'use client';

import React, { createContext, useContext } from 'react';
import {
  DEFAULT_SITE_CONTENT,
  type SiteContentConfig,
} from '@/lib/cms/siteContentSchema';

const SiteContentContext = createContext<SiteContentConfig>(DEFAULT_SITE_CONTENT);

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
 * Accesses live CMS-managed site content (falls back cleanly to DEFAULT_SITE_CONTENT).
 */
export function useSiteContent(): SiteContentConfig {
  return useContext(SiteContentContext);
}
