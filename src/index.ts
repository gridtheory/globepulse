/*
 * globepulse — a live "visitors worldwide" globe for any web stack.
 * Framework-agnostic core + helpers. No dependencies.
 */

export { createVisitorGlobe } from './core/globe';
export { COUNTRY_CENTROIDS } from './core/centroids';
export type { GlobeVisitor, GlobeTheme, GlobeOptions, GlobeHandle, RGB } from './core/types';

import { COUNTRY_CENTROIDS } from './core/centroids';
import type { GlobeVisitor, RGB } from './core/types';

/**
 * Turn country-level rows into globe points via centroid lookup. The most
 * common backend shape is one row per country with a `recent` flag.
 *
 * @example countriesToVisitors([{ country: 'US', recent: true }, { country: 'DE' }])
 */
export function countriesToVisitors(
  rows: Array<{ country: string; recent?: boolean }>,
): GlobeVisitor[] {
  const out: GlobeVisitor[] = [];
  for (const r of rows) {
    const c = COUNTRY_CENTROIDS[String(r.country || '').toUpperCase()];
    if (!c) continue;
    out.push({ lat: c.lat, lng: c.lng, recent: !!r.recent });
  }
  return out;
}

/**
 * Deterministic demo data so the globe lights up with zero backend. Spreads
 * points across a handful of countries with a little jitter. Swap for your
 * real visitor feed in production.
 */
export function demoVisitors(count = 60): GlobeVisitor[] {
  const codes = ['US', 'GB', 'DE', 'IN', 'BR', 'JP', 'AU', 'CA', 'FR', 'NG', 'ZA', 'SG', 'AE', 'MX', 'KR', 'NL', 'SE', 'ES'];
  const out: GlobeVisitor[] = [];
  for (let i = 0; i < count; i++) {
    const c = COUNTRY_CENTROIDS[codes[i % codes.length]];
    if (!c) continue;
    out.push({
      lat: c.lat + Math.sin(i * 12.9898) * 6,
      lng: c.lng + Math.cos(i * 78.233) * 6,
      recent: i % 4 === 0,
    });
  }
  return out;
}

/** Parse a #rrggbb (or #rgb) hex string into an RGB tuple for theming. */
export function hexToRgb(hex: string): RGB {
  let h = hex.replace('#', '').trim();
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
