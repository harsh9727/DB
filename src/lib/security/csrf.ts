import type { NextRequest } from 'next/server';

/**
 * Validates same-origin CSRF protections on state-changing requests (`POST`, `PUT`, `DELETE`).
 * Checks `Sec-Fetch-Site` when present and ensures `Origin` / `Referer` host matches `Host`.
 */
export function verifySameOriginRequest(request: NextRequest): boolean {
  const fetchSite = request.headers.get('sec-fetch-site')?.toLowerCase();
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'same-site' && fetchSite !== 'none') {
    return false;
  }

  const requestHost =
    request.headers.get('x-forwarded-host')?.split(',')[0]?.trim().toLowerCase() ||
    request.headers.get('host')?.trim().toLowerCase();

  if (!requestHost) {
    // Non-browser local/test requests without Host header
    return true;
  }

  const origin = request.headers.get('origin');
  if (origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      return originHost === requestHost;
    } catch {
      return false;
    }
  }

  const referer = request.headers.get('referer');
  if (referer) {
    try {
      const refererHost = new URL(referer).host.toLowerCase();
      return refererHost === requestHost;
    } catch {
      return false;
    }
  }

  return true;
}
