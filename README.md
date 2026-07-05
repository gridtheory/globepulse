# globepulse

A live **"visitors worldwide"** globe for any web stack. The animated, draggable point-cloud globe you have probably seen on a landing page, plotting where people are right now, as glowing dots.

- **Zero dependencies.** Pure Canvas 2D. No three.js, no WebGL library, no map tiles.
- **Any stack.** A framework-agnostic core, plus a React component and a `<visitor-globe>` Web Component. Works in React, Vue, Svelte, Astro, Angular, or plain HTML.
- **Tiny + fast.** One animated canvas, ~16k point continents, smooth on phones. Honors `prefers-reduced-motion`.
- **Bring your own data.** It just wants `[{ lat, lng, recent }]`. Wire it to any analytics source, or run it on demo data with no backend at all.

Built and open-sourced by [Grid Theory](https://www.gridtheory.com).

---

## Install

```bash
npm install globepulse
```

Or use it straight from a CDN with no build step (see the Web Component section).

---

## Quick start

### React

```tsx
import { VisitorGlobe } from 'globepulse/react';
import { demoVisitors } from 'globepulse';

export default function Hero() {
  return <VisitorGlobe visitors={demoVisitors()} height={600} />;
}
```

Feed it your real data by passing a `visitors` array. Updating the prop re-plots the dots live:

```tsx
<VisitorGlobe visitors={liveVisitors} />
```

### Plain HTML / any framework (Web Component)

```html
<visitor-globe height="600" recent-color="#54CE8D"></visitor-globe>

<script type="module">
  import 'globepulse/web-component';
  // optional: feed it data
  document.querySelector('visitor-globe').visitors = [
    { lat: 40.7, lng: -74.0, recent: true },
    { lat: 51.5, lng: -0.1 },
  ];
</script>
```

Drop that anywhere. It works next to Vue, Svelte, Angular, Astro, WordPress, or a static `.html` file.

### Framework-agnostic core (the engine directly)

```ts
import { createVisitorGlobe, demoVisitors } from 'globepulse';

const canvas = document.querySelector('canvas');
const globe = createVisitorGlobe(canvas, { visitors: demoVisitors() });

// later
globe.setVisitors(next);   // re-plot dots
globe.setTheme({ visitorRecent: [255, 90, 0] });  // recolor
globe.destroy();           // stop + clean up
```

Size the canvas with CSS, for example `width: 100%; height: 600px`.

---

## The data contract

Everything the globe renders comes from one array:

```ts
type GlobeVisitor = {
  lat: number;      // -90 .. 90
  lng: number;      // -180 .. 180
  recent?: boolean; // recent dots pulse + glow brighter
};
```

That is the entire integration surface. Where the data comes from is up to you.

**Have country-level counts instead of coordinates?** Use the helper:

```ts
import { countriesToVisitors } from 'globepulse';

const visitors = countriesToVisitors([
  { country: 'US', recent: true },
  { country: 'DE' },
  { country: 'IN', recent: true },
]);
```

It maps ISO country codes to centroids using the bundled `COUNTRY_CENTROIDS` table.

---

## Wiring it to your analytics

The globe does not care which analytics tool you use. You write a tiny endpoint that returns the visitor array. There is a complete, framework-neutral recipe in **[examples/backend/globe-endpoint.md](examples/backend/globe-endpoint.md)** covering:

- the shape your endpoint should return,
- turning country counts into points,
- a `recent` flag (active in the last 24h),
- caching so you do not hammer your database.

Pseudocode, no specific database or vendor required:

```
GET /api/visitors  ->  [{ lat, lng, recent }, ...]
```

Then in your app: `fetch('/api/visitors').then(r => r.json())` and pass it as `visitors`.

---

## Options

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `visitors` | `GlobeVisitor[]` | `[]` | The points to plot. |
| `theme` | `GlobeTheme` | brand default | Colors. See [REBRAND.md](REBRAND.md). |
| `autoRotate` | `boolean` | `true` | Idle spin. |
| `autoRotateSpeed` | `number` | `0.0006` | Radians per frame. |
| `interactive` | `boolean` | `true` | Drag / touch to spin. |
| `reducedMotion` | `boolean \| 'auto'` | `'auto'` | Respect `prefers-reduced-motion`. |

The React component also takes `height`, `className`, and `style`. The Web Component takes `height`, `recent-color`, and `visitor-color` attributes.

---

## Theming and rebranding

Out of the box it ships with Grid Theory's look: a cool-white globe with green visitor dots. **Every color is a one-line override.** Full guide, including a copy-paste prompt for an AI assistant to recolor it to your brand, is in **[REBRAND.md](REBRAND.md)**.

```ts
// make it your brand in one line
<VisitorGlobe theme={{ visitorRecent: [255, 90, 0], glow: [255, 90, 0] }} />
```

---

## Examples

- [examples/vanilla.html](examples/vanilla.html) — a complete static page, no build step
- [examples/react/App.tsx](examples/react/App.tsx) — React with a live data fetch
- [examples/vue/App.vue](examples/vue/App.vue) — Vue via the Web Component
- [examples/backend/globe-endpoint.md](examples/backend/globe-endpoint.md) — the backend recipe

---

## Building from source

```bash
npm install
npm run build     # outputs dist/ (ESM + CJS + types + IIFE for <script>)
npm run typecheck
```

---

## License

MIT. Use it anywhere, including commercially. A keep-the-credit star or a "globe by Grid Theory" link is appreciated but not required.

Made by [Grid Theory](https://www.gridtheory.com) — we build custom AI systems and software. If this is useful, come say hi.
