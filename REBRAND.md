# Rebranding the globe

The globe ships with one default look (cool-white globe, green dots). **Every color is a single override.** Nothing else needs to change.

## The theme object

Colors are `[r, g, b]` tuples, each channel `0-255`:

```ts
type GlobeTheme = {
  land?:          [r, g, b]; // bright land highlight   default [242, 250, 255]
  landDim?:       [r, g, b]; // base land tint          default [128, 158, 255]
  visitor?:       [r, g, b]; // older visitor dots      default [70, 170, 120]
  visitorRecent?: [r, g, b]; // recent dots (signature) default [84, 206, 141]  (#54CE8D)
  glow?:          [r, g, b]; // glow ring on recent     default [84, 206, 141]
  atmosphere?:    [r, g, b]; // faint rim halo          default [10, 18, 40]
};
```

The two that define the brand are **`visitorRecent`** and **`glow`** (the live dots). Set the globe body with **`land`** + **`landDim`**.

## One-line recolor

```tsx
// React
<VisitorGlobe theme={{ visitorRecent: [255, 90, 0], glow: [255, 90, 0] }} />
```

```ts
// Core engine
globe.setTheme({ visitorRecent: [124, 92, 255], glow: [124, 92, 255] });
```

```html
<!-- Web Component: hex attributes, converted for you -->
<visitor-globe recent-color="#7C5CFF" visitor-color="#3a2f7a"></visitor-globe>
```

## Using hex colors

```ts
import { hexToRgb } from 'globepulse';

<VisitorGlobe theme={{ visitorRecent: hexToRgb('#FF5A00'), glow: hexToRgb('#FF5A00') }} />
```

## Make it fully white-label

Recolor the globe body too, and it stops looking like the original:

```ts
const myTheme = {
  land:          hexToRgb('#FFFFFF'),
  landDim:       hexToRgb('#6E7BFF'),
  visitorRecent: hexToRgb('#FF5A00'),
  glow:          hexToRgb('#FF5A00'),
  visitor:       hexToRgb('#9A5A3A'),
};
```

## Ask an AI to do it for you

Paste this to any AI assistant:

> I'm using the `globepulse` globe component. My brand color is `#YOURHEX` (and my globe should sit on a dark background). Give me the exact `theme` object to recolor the live visitor dots and glow to my brand, and suggest a tasteful `land` / `landDim` pair that complements it. Return it as a ready-to-paste `theme={{ ... }}` prop with `[r, g, b]` tuples.

The assistant has everything it needs from this file: the theme keys, the defaults, and that values are `[r, g, b]` 0-255. A correct answer looks like:

```tsx
<VisitorGlobe
  theme={{
    visitorRecent: [255, 90, 0],
    glow:          [255, 90, 0],
    land:          [245, 245, 255],
    landDim:       [120, 110, 160],
  }}
/>
```

## Background

The globe draws on a transparent canvas, so it inherits whatever is behind it. It is calibrated for a **dark** background. On a light page, raise `landDim` toward a darker tone so the globe body stays visible.
