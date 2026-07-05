import { defineConfig } from 'tsup';

// Three outputs:
//  - index  : the framework-agnostic core + helpers (ESM + CJS + types)
//  - react  : the <VisitorGlobe /> wrapper (React kept external / peer)
//  - visitor-globe : the <visitor-globe> custom element, also as a minified
//    IIFE you can drop in a <script> tag or serve from a CDN.
export default defineConfig([
  {
    entry: { index: 'src/index.ts', react: 'src/react/VisitorGlobe.tsx' },
    format: ['esm', 'cjs'],
    dts: true,
    clean: true,
    treeshake: true,
    minify: true,
    external: ['react'],
  },
  {
    entry: { 'visitor-globe': 'src/web-component/visitor-globe.ts' },
    format: ['esm', 'iife'],
    globalName: 'VisitorGlobe',
    platform: 'browser',
    dts: true,
    minify: true,
  },
]);
