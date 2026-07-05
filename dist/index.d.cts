import { G as GlobeOptions, a as GlobeHandle, b as GlobeVisitor, R as RGB } from './types-C6ya-Y2N.cjs';
export { c as GlobeTheme } from './types-C6ya-Y2N.cjs';

/**
 * Create a visitor globe inside an existing <canvas>. Size the canvas with CSS
 * (e.g. width: 100%; height: 600px). Returns a handle to update or destroy it.
 *
 * @example
 *   const globe = createVisitorGlobe(canvas, {
 *     visitors: [{ lat: 40.7, lng: -74, recent: true }],
 *   });
 *   // later: globe.setVisitors(next); globe.destroy();
 */
declare function createVisitorGlobe(canvas: HTMLCanvasElement, options?: GlobeOptions): GlobeHandle;

/**
 * ISO 3166-1 alpha-2 country codes -> approximate geographic centroids.
 * Handy for turning country-level visitor counts into globe coordinates.
 */
declare const COUNTRY_CENTROIDS: Record<string, {
    lat: number;
    lng: number;
}>;

/**
 * Turn country-level rows into globe points via centroid lookup. The most
 * common backend shape is one row per country with a `recent` flag.
 *
 * @example countriesToVisitors([{ country: 'US', recent: true }, { country: 'DE' }])
 */
declare function countriesToVisitors(rows: Array<{
    country: string;
    recent?: boolean;
}>): GlobeVisitor[];
/**
 * Deterministic demo data so the globe lights up with zero backend. Spreads
 * points across a handful of countries with a little jitter. Swap for your
 * real visitor feed in production.
 */
declare function demoVisitors(count?: number): GlobeVisitor[];
/** Parse a #rrggbb (or #rgb) hex string into an RGB tuple for theming. */
declare function hexToRgb(hex: string): RGB;

export { COUNTRY_CENTROIDS, GlobeHandle, GlobeOptions, GlobeVisitor, RGB, countriesToVisitors, createVisitorGlobe, demoVisitors, hexToRgb };
