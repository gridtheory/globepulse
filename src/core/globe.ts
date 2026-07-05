/*
 * Visitor globe engine — framework-agnostic, zero dependencies.
 *
 * Renders an animated point-cloud globe into any <canvas> and plots live
 * "visitor" dots from [{ lat, lng, recent }]. Pure Canvas 2D: no three.js,
 * no WebGL library, no React. Works anywhere a canvas does.
 *
 * Public entry point: createVisitorGlobe(canvas, options) -> GlobeHandle.
 */

import { Noise } from './noise';
import { decodeParticles, type GlobeParticles } from './particles';
import type { GlobeOptions, GlobeTheme, GlobeVisitor, GlobeHandle, RGB } from './types';

/* ─── Default theme (the out-of-the-box look) ────────────────────────────── */

const DEFAULT_THEME: Required<GlobeTheme> = {
  land: [242, 250, 255],     // bright land highlight (cool white)
  landDim: [128, 158, 255],  // base land tint
  visitor: [70, 170, 120],   // older visitor dots
  visitorRecent: [84, 206, 141], // recent dots — #54CE8D
  glow: [84, 206, 141],      // glow ring on recent dots
  atmosphere: [10, 18, 40],  // faint rim halo
};

function resolveTheme(theme?: GlobeTheme): Required<GlobeTheme> {
  return { ...DEFAULT_THEME, ...(theme || {}) };
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/* ─── Engine ─────────────────────────────────────────────────────────────── */

class GlobeEngine implements GlobeHandle {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private particles: GlobeParticles;
  private theme: Required<GlobeTheme>;
  private reducedMotion: boolean;
  private autoRotate: boolean;
  private autoSpeed: number;
  private interactive: boolean;

  private rotY = 0.4;
  private rotX = 0.12;
  private velX = 0;
  private velY = 0;
  private damping = 0.9;
  private isDragging = false;
  private prevMouse = { x: 0, y: 0 };
  private time = 0;
  private rafId = 0;

  private W = 0;
  private H = 0;
  private R = 0;
  private cx = 0;
  private cy = 0;
  private dpr = 1;

  private visitorCoords: Array<{ x: number; y: number; z: number; recent: boolean }> = [];

  private ro: ResizeObserver | null = null;
  private onMouseMove: (e: MouseEvent) => void;
  private onMouseUp: () => void;
  private onResize: () => void;

  constructor(canvas: HTMLCanvasElement, options: GlobeOptions = {}) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('visitor-globe: 2D canvas context unavailable');
    this.canvas = canvas;
    this.ctx = ctx;
    this.particles = decodeParticles();
    this.theme = resolveTheme(options.theme);
    this.autoRotate = options.autoRotate !== false;
    this.autoSpeed = options.autoRotateSpeed ?? 0.0006;
    this.interactive = options.interactive !== false;
    this.reducedMotion =
      options.reducedMotion === undefined || options.reducedMotion === 'auto'
        ? prefersReducedMotion()
        : !!options.reducedMotion;

    this.onMouseMove = this._handleMouseMove.bind(this);
    this.onMouseUp = this._handleMouseUp.bind(this);
    this.onResize = this._resize.bind(this);

    this._resize();
    this._setupInteraction();
    if (options.visitors) this.setVisitors(options.visitors);
    this._loop();
  }

  /* public API */

  setVisitors(coords: GlobeVisitor[]) {
    this.visitorCoords = (coords || []).map(({ lat, lng, recent }) => {
      const phi = (90 - lat) * (Math.PI / 180);
      const theta = (lng + 180) * (Math.PI / 180);
      // Convention must match the baked continent geometry:
      // x = -sin(phi)cos(theta), y = cos(phi), z = -sin(phi)sin(theta).
      // The leading minus signs are load-bearing; without them every dot
      // mirrors east-west and lands in the ocean.
      return {
        x: -Math.sin(phi) * Math.cos(theta),
        y: Math.cos(phi),
        z: -Math.sin(phi) * Math.sin(theta),
        recent: !!recent,
      };
    });
  }

  setTheme(theme: GlobeTheme) {
    this.theme = resolveTheme({ ...this.theme, ...theme });
  }

  destroy() {
    cancelAnimationFrame(this.rafId);
    if (this.ro) this.ro.disconnect();
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('mouseup', this.onMouseUp);
    window.removeEventListener('resize', this.onResize);
  }

  /* internals */

  private _resize() {
    // Size to the canvas's CSS box (the host controls width/height via CSS).
    const w = this.canvas.clientWidth || this.canvas.width || 300;
    const h = this.canvas.clientHeight || this.canvas.height || 300;
    this.W = w;
    this.H = h;
    this.dpr = (typeof window !== 'undefined' && window.devicePixelRatio) || 1;
    this.canvas.width = Math.round(this.W * this.dpr);
    this.canvas.height = Math.round(this.H * this.dpr);
    const ctx = this.canvas.getContext('2d');
    if (ctx) {
      this.ctx = ctx;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    this.R = Math.min(this.W, this.H) * 0.38;
    this.cx = this.W / 2;
    this.cy = this.H / 2;
  }

  private _handleMouseMove(e: MouseEvent) {
    if (!this.isDragging) return;
    const dx = e.clientX - this.prevMouse.x;
    const dy = e.clientY - this.prevMouse.y;
    this.velX = dx * 0.007;
    this.velY = dy * 0.005;
    this.rotY += this.velX;
    this.rotX += this.velY;
    this.prevMouse = { x: e.clientX, y: e.clientY };
  }

  private _handleMouseUp() {
    this.isDragging = false;
  }

  private _setupInteraction() {
    // Resize: observe the canvas box when available, fall back to window.
    if (typeof ResizeObserver !== 'undefined') {
      this.ro = new ResizeObserver(() => this._resize());
      this.ro.observe(this.canvas);
    } else if (typeof window !== 'undefined') {
      window.addEventListener('resize', this.onResize);
    }

    if (!this.interactive) return;
    const el = this.canvas;

    el.addEventListener('mousedown', (e) => {
      this.isDragging = true;
      this.prevMouse = { x: e.clientX, y: e.clientY };
      this.velX = 0;
      this.velY = 0;
    });
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('mouseup', this.onMouseUp);

    el.addEventListener(
      'touchstart',
      (e) => {
        this.isDragging = true;
        this.prevMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        this.velX = 0;
        this.velY = 0;
      },
      { passive: true },
    );
    el.addEventListener(
      'touchmove',
      (e) => {
        if (!this.isDragging) return;
        const dx = e.touches[0].clientX - this.prevMouse.x;
        const dy = e.touches[0].clientY - this.prevMouse.y;
        this.velX = dx * 0.007;
        this.velY = dy * 0.005;
        this.rotY += this.velX;
        this.rotX += this.velY;
        this.prevMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      },
      { passive: true },
    );
    el.addEventListener('touchend', () => {
      this.isDragging = false;
    });
  }

  private _project(x: number, y: number, z: number) {
    const cy = Math.cos(this.rotY), sy = Math.sin(this.rotY);
    const rx = x * cy + z * sy;
    const rz = -x * sy + z * cy;
    const cx = Math.cos(this.rotX), sx = Math.sin(this.rotX);
    const ry = y * cx - rz * sx;
    const rz2 = y * sx + rz * cx;
    const fov = 2.6;
    const scale = fov / (fov + rz2 * 0.3);
    const px = this.cx + rx * this.R * scale;
    const py = this.cy - ry * this.R * scale;
    return { px, py, depth: rz2, scale };
  }

  private _loop() {
    const tick = (ts: number) => {
      this.rafId = requestAnimationFrame(tick);
      this.time = ts * 0.001;

      if (!this.isDragging) {
        if (this.autoRotate && !this.reducedMotion) this.rotY += this.autoSpeed;
        this.velX *= this.damping;
        this.velY *= this.damping;
        if (Math.abs(this.velX) > 0.0001) this.rotY += this.velX;
        if (Math.abs(this.velY) > 0.0001) this.rotX += this.velY;
      }
      this.rotX = Math.max(-0.65, Math.min(0.65, this.rotX));

      this._draw();
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private _draw() {
    const { ctx, W, H, R, time, theme } = this;
    const { positions, randoms, brightness, count } = this.particles;
    const skipNoise = this.reducedMotion;

    ctx.clearRect(0, 0, W, H);

    const pts: Array<{
      px: number; py: number; depth: number; bri: number;
      fresnel: number; flicker: number; scale: number;
    }> = [];
    const t = time * 0.18;

    for (let i = 0; i < count; i++) {
      const ox = positions[i * 3];
      const oy = positions[i * 3 + 1];
      const oz = positions[i * 3 + 2];
      const bri = brightness[i];
      const rx = randoms[i * 3];
      const ry = randoms[i * 3 + 1];

      let nx = ox, ny = oy, nz = oz;

      if (!skipNoise) {
        const lat = Math.asin(Math.max(-1, Math.min(1, oy)));
        const lng = Math.atan2(oz, ox);
        const n1 = Noise.noise(lng * 1.4 + t * 0.7, lat * 1.4 + t * 0.5);
        const n2 = Noise.noise(lng * 3.2 - t * 0.4, lat * 2.8 + t * 0.3) * 0.4;
        const n3 = Noise.noise(lng * 6.1 + t * 0.2, lat * 5.5 - t * 0.6) * 0.15;
        const noise = (n1 + n2 + n3) * 0.5 + 0.5;
        const disp = bri * 0.025 * noise;
        nx = ox * (1 + disp);
        ny = oy * (1 + disp);
        nz = oz * (1 + disp);
      }

      const { px, py, depth, scale } = this._project(nx, ny, nz);
      if (depth > 0.05) continue;

      const normalDot = -depth;
      const fresnel = Math.pow(Math.max(0, 1 - Math.abs(normalDot)), 2.2);
      const flicker = skipNoise
        ? 0.5
        : Noise.noise(rx * 12.3 + time * 1.4, ry * 9.7 - time * 0.9) * 0.5 + 0.5;

      pts.push({ px, py, depth, bri, fresnel, flicker, scale });
    }

    pts.sort((a, b) => b.depth - a.depth);

    const [ldR, ldG, ldB] = theme.landDim;
    const [lR, lG, lB] = theme.land;

    for (let i = 0; i < pts.length; i++) {
      const { px, py, depth, bri, fresnel, flicker, scale } = pts[i];

      let alpha: number;
      if (depth > -0.05) alpha = (0.05 - depth) / 0.1;
      else alpha = 1;

      let b = bri * 1.15 + fresnel * 0.65 + flicker * 0.12 * bri;
      b = Math.min(1, b);

      // Land color: lerp from the dim tint to the bright highlight by brightness.
      const r = Math.round(ldR + (lR - ldR) * b);
      const g = Math.round(ldG + (lG - ldG) * b);
      const bl = Math.round(ldB + (lB - ldB) * b);

      const finalAlpha = alpha * (b * 0.88 + 0.08);
      const sz = (0.55 + fresnel * 0.7 + flicker * 0.15) * scale * (R / 180);

      ctx.beginPath();
      ctx.arc(px, py, Math.max(0.4, sz), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r},${g},${bl},${finalAlpha.toFixed(3)})`;
      ctx.fill();
    }

    // Visitor dots.
    if (this.visitorCoords.length > 0) {
      const [vr, vg, vb] = theme.visitor;
      const [rr, rg, rb] = theme.visitorRecent;
      const [glr, glg, glb] = theme.glow;

      for (const v of this.visitorCoords) {
        const { px, py, depth, scale } = this._project(v.x * 1.015, v.y * 1.015, v.z * 1.015);
        if (depth > 0.1) continue;

        const pulse = skipNoise ? 0.5 : Math.sin(time * 2.5 + v.x * 8 + v.z * 6) * 0.5 + 0.5;

        const isRecent = v.recent;
        const baseSz = isRecent ? 3.5 : 2;
        const sz = (baseSz + pulse * (isRecent ? 3 : 1.5)) * scale * (R / 200);
        const dotAlpha = isRecent ? 0.8 + pulse * 0.2 : 0.5 + pulse * 0.2;

        const cr = isRecent ? rr : vr;
        const cg = isRecent ? rg : vg;
        const cb = isRecent ? rb : vb;

        ctx.beginPath();
        ctx.arc(px, py, Math.max(1, sz), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${cr},${cg},${cb},${dotAlpha.toFixed(2)})`;
        ctx.fill();

        if (isRecent) {
          ctx.beginPath();
          ctx.arc(px, py, sz * 2.2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${glr},${glg},${glb},${(pulse * 0.12).toFixed(3)})`;
          ctx.fill();
        }
      }
    }

    // Subtle atmosphere glow at the rim.
    const [ar, ag, ab] = theme.atmosphere;
    const grd = ctx.createRadialGradient(this.cx, this.cy, R * 0.88, this.cx, this.cy, R * 1.12);
    grd.addColorStop(0, `rgba(${ar},${ag},${ab},0)`);
    grd.addColorStop(0.5, `rgba(${ar},${ag},${ab},0.04)`);
    grd.addColorStop(1, `rgba(${ar},${ag},${ab},0)`);
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, W, H);
  }
}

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
export function createVisitorGlobe(
  canvas: HTMLCanvasElement,
  options: GlobeOptions = {},
): GlobeHandle {
  return new GlobeEngine(canvas, options);
}

export type { GlobeVisitor, GlobeTheme, GlobeOptions, GlobeHandle, RGB };
