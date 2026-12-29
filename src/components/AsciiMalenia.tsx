import { useEffect, useRef } from 'react';
import {
    paintWarrior,
    paintEnvironment,
    paintCloth,
    paintHair,
    paintLongHair,
    paintAtmosphere,
} from './malenia/illustration';

import { maleniaColors, maleniaSymbols } from './malenia/defaults';

type Props = {
    colors?: Partial<typeof maleniaColors>;
    speed?: number;
    intensity?: number;
    fontSize?: number;
    symbols?: string;
    fps?: number;
    paused?: boolean;
    variant?: 1 | 2;
};

type RGB = [number, number, number];
const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));
function rgb(hex: string): RGB {
    return [
        parseInt(hex.slice(1, 3), 16),
        parseInt(hex.slice(3, 5), 16),
        parseInt(hex.slice(5, 7), 16),
    ];
}
function mix(a: RGB, b: RGB, t: number): RGB {
    return a.map((v, i) => Math.round(v + (b[i] - v) * t)) as RGB;
}
const css = (c: RGB) => `rgb(${c.join(',')})`;
const STEPS = 12;
const MATERIALS = 4;
const brightness = [0.7, 0.59, 0.75, 0.7].map((exponent) =>
    Float32Array.from({ length: 256 }, (_, value) => (value / 255) ** exponent),
);

// Draw an independent vector scene into one pixel per glyph; convert its material
// and luminosity to a cached ASCII atlas. No external video, images or fonts.
export default function AsciiMalenia({
    colors,
    speed = 1,
    intensity = 1,
    fontSize = 3,
    symbols = maleniaSymbols,
    fps = 30,
    paused = false,
    variant = 1,
}: Props) {
    const ref = useRef<HTMLCanvasElement>(null);
    const time = useRef(0);
    const { background, ocean, shallow, foam, sand } = {
        ...maleniaColors,
        ...colors,
    };
    useEffect(() => {
        const canvas = ref.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;
        const sample = document.createElement('canvas'),
            staticLayer = document.createElement('canvas'),
            atlas = document.createElement('canvas');
        const field = sample.getContext('2d', { willReadFrequently: true });
        const fixed = staticLayer.getContext('2d');
        const ink = atlas.getContext('2d');
        if (!field || !fixed || !ink) return;
        const glyphs = Array.from(symbols || maleniaSymbols)
            .filter((s) => s.trim())
            .slice(0, 40);
        if (!glyphs.length) glyphs.push('.');
        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const dark = rgb(ocean),
            mid = rgb(shallow),
            light = rgb(foam),
            hot = rgb(sand),
            bg = rgb(background);
        const wind = clamp(intensity, 0, 2),
            interval = 1000 / clamp(fps, 1, 60);
        let cols = 0,
            rows = 0,
            cw = 0,
            ch = 0,
            raf = 0,
            last = 0,
            visible = true;
        let noise = new Float32Array(0);
        let output: ImageData | null = null;
        let outputPixels = new Uint32Array(0),
            tiles = new Uint32Array(0);
        const bgPixel = new Uint32Array(
            Uint8Array.from([...bg, 255]).buffer,
        )[0];
        function actorTransform(c: CanvasRenderingContext2D) {
            c.translate(10, 30);
            c.scale(0.92, 0.92);
        }
        function palette(material: number, v: number) {
            if (material === 0)
                return v < 0.4
                    ? mix(dark, mid, v / 0.4)
                    : mix(mid, light, (v - 0.4) / 0.6);
            if (material === 1) return mix(bg, hot, Math.pow(v, 0.42));
            if (material === 2)
                return mix(bg, [107, 118, 63], Math.pow(v, 0.42));
            return mix(bg, [242, 184, 78], Math.pow(v, 0.65));
        }
        function draw() {
            if (!ctx || !canvas || !field || !cols || !rows || !output) return;
            const t = time.current;
            field.setTransform(1, 0, 0, 1, 0, 0);
            field.fillStyle = '#000';
            field.fillRect(0, 0, cols, rows);
            field.save();
            field.scale(cols / 440, rows / 440);
            paintEnvironment(field, t, wind);
            field.save();
            actorTransform(field);
            paintCloth(field, t, wind);
            if (variant === 2) paintLongHair(field, t, wind);
            else paintHair(field, t, wind);
            field.restore();
            field.restore();
            field.drawImage(staticLayer, 0, 0);
            field.save();
            field.scale(cols / 440, rows / 440);
            actorTransform(field);
            paintAtmosphere(field, t, wind, variant === 2);
            field.restore();
            const pixels = field.getImageData(0, 0, cols, rows).data;
            outputPixels.fill(bgPixel);
            // Fixed grain makes the surface look like metal and fabric, with a small shimmer
            // on reflective glyphs. The quantization is stable even while the cape moves.
            for (let j = 0; j < rows; j++)
                for (let i = 0; i < cols; i++) {
                    const k = j * cols + i,
                        o = k * 4,
                        r = pixels[o],
                        g = pixels[o + 1],
                        b = pixels[o + 2];
                    const max = Math.max(r, g, b);
                    if (max < 9) continue;
                    const material =
                        r > g * 1.35 && g > b * 1.3 && g > r * 0.38
                            ? 3
                            : r > g * 1.3 && r > b * 1.3
                              ? 1
                              : g > r * 1.12 && g > b * 1.18
                                ? 2
                                : 0;
                    const n = noise[k],
                        flicker =
                            0.9 +
                            0.1 *
                                Math.sin(
                                    t * 2.7 + n * 27 + i * 0.34 + j * 0.12,
                                );
                    const base = clamp(max / 255);
                    let luminance = clamp(
                        brightness[material][max] * (0.68 + n * 0.48) * flicker,
                    );
                    if (material === 0 && base > 0.35)
                        luminance = clamp(luminance + 0.09 * n);
                    if (luminance < 0.065) continue;
                    const shade = Math.round(luminance * (STEPS - 1));
                    const index = Math.min(
                        glyphs.length - 1,
                        Math.floor(
                            clamp(luminance * 0.87 + n * 0.25) * glyphs.length,
                        ),
                    );
                    // Copy a pre-composited glyph tile straight into the frame buffer.
                    // This replaces thousands of individual Canvas drawImage calls per frame.
                    const tileRow = material * STEPS + shade;
                    const tileX = index * cw,
                        tileY = tileRow * ch;
                    const dx = i * cw,
                        dy = j * ch;
                    const w = Math.min(cw, canvas.width - dx),
                        h = Math.min(ch, canvas.height - dy);
                    for (let y = 0; y < h; y++) {
                        const src = (tileY + y) * atlas.width + tileX;
                        const dest = (dy + y) * canvas.width + dx;
                        for (let x = 0; x < w; x++)
                            outputPixels[dest + x] = tiles[src + x];
                    }
                }
            ctx.putImageData(output, 0, 0);
        }
        function tick(now: number) {
            if (!last) last = now;
            const delta = now - last;
            if (delta >= interval - 0.5) {
                time.current +=
                    (Math.min(delta, 250) * clamp(speed, 0, 4)) / 1000;
                last = now;
                draw();
            }
            raf = requestAnimationFrame(tick);
        }
        function sync() {
            cancelAnimationFrame(raf);
            last = 0;
            if (
                rows &&
                visible &&
                !document.hidden &&
                !paused &&
                speed > 0 &&
                !motion.matches
            )
                raf = requestAnimationFrame(tick);
        }
        function resize() {
            if (!canvas || !field || !fixed || !ink) return;
            const w = canvas.clientWidth,
                h = canvas.clientHeight;
            if (!w || !h) {
                rows = 0;
                sync();
                return;
            }
            const ratio = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.max(1, Math.round(w * ratio));
            canvas.height = Math.max(1, Math.round(h * ratio));
            // Hard cap on grid size prevents fine ASCII from overwhelming a large display.
            ch = Math.ceil(
                Math.max(clamp(fontSize, 2, 14), Math.sqrt((w * h) / 47000)) *
                    ratio,
            );
            cw = Math.max(1, Math.ceil(ch * 0.61));
            cols = Math.ceil(canvas.width / cw);
            rows = Math.ceil(canvas.height / ch);
            sample.width = staticLayer.width = cols;
            sample.height = staticLayer.height = rows;
            fixed.setTransform(cols / 440, 0, 0, rows / 440, 0, 0);
            fixed.clearRect(0, 0, 440, 440);
            actorTransform(fixed);
            paintWarrior(fixed, variant === 2);
            atlas.width = cw * glyphs.length;
            atlas.height = ch * STEPS * MATERIALS;
            ink.globalAlpha = 1;
            ink.fillStyle = background;
            ink.fillRect(0, 0, atlas.width, atlas.height);
            ink.textAlign = 'center';
            ink.textBaseline = 'middle';
            ink.font = `${ch}px monospace`;
            for (let m = 0; m < MATERIALS; m++)
                for (let s = 0; s < STEPS; s++) {
                    ink.fillStyle = css(palette(m, s / (STEPS - 1)));
                    ink.globalAlpha = clamp(0.38 + (s / (STEPS - 1)) * 1.12);
                    glyphs.forEach((g, i) =>
                        ink.fillText(
                            g,
                            (i + 0.5) * cw,
                            (m * STEPS + s + 0.5) * ch,
                            cw,
                        ),
                    );
                }
            ink.globalAlpha = 1;
            tiles = new Uint32Array(
                ink.getImageData(0, 0, atlas.width, atlas.height).data.buffer,
            );
            output = ctx!.createImageData(canvas.width, canvas.height);
            outputPixels = new Uint32Array(output.data.buffer);
            let seed = 72909;
            noise = new Float32Array(cols * rows);
            for (let i = 0; i < noise.length; i++) {
                seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
                noise[i] = seed / 4294967296;
            }
            draw();
            sync();
        }
        const size = new ResizeObserver(resize),
            viewport = new IntersectionObserver(([entry]) => {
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
            cancelAnimationFrame(raf);
            size.disconnect();
            viewport.disconnect();
            motion.removeEventListener('change', sync);
            document.removeEventListener('visibilitychange', sync);
            window.removeEventListener('resize', resize);
        };
    }, [
        background,
        ocean,
        shallow,
        foam,
        sand,
        speed,
        intensity,
        fontSize,
        symbols,
        fps,
        paused,
        variant,
    ]);
    return (
        <canvas
            ref={ref}
            aria-hidden="true"
            style={{ display: 'block', width: '100%', height: '100%' }}
        />
    );
}
