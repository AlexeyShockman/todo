import * as React from 'react';

const defaults = {
  background: '#030609', ocean: '#126284', shallow: '#32dbc9',
  foam: '#efffff', sand: '#edac69',
};

export interface AsciiWavesProps {
  /** CSS dimensions. Numbers are pixels. Percentage heights need a sized parent. */
  width: number | string;
  height: number | string;
  colors?: Partial<typeof defaults>;
  /** Playback multiplier, 0 to 4. */
  speed?: number;
  /** Swell amplitude, 0 to 2. */
  intensity?: number;
  /** Nominal glyph size in pixels, 5 to 48. */
  fontSize?: number;
  /** Shore position at the middle of the canvas, 0 to 1. */
  shore?: number;
  /** Positive values put the water in the upper left. */
  slope?: number;
  /** Ordered from faint to dense. Use single-width characters. */
  symbols?: string;
  fps?: number;
  paused?: boolean;
  respectReducedMotion?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));

export function AsciiWaves({
  width, height, colors, speed = 1, intensity = 1, fontSize = 10,
  shore = 0.5, slope = 0.8, symbols = '.,:~+=ox%#@', fps = 30,
  paused = false, respectReducedMotion = true, className, style,
}: AsciiWavesProps) {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const time = React.useRef(0);
  const { background, ocean, shallow, foam, sand } = { ...defaults, ...colors };

  React.useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const atlas = document.createElement('canvas');
    const ink = atlas.getContext('2d')!;
    const glyphs = Array.from(symbols || '.').slice(0, 64);
    const palette = [ocean, shallow, foam, sand];
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const amplitude = clamp(intensity, 0, 2);
    const interval = 1000 / clamp(fps, 1, 60);
    let cw = 0, ch = 0, cols = 0, rows = 0;
    let noise = new Float32Array(0);
    let handle = 0, last = 0, visible = true;

    function draw() {
      if (!ctx || !canvas || !rows) return;
      const t = time.current;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const { sin, exp, abs } = Math;
      for (let j = 0; j < rows; j++) {
        const y = (j + 0.5) * ch / canvas.height;
        // Wave fronts travel along a diagonal beach at different scales.
        const edge = clamp(shore) + slope * (0.5 - y) + amplitude * (
          0.079 * sin(t * 1.15 + y * 4) + 0.047 * sin(y * 13 - t * 0.83)
          + 0.024 * sin(31 * y + t * 1.4) + 0.011 * sin(72 * y - 2 * t)
          + 0.005 * sin(157 * y + t * 3)
        );
        for (let i = 0; i < cols; i++) {
          const n = noise[j * cols + i];
          const x = (i + 0.5) * cw / canvas.width;
          const d = edge - x + 0.012 * (n - 0.5);
          let color: number, light: number;
          if (d < 0) {
            color = 3;
            light = (0.1 + 0.45 * n ** 7) * (1 - 0.72 * exp(d * 12));
          } else {
            const ripple = sin(57 * (x + y * slope) - t * 2.6 + 2 * sin(18 * y + t));
            const lace = sin(93 * x + 43 * y - t * 3) * sin(87 * y + 22 * x + t);
            const crest = abs(d - 0.027 - 0.014 * lace);
            const froth = exp(-crest * 35) + 0.48 * exp(-abs(d - 0.127 + 0.027 * ripple) * 55);
            if (froth + n * 0.46 > 0.76) {
              color = 2;
              light = 0.34 + froth * 0.61 + n * 0.2;
            } else {
              color = d < 0.17 + ripple * 0.025 ? 1 : 0;
              light = (0.23 + n * 0.37 + 0.17 * ripple + 0.16 * lace + froth * 0.43)
                * exp(-d * 4.8);
            }
          }
          if (light < 0.075) continue;
          const k = Math.floor(clamp(light) * (glyphs.length - 1));
          ctx.globalAlpha = clamp(light * 1.25);
          ctx.drawImage(atlas, k * cw, color * ch, cw, ch, i * cw, j * ch, cw, ch);
        }
      }
      ctx.globalAlpha = 1;
    }

    function tick(now: number) {
      if (!last) last = now;
      const elapsed = now - last;
      if (elapsed >= interval - 0.5) {
        time.current += Math.min(elapsed, 1000) * clamp(speed, 0, 4) / 1000;
        last = now;
        draw();
      }
      handle = requestAnimationFrame(tick);
    }

    function sync() {
      cancelAnimationFrame(handle);
      last = 0;
      if (rows && visible && !document.hidden && !paused && speed > 0 &&
          !(respectReducedMotion && motion.matches)) {
        handle = requestAnimationFrame(tick);
      }
    }

    function resize() {
      if (!canvas) return;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) { rows = 0; sync(); return; }
      const ratio = Math.min(window.devicePixelRatio || 1, 2, 8192 / Math.max(w, h));
      canvas.width = Math.max(1, Math.round(w * ratio));
      canvas.height = Math.max(1, Math.round(h * ratio));
      // Limit the grid on large screens and cache glyphs instead of shaping text per frame.
      ch = Math.max(1, Math.ceil(ratio * Math.max(clamp(fontSize, 5, 48), Math.sqrt(w * h / 20000))));
      cw = Math.ceil(ch * 0.65);
      cols = Math.ceil(canvas.width / cw);
      rows = Math.ceil(canvas.height / ch);
      atlas.width = cw * glyphs.length;
      atlas.height = ch * palette.length;
      ink.font = ch + 'px monospace';
      ink.textBaseline = 'middle';
      ink.textAlign = 'center';
      palette.forEach((value, row) => {
        ink.fillStyle = value;
        glyphs.forEach((char, col) => ink.fillText(char, (col + 0.5) * cw, (row + 0.5) * ch, cw));
      });
      let seed = 193;
      noise = new Float32Array(cols * rows);
      for (let k = 0; k < noise.length; k++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        noise[k] = seed / 4294967296;
      }
      draw();
      sync();
    }

    const size = new ResizeObserver(resize);
    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    size.observe(canvas);
    viewport.observe(canvas);
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('resize', resize);
    resize();
    return () => {
      cancelAnimationFrame(handle);
      size.disconnect();
      viewport.disconnect();
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('resize', resize);
    };
  }, [speed, intensity, fontSize, shore, slope, symbols, fps, paused,
    respectReducedMotion, background, ocean, shallow, foam, sand]);

  return <canvas ref={ref} aria-hidden="true" className={className}
    style={{ display: 'block', ...style, width, height }} />;
}

export default AsciiWaves;
