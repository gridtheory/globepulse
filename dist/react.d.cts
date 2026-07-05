import * as react from 'react';
import { CSSProperties } from 'react';
import { G as GlobeOptions, b as GlobeVisitor, c as GlobeTheme } from './types-C6ya-Y2N.cjs';

interface VisitorGlobeProps extends Omit<GlobeOptions, 'visitors' | 'theme'> {
    /** Visitor points. Updating this prop re-plots the dots live. */
    visitors?: GlobeVisitor[];
    /** Color overrides. Updating this prop recolors live. */
    theme?: GlobeTheme;
    /** Canvas height. Number is treated as px (default 600). */
    height?: number | string;
    /** Show the small "by Grid Theory" credit link (default true). */
    credit?: boolean;
    className?: string;
    style?: CSSProperties;
}
declare function VisitorGlobe({ visitors, theme, height, credit, className, style, autoRotate, autoRotateSpeed, interactive, reducedMotion, }: VisitorGlobeProps): react.JSX.Element;

export { VisitorGlobe, type VisitorGlobeProps, VisitorGlobe as default };
