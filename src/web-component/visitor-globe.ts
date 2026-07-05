/*
 * <visitor-globe> custom element — drop the globe into ANY page with a tag.
 * Works in plain HTML, or alongside Vue, Svelte, Angular, Astro, etc.
 *
 *   <visitor-globe height="600" recent-color="#54CE8D"></visitor-globe>
 *   <script type="module" src="visitor-globe.js"></script>
 *
 * Feed it data either as a JSON attribute or via the `visitors` property:
 *   document.querySelector('visitor-globe').visitors = [{lat,lng,recent}]
 */

import { createVisitorGlobe } from '../core/globe';
import { hexToRgb } from '../index';
import type { GlobeHandle, GlobeTheme, GlobeVisitor } from '../core/types';

class VisitorGlobeElement extends HTMLElement {
  private handle: GlobeHandle | null = null;
  private canvasEl: HTMLCanvasElement;
  private creditEl: HTMLAnchorElement;
  private pending: GlobeVisitor[] | null = null;

  static get observedAttributes() {
    return ['visitors', 'recent-color', 'visitor-color', 'height', 'credit'];
  }

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent =
      ':host{display:block;position:relative;width:100%;height:600px}' +
      'canvas{display:block;width:100%;height:100%;cursor:grab}' +
      'a.credit{position:absolute;right:10px;bottom:8px;font:11px/1 system-ui,sans-serif;' +
      'color:rgba(255,255,255,0.4);text-decoration:none}';
    this.canvasEl = document.createElement('canvas');
    this.creditEl = document.createElement('a');
    this.creditEl.className = 'credit';
    this.creditEl.href = 'https://www.gridtheory.com';
    this.creditEl.target = '_blank';
    this.creditEl.rel = 'noreferrer';
    this.creditEl.textContent = 'by Grid Theory ↗';
    root.append(style, this.canvasEl, this.creditEl);
  }

  connectedCallback() {
    const h = this.getAttribute('height');
    if (h) this.style.height = /^\d+$/.test(h) ? `${h}px` : h;
    this.creditEl.style.display = this.getAttribute('credit') === 'false' ? 'none' : '';
    this.handle = createVisitorGlobe(this.canvasEl, {
      visitors: this.pending ?? this._parseVisitors(),
      theme: this._theme(),
    });
    this.pending = null;
  }

  disconnectedCallback() {
    this.handle?.destroy();
    this.handle = null;
  }

  attributeChangedCallback() {
    if (!this.handle) return;
    this.handle.setVisitors(this._parseVisitors());
    const theme = this._theme();
    if (theme) this.handle.setTheme(theme);
  }

  /** Imperative data feed: el.visitors = [...] */
  set visitors(v: GlobeVisitor[]) {
    if (this.handle) this.handle.setVisitors(v);
    else this.pending = v;
  }

  private _theme(): GlobeTheme | undefined {
    const recent = this.getAttribute('recent-color');
    const older = this.getAttribute('visitor-color');
    const theme: GlobeTheme = {};
    if (recent) {
      theme.visitorRecent = hexToRgb(recent);
      theme.glow = hexToRgb(recent);
    }
    if (older) theme.visitor = hexToRgb(older);
    return Object.keys(theme).length ? theme : undefined;
  }

  private _parseVisitors(): GlobeVisitor[] {
    const attr = this.getAttribute('visitors');
    if (!attr) return [];
    try {
      const parsed = JSON.parse(attr);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
}

if (typeof customElements !== 'undefined' && !customElements.get('visitor-globe')) {
  customElements.define('visitor-globe', VisitorGlobeElement);
}

export { VisitorGlobeElement };
