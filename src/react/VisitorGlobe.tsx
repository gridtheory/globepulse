/*
 * React wrapper for the visitor globe. Thin: it mounts the framework-agnostic
 * core into a <canvas> and forwards prop updates. React is a peer dependency.
 */

import { useRef, useEffect, type CSSProperties } from 'react';
import { createVisitorGlobe } from '../core/globe';
import type { GlobeOptions, GlobeVisitor, GlobeTheme, GlobeHandle } from '../core/types';

export interface VisitorGlobeProps extends Omit<GlobeOptions, 'visitors' | 'theme'> {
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

export function VisitorGlobe({
  visitors = [],
  theme,
  height = 600,
  credit = true,
  className,
  style,
  autoRotate,
  autoRotateSpeed,
  interactive,
  reducedMotion,
}: VisitorGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handleRef = useRef<GlobeHandle | null>(null);

  // Mount once. Interaction/rotation options are read at create time.
  useEffect(() => {
    if (!canvasRef.current) return;
    const handle = createVisitorGlobe(canvasRef.current, {
      visitors,
      theme,
      autoRotate,
      autoRotateSpeed,
      interactive,
      reducedMotion,
    });
    handleRef.current = handle;
    return () => {
      handle.destroy();
      handleRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    handleRef.current?.setVisitors(visitors);
  }, [visitors]);

  useEffect(() => {
    if (theme) handleRef.current?.setTheme(theme);
  }, [theme]);

  const h = typeof height === 'number' ? `${height}px` : height;
  return (
    <div style={{ position: 'relative', width: '100%', height: h }}>
      <canvas
        ref={canvasRef}
        className={className}
        style={{ display: 'block', width: '100%', height: '100%', cursor: 'grab', ...style }}
      />
      {credit && (
        <a
          href="https://www.gridtheory.com"
          target="_blank"
          rel="noreferrer"
          style={{
            position: 'absolute',
            right: 10,
            bottom: 8,
            fontSize: 11,
            lineHeight: 1,
            color: 'rgba(255,255,255,0.4)',
            textDecoration: 'none',
            fontFamily: 'system-ui, sans-serif',
          }}
        >
          by Grid Theory ↗
        </a>
      )}
    </div>
  );
}

export default VisitorGlobe;
