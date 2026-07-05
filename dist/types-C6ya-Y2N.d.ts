/** A single point of light on the globe. `recent` dots pulse and glow brighter. */
interface GlobeVisitor {
    lat: number;
    lng: number;
    recent?: boolean;
}
/** RGB color, each channel 0-255. */
type RGB = [number, number, number];
/**
 * Color is the whole brand surface here. Every value is optional and falls back
 * to the default look (cool-white globe, green visitor dots). To rebrand, the
 * two knobs that matter most are `visitorRecent` and `glow` (the live dots);
 * set `land` + `landDim` to recolor the globe body itself.
 */
interface GlobeTheme {
    /** Bright land-particle color, the highlight (default cool white [242, 250, 255]). */
    land?: RGB;
    /** Dim land-particle color, the base tint (default [128, 158, 255]). */
    landDim?: RGB;
    /** Older visitor dots (default muted green [70, 170, 120]). */
    visitor?: RGB;
    /** Recent visitor dots, the signature color (default #54CE8D = [84, 206, 141]). */
    visitorRecent?: RGB;
    /** Glow ring around recent dots (default [84, 206, 141]). */
    glow?: RGB;
    /** Faint atmosphere halo at the rim (default [10, 18, 40]). */
    atmosphere?: RGB;
}
interface GlobeOptions {
    /** Initial visitor points. Can be updated later via `setVisitors`. */
    visitors?: GlobeVisitor[];
    /** Color overrides. See `GlobeTheme`. */
    theme?: GlobeTheme;
    /** Idle auto-rotation (default true). */
    autoRotate?: boolean;
    /** Radians added per frame while idle (default 0.0006). */
    autoRotateSpeed?: number;
    /** Drag and touch to spin (default true). */
    interactive?: boolean;
    /** Honor prefers-reduced-motion: true | false | 'auto' (default 'auto'). */
    reducedMotion?: boolean | 'auto';
}
/** Returned by `createVisitorGlobe`. Keep it to update or tear down the globe. */
interface GlobeHandle {
    /** Replace the visitor points. */
    setVisitors(visitors: GlobeVisitor[]): void;
    /** Merge new theme colors at runtime. */
    setTheme(theme: GlobeTheme): void;
    /** Stop the render loop and remove all listeners. Call on unmount. */
    destroy(): void;
}

export type { GlobeOptions as G, RGB as R, GlobeHandle as a, GlobeVisitor as b, GlobeTheme as c };
