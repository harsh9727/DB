'use client';

import { useEffect } from 'react';

const GOOGLE_FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500;1,600;1,700&display=swap';

/**
 * Loads decorative Google Fonts asynchronously after hydration so external font CSS
 * never blocks First Contentful Paint (FCP) or triggers hydration mismatches.
 */
export function GoogleFontsLoader() {
  useEffect(() => {
    const id = 'romantic-google-fonts';
    if (document.getElementById(id)) return;

    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href = GOOGLE_FONTS_URL;
    document.head.appendChild(link);
  }, []);

  return null;
}
