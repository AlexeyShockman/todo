// Original vector illustration and procedural movement for the ASCII renderer.
// Coordinates are in a 440×440 design space. Colors encode the material and light.
const TAU = Math.PI * 2;
const sin = Math.sin;
const hash = (n: number) => {
    const v = sin(n * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
};
const gray = (v: number) => `rgb(${v},${v},${v})`;
const scarlet = (v: number) =>
    `rgb(${v},${Math.round(v * 0.105)},${Math.round(v * 0.075)})`;
const grass = (v: number) =>
    `rgb(${Math.round(v * 0.67)},${v},${Math.round(v * 0.36)})`;
const gold = (v: number) =>
    `rgb(${v},${Math.round(v * 0.68)},${Math.round(v * 0.2)})`;

type Ink = string | CanvasGradient;
const fill = (c: CanvasRenderingContext2D, d: string, ink: Ink) => {
    c.fillStyle = ink;
    c.fill(new Path2D(d));
};
const line = (c: CanvasRenderingContext2D, d: string, ink: Ink, width = 1) => {
    c.strokeStyle = ink;
    c.lineWidth = width;
    c.stroke(new Path2D(d));
};
const shade = (
    c: CanvasRenderingContext2D,
    x: number,
    y: number,
    x2: number,
    y2: number,
    stops: Array<[number, string]>,
) => {
    const g = c.createLinearGradient(x, y, x2, y2);
    for (const [at, color] of stops) g.addColorStop(at, color);
    return g;
};
const metal = (
    c: CanvasRenderingContext2D,
    x: number,
    x2: number,
    strength = 1,
) =>
    shade(c, x, 0, x2, 0, [
        [0, gray(Math.round(31 * strength))],
        [0.15, gray(Math.round(168 * strength))],
        [0.3, gray(Math.round(215 * strength))],
        [0.43, gray(Math.round(70 * strength))],
        [0.68, gray(Math.round(122 * strength))],
        [0.88, gray(Math.round(35 * strength))],
        [1, gray(Math.round(148 * strength))],
    ]);

// Draw the stationary armour, skirt and blade just once at a given resolution.
export function paintWarrior(c: CanvasRenderingContext2D, longBlade = false) {
    c.lineCap = 'round';
    c.lineJoin = 'round';
    // Long skirt, asymmetric tassets, and metal greaves. Layered pleats catch the light.
    fill(
        c,
        'M199 192 Q222 187 244 205 Q249 238 249 258 Q261 315 286 367 L269 361 255 390 244 380 234 409 220 387 211 398 197 372 187 389 193 350 Q180 323 185 280 Q177 253 188 221 Z',
        metal(c, 186, 276, 0.88),
    );
    fill(
        c,
        'M228 320 Q240 343 246 370 L241 397 248 414 261 422 Q261 428 245 428 L233 425 230 407 223 390 Z',
        metal(c, 224, 252, 0.9),
    );
    fill(
        c,
        'M204 321 Q219 345 221 374 L214 407 219 419 212 433 188 433 Q186 428 199 418 L199 391 193 371 Z',
        metal(c, 193, 221),
    );
    line(
        c,
        'M204 380 L207 398 204 415 198 422 M232 380 L237 398 236 411 244 422',
        gray(184),
        1.8,
    );
    for (let i = 0; i < 10; i++) {
        const x = 194 + i * 4.6;
        line(
            c,
            `M${x} 208 Q${x - 12 + i * 0.8} 250 ${x + 2} 282 T${x + 17 + i * 1.6} ${349 + i * 4}`,
            gray(33 + (i % 3) * 14),
            3.8,
        );
        line(
            c,
            `M${x + 1} 208 Q${x - 8 + i * 0.8} 250 ${x + 4} 282 T${x + 18 + i * 1.6} ${349 + i * 4}`,
            gray(133 + (i % 4) * 22),
            1.3,
        );
    }
    fill(
        c,
        'M184 203 Q213 211 242 198 L250 224 238 251 227 242 216 258 201 238 189 254 180 230 Z',
        metal(c, 180, 251),
    );
    line(
        c,
        'M183 207 Q216 222 243 202 M185 220 Q217 235 246 215 M190 234 Q209 245 219 247 M232 240 L243 229',
        gray(194),
        1.6,
    );
    // Bent sword arm and gauntlet, using overlapping plate sections.
    fill(
        c,
        'M181 122 Q165 124 157 143 Q149 167 144 188 L128 224 138 245 153 240 167 201 177 176 191 152 Z',
        metal(c, 142, 188),
    );
    fill(
        c,
        'M154 144 Q160 126 176 124 Q192 124 197 141 L184 157 Q164 162 152 156 Z',
        metal(c, 154, 195),
    );
    for (let i = 0; i < 6; i++) {
        const y = 145 + i * 7,
            x = 175 - i * 2.7;
        line(
            c,
            `M${x - 13} ${y} Q${x} ${y + 7} ${x + 8} ${y + 1}`,
            gray(160 + (i % 2) * 42),
            1.7,
        );
    }
    fill(
        c,
        'M150 183 Q158 183 165 192 L145 235 130 229 Q137 207 150 183 Z',
        metal(c, 132, 165),
    );
    line(c, 'M149 188 L134 225 M156 195 L144 225', gray(220), 1.15);
    fill(
        c,
        'M132 224 L145 228 146 240 138 252 126 248 121 239 Z',
        metal(c, 121, 147),
    );
    for (let i = 0; i < 5; i++)
        line(c, `M${124 + i * 3} ${236 + (i % 2) * 3} l-1 8`, gray(190), 1.3);
    // Blade: narrow curved katana, hilt, guard, and bright cutting edge.
    line(c, 'M144 224 L126 253', gray(121), 5);
    line(c, 'M145 226 L127 252', gray(204), 1.4);
    line(c, 'M117 245 Q130 247 140 259', gray(182), 4);
    if (longBlade) {
        // Hand of Malenia-inspired blade: longer, slim and curved, stretching almost to the ground.
        // Keep the gauntlet and guard fixed so the pose stays identical to v1.
        fill(
            c,
            'M128 250 C102 313 46 389 7 429 C50 393 108 315 133 253 Z',
            shade(c, 7, 429, 130, 251, [
                [0, gray(178)],
                [0.18, gray(232)],
                [0.52, gray(145)],
                [0.8, gray(220)],
                [1, gray(123)],
            ]),
        );
        line(c, 'M133 253 C108 315 50 393 7 429', gray(242), 1.1);
        line(c, 'M130 252 C104 314 48 390 7 429', gray(85), 0.7);
        line(c, 'M130 253 C106 315 49 391 9 427', gray(194), 0.65);
    } else {
        fill(
            c,
            'M126 249 Q98 294 66 333 Q42 363 24 375 Q52 366 80 341 Q110 309 135 255 Z',
            shade(c, 57, 345, 126, 259, [
                [0, gray(116)],
                [0.18, gray(236)],
                [0.44, gray(114)],
                [0.8, gray(212)],
                [1, gray(96)],
            ]),
        );
        line(c, 'M133 253 Q106 305 75 342 Q47 367 24 375', gray(231), 1.5);
        line(c, 'M129 254 Q102 304 69 342 Q45 367 28 374', gray(45), 1.2);
    }
    // Breastplate and waist. Contour is deliberately thin at the belt.
    fill(
        c,
        'M187 109 Q206 100 224 107 Q245 112 248 137 Q248 162 234 185 L240 204 Q211 212 184 202 L194 181 Q180 164 180 143 Z',
        metal(c, 180, 248),
    );
    fill(
        c,
        'M189 139 Q209 121 229 133 L238 155 Q223 177 207 174 Q195 168 187 155 Z',
        shade(c, 190, 126, 234, 167, [
            [0, gray(226)],
            [0.26, gray(126)],
            [0.53, gray(48)],
            [0.76, gray(147)],
            [1, gray(62)],
        ]),
    );
    fill(
        c,
        'M206 173 Q216 162 231 167 L228 193 235 199 Q212 205 194 198 L199 185 Z',
        metal(c, 194, 235, 0.84),
    );
    line(
        c,
        'M188 144 Q207 125 228 137 M190 151 Q205 138 219 138 L237 153 M194 161 Q213 173 229 158 M204 177 L212 183 222 175 M201 186 Q212 194 228 184 M196 195 Q213 201 233 194',
        gray(175),
        1.7,
    );
    // Engraved ornament and overlapping right pauldron.
    for (let i = 0; i < 7; i++) {
        const x = 193 + i * 6;
        line(
            c,
            `M${x} ${146 + (i % 2) * 2} q-3 5 0 9 q3 -4 0 -7`,
            gray(111 + (i % 3) * 30),
            1.15,
        );
    }
    fill(
        c,
        'M222 112 Q247 109 259 127 L254 153 242 166 232 149 Q238 137 222 112 Z',
        metal(c, 224, 259),
    );
    line(
        c,
        'M229 118 Q247 117 255 131 M235 126 Q250 130 254 141 M239 138 Q249 143 249 153',
        gray(229),
        1.5,
    );
    fill(
        c,
        'M248 152 Q254 158 250 178 L237 208 229 205 238 181 240 160 Z',
        metal(c, 229, 253, 0.8),
    );
    for (let i = 0; i < 4; i++)
        line(c, `M${239 - i * 2} ${166 + i * 9} l12 4`, gray(160), 1.4);
    // Crimson mantle folds over the shoulders, but leaves the steel chest visible.
    fill(
        c,
        'M171 134 Q183 110 209 110 Q233 110 253 125 L250 137 Q223 126 209 125 Q187 126 176 146 Z',
        shade(c, 176, 112, 251, 141, [
            [0, scarlet(70)],
            [0.23, scarlet(176)],
            [0.46, scarlet(124)],
            [0.63, scarlet(203)],
            [1, scarlet(54)],
        ]),
    );
    line(c, 'M178 135 Q196 116 211 117 Q232 116 250 129', scarlet(211), 1.6);
    // Neck, helmet, winged crown and etched cheek guards.
    fill(
        c,
        'M201 91 L222 90 226 112 Q211 119 197 110 Z',
        metal(c, 197, 225, 0.75),
    );
    fill(
        c,
        'M181 55 Q195 43 210 45 Q230 45 239 64 L238 86 Q230 101 215 107 L195 94 Q183 81 181 55 Z',
        metal(c, 181, 239),
    );
    fill(c, 'M189 72 Q209 63 234 72 L228 83 Q211 86 191 81 Z', gray(37));
    line(c, 'M190 73 Q209 66 233 73', gray(205), 2.1);
    fill(
        c,
        'M201 70 L211 64 219 68 216 87 213 96 205 94 208 83 Z',
        metal(c, 201, 219),
    );
    fill(
        c,
        'M190 82 L199 88 209 99 208 106 Q193 100 188 88 Z',
        metal(c, 188, 209),
    );
    fill(
        c,
        'M223 83 L235 79 233 92 218 105 212 106 218 96 Z',
        metal(c, 212, 235),
    );
    // Two upward swept wings. Feather plates are individual paths, with split tips.
    fill(
        c,
        'M190 78 Q176 69 169 53 Q161 40 158 23 Q168 27 180 40 L178 32 Q192 41 200 59 L203 73 Z',
        metal(c, 158, 203),
    );
    fill(
        c,
        'M220 74 Q222 57 235 43 L249 30 246 43 Q258 32 263 23 Q260 49 248 62 Q237 76 220 79 Z',
        metal(c, 220, 263),
    );
    for (let i = 0; i < 7; i++) {
        line(
            c,
            `M${166 + i * 4.2} ${35 + i * 4} Q${171 + i * 4.6} ${57 + i * 2} ${187 + i * 2.2} ${70 - i * 0.4}`,
            gray(180 + (i % 3) * 22),
            1.1,
        );
        line(
            c,
            `M${255 - i * 4.8} ${35 + i * 4.6} Q${248 - i * 4.0} ${56 + i * 2} ${235 - i * 1.7} ${70 - i * 0.35}`,
            gray(155 + (i % 3) * 31),
            1.15,
        );
    }
    line(
        c,
        'M186 61 Q205 47 228 59 M186 65 Q208 52 231 65 M212 49 L213 65 M194 57 L197 67 M222 55 L221 66',
        gray(239),
        1.25,
    );
    line(
        c,
        'M192 87 L207 101 M232 85 L218 101 M199 101 Q212 109 225 100',
        gray(184),
        1.1,
    );
    // Tiny rivets in the armour add high-frequency detail without pasted imagery.
    for (let i = 0; i < 46; i++) {
        const y = 135 + hash(i + 393) * 58;
        const x = 196 + hash(i + 722) * 33;
        c.fillStyle = gray(102 + Math.round(hash(i + 106) * 115));
        c.fillRect(x, y, 0.8, 0.8);
    }
}

// Group the meadow into twelve shade bands, so one path stroke renders many blades.
// Seeded geometry is shared across frames; only the gust changes.
const meadow = Array.from(
    { length: 12 },
    () => [] as { x: number; y: number; len: number; phase: number }[],
);
for (let i = 0; i < 1650; i++) {
    const x = hash(i + 90) * 440,
        y = 344 + hash(i + 1002) * 101;
    const depth = (y - 344) / 101,
        len = 3 + hash(i + 236) * (12 + 27 * depth);
    const band = Math.min(11, Math.floor(hash(i + 96) * (8 + depth * 4)));
    meadow[band].push({ x, y, len, phase: -x * 0.028 + y * 0.044 });
}

export function paintEnvironment(
    c: CanvasRenderingContext2D,
    t: number,
    wind: number,
) {
    c.lineCap = 'round';
    c.lineJoin = 'round';
    // Dense nocturnal meadow. Each blade responds to a travelling gust.
    for (let band = 0; band < meadow.length; band++) {
        c.strokeStyle = grass(19 + band * 7);
        c.lineWidth = 0.68 + band * 0.027;
        c.beginPath();
        for (const { x, y, len, phase } of meadow[band]) {
            const bend =
                (1 + sin(t * 1.85 + phase)) * wind * len * 0.22 + len * 0.12;
            c.moveTo(x, y);
            c.quadraticCurveTo(
                x + bend * 0.55,
                y - len * 0.55,
                x + bend,
                y - len,
            );
        }
        c.stroke();
    }
    for (let i = 0; i < 90; i++) {
        const x = hash(i + 4000) * 440,
            y = hash(i + 4220) * 349;
        const n = Math.max(0, 0.35 + 0.35 * sin(t * 0.9 + i));
        c.fillStyle = gray(Math.round(42 + n * 156));
        c.fillRect(x, y, i % 17 ? 1.5 : 2.4, i % 17 ? 1.5 : 2.4);
    }
    // A meteor only appears briefly. It fades in and out instead of jumping.
    const meteor = t % 12;
    if (meteor > 8.3 && meteor < 9.5) {
        const u = (meteor - 8.3) / 1.2,
            x = 360 - u * 123,
            y = 34 + u * 105;
        c.globalAlpha = sin(Math.PI * u) * 0.8;
        line(c, `M${x + 48} ${y - 40} L${x} ${y}`, gray(154), 1.1);
        c.fillStyle = gray(238);
        c.fillRect(x, y, 1.9, 1.9);
        c.globalAlpha = 1;
    }
}

export function paintCloth(
    c: CanvasRenderingContext2D,
    t: number,
    wind: number,
) {
    const gust = 0.66 + 0.34 * sin(t * 1.13);
    const w = (n: number) => wind * gust * sin(t * 2.05 - n * 1.16) * n;
    // Two separate cape panels and long, layered folds. Wind displaces the free ends,
    // but leaves the attachment points at the shoulders unchanged.
    const left = `M183 130 Q175 169 169 218 C${164 + w(7)} 289 ${117 + w(15)} 330 ${46 + w(21)} ${365 + w(6)} C${111 + w(13)} ${362 + w(10)} ${165 + w(15)} ${350 + w(8)} ${180 + w(5)} 372 Q189 309 200 244 L207 154 Z`;
    fill(
        c,
        left,
        shade(c, 63, 322, 198, 217, [
            [0, scarlet(85)],
            [0.28, scarlet(16)],
            [0.5, scarlet(45)],
            [0.65, scarlet(6)],
            [0.85, scarlet(38)],
            [1, scarlet(100)],
        ]),
    );
    for (let i = 0; i < 8; i++) {
        const end = 48 + i * 17 + w(14 - i);
        line(
            c,
            `M${182 + i * 1.7} 132 Q${166 + i * 4} 245 ${156 + i * 2 + w(i)} 282 T${end} ${363 + (i % 3) * 5 + w(i * 0.6)}`,
            scarlet(60 + (i % 3) * 70),
            2.4 + (i % 3),
        );
    }
    const edgeX = 384 + w(12),
        edgeY = 242 + w(10),
        hemX = 341 + w(13),
        hemY = 363 + w(11);
    const cape = `M216 111 Q246 107 264 132 C${288 + w(4)} 174 ${326 + w(8)} 204 ${edgeX} ${edgeY} Q${edgeX - 20} ${edgeY + 27} ${386 + w(9)} ${edgeY + 49} C${355 + w(13)} 323 ${367 + w(12)} ${hemY - 5} ${hemX} ${hemY} Q${300 + w(16)} ${hemY - 13} ${288 + w(11)} 377 Q${270 + w(9)} 364 ${254 + w(8)} 333 C238 309 245 261 224 214 Q213 174 205 143 Z`;
    fill(
        c,
        cape,
        shade(c, 222, 141, 368, 351, [
            [0, scarlet(85)],
            [0.2, scarlet(27)],
            [0.4, scarlet(6)],
            [0.57, scarlet(22)],
            [0.72, scarlet(3)],
            [0.88, scarlet(20)],
            [1, scarlet(11)],
        ]),
    );
    c.save();
    c.clip(new Path2D(cape));
    for (let i = 0; i < 7; i++) {
        const a = i / 6,
            ex = 281 + 110 * a + w(6 + 10 * a),
            ey = 371 - 114 * a + w(9 + a * 4),
            bright = 132 + Math.round(73 * hash(983 + i));
        const bx = 252 + a * 30 + w(7),
            by = 272 - 60 * a;
        // Black valleys separate visible red folds like long ribbons, with a bright edge.
        fill(
            c,
            `M${220 + a * 22} ${116 + a * 13} C${246 + a * 19 + w(3)} ${164 + a * 18} ${bx} ${by} ${ex} ${ey} Q${ex - 7} ${ey + 7} ${ex - 15} ${ey + 2} C${bx - 13} ${by + 12} ${236 + a * 24 + w(3)} ${180 + a * 15} ${217 + a * 22} 118 Z`,
            shade(c, 233, 128, ex, ey, [
                [0, scarlet(bright)],
                [0.28, scarlet(Math.round(bright * 0.73))],
                [0.65, scarlet(Math.round(bright * 0.52))],
                [1, scarlet(bright - 30)],
            ]),
        );
        line(
            c,
            `M${220 + a * 22} ${116 + a * 13} C${246 + a * 19 + w(3)} ${164 + a * 18} ${bx} ${by} ${ex} ${ey}`,
            scarlet(bright),
            1.2 + a * 0.7,
        );
        line(
            c,
            `M${219 + a * 22} ${118 + a * 13} C${240 + a * 19 + w(3)} ${170 + a * 18} ${bx - 8} ${by + 7} ${ex - 6} ${ey + 2}`,
            scarlet(Math.round(bright * 0.57)),
            1.6,
        );
    }
    for (let i = 0; i < 12; i++) {
        const a = i / 11,
            ex = 276 + a * 111 + w(6 + a * 10),
            ey = 368 - a * 135 + w(6 + a * 6);
        line(
            c,
            `M${231 + a * 10} ${122 + a * 10} C${249 + a * 24} ${165 + a * 19} ${275 + a * 24 + w(5)} ${248 - a * 20} ${ex} ${ey}`,
            scarlet(20 + Math.round(hash(i + 307) * 52)),
            0.8 + hash(i + 3),
        );
    }
    c.restore();
    line(
        c,
        `M245 125 C${288 + w(4)} 174 ${326 + w(8)} 204 ${edgeX} ${edgeY}`,
        scarlet(226),
        2.6,
    );
}

export function paintHair(
    c: CanvasRenderingContext2D,
    t: number,
    wind: number,
) {
    // Silvery locks, tapered with a shared wave front. Rendered behind the helmet.
    for (let i = 0; i < 78; i++) {
        const a = i / 77,
            len = 44 + hash(i + 800) * 83,
            phase = t * 2.2 - a * 3.1;
        const x = 222 + a * 8,
            y = 65 + a * 39,
            ex = x + len * (0.82 + 0.13 * sin(phase) * wind),
            ey = y + len * 0.38 + sin(phase - 1.6) * wind * 20 + (a - 0.5) * 37;
        const g = shade(c, x, y, ex, ey, [
            [0, gray(75)],
            [0.27, gray(172 + Math.round(hash(i + 99) * 69))],
            [0.6, gray(122 + Math.round(hash(i + 5) * 103))],
            [1, gray(38)],
        ]);
        line(
            c,
            `M${x} ${y} C${x + len * 0.28} ${y - 3 + sin(phase) * wind * 3} ${ex - len * 0.39} ${ey + sin(phase + 0.4) * wind * 13} ${ex} ${ey}`,
            g,
            1.3 + hash(i + 68) * 1.6,
        );
    }
}

// In v2 the hair is a collection of fixed-length articulated strands. Integrating
// the segment tangents preserves their length; gusts propagate outwards from the
// roots with a phase lag, and gravity pulls the ends down between gusts.
const hairStrands = Array.from({ length: 92 }, (_, i) => {
    const a = i / 91;
    return {
        x: 222 + a * 9,
        y: 63 + a * 43,
        length: 88 + hash(i + 800) * 88,
        angle: 0.1 + a * 0.34,
        phase: (a - 0.5) * 1.3 + hash(i + 92) * 0.44,
        width: 1.05 + hash(i + 68) * 1.65,
        light: 142 + Math.round(hash(i + 99) * 82),
    };
});
export function paintLongHair(
    c: CanvasRenderingContext2D,
    t: number,
    wind: number,
) {
    const segments = 14;
    for (const strand of hairStrands) {
        const { x, y, length, angle, phase, width, light } = strand;
        const step = length / segments;
        let px = x,
            py = y;
        const points: { x: number; y: number }[] = [{ x, y }];
        for (let j = 1; j <= segments; j++) {
            const u = (j - 0.5) / segments;
            // Delayed gust, secondary ripple, small variation per bundle, progressive droop.
            const lift = wind * (0.13 + 0.19 * sin(t * 1.13 - u * 2.8));
            const wave =
                wind *
                u *
                (0.29 * sin(t * 2.11 - u * 6.4 + phase) +
                    0.1 * sin(t * 3.4 - u * 10.2 + phase * 2));
            const tangent = angle + 0.62 * u * u - lift * u + wave;
            px += step * Math.cos(tangent);
            py += step * Math.sin(tangent);
            points.push({ x: px, y: py });
        }
        const g = shade(c, x, y, px, py, [
            [0, gray(72)],
            [0.21, gray(light)],
            [0.58, gray(Math.max(90, light - 24))],
            [0.84, gray(Math.round(light * 0.63))],
            [1, gray(30)],
        ]);
        c.strokeStyle = g;
        c.lineWidth = width;
        c.beginPath();
        c.moveTo(x, y);
        for (let j = 1; j < points.length - 1; j++) {
            const p = points[j],
                next = points[j + 1];
            c.quadraticCurveTo(
                p.x,
                p.y,
                (p.x + next.x) * 0.5,
                (p.y + next.y) * 0.5,
            );
        }
        c.lineTo(px, py);
        c.stroke();
    }
}

export function paintAtmosphere(
    c: CanvasRenderingContext2D,
    t: number,
    wind: number,
    longBlade = false,
) {
    // Red petals drift sideways, gold dust rises from the grass, steel glints travel down the blade.
    for (let i = 0; i < 45; i++) {
        const u = (hash(i + 3580) + t * (0.018 + hash(i + 770) * 0.04)) % 1;
        const x = (hash(i + 11) * 440 + u * (52 + wind * 77)) % 440,
            y = 26 + hash(i + 738) * 330 + sin(u * TAU + i) * 16;
        const a = sin(Math.PI * u);
        c.globalAlpha = a * 0.92;
        c.fillStyle = scarlet(110 + Math.round(hash(i + 2025) * 145));
        c.save();
        c.translate(x, y);
        c.rotate(t * (0.7 + hash(i) * 1.6) + i);
        c.fillRect(-1.5, -0.9, 3.0 + hash(i + 98) * 2.1, 1.8);
        c.restore();
    }
    for (let i = 0; i < 55; i++) {
        const u = (hash(i + 133) + t * (0.018 + hash(i + 768) * 0.027)) % 1;
        const x = (hash(i + 561) * 440 + u * (wind * 24 + 10)) % 440,
            y = 432 - u * (45 + hash(i + 980) * 105);
        c.globalAlpha = sin(Math.PI * u) * 0.87;
        c.fillStyle = gold(100 + Math.round(hash(i + 906) * 100));
        c.fillRect(x, y, 1.7, 1.7);
    }
    c.globalAlpha = 1;
    const u = (t % 7.5) / 7.5;
    if (u > 0.7 && u < 0.88) {
        const s = (u - 0.7) / 0.18;
        const q = 1 - s;
        const x =
            q * q * q * 133 +
            3 * q * q * s * (longBlade ? 108 : 106) +
            3 * q * s * s * (longBlade ? 50 : 47) +
            s * s * s * (longBlade ? 7 : 24);
        const y =
            q * q * q * 253 +
            3 * q * q * s * (longBlade ? 315 : 305) +
            3 * q * s * s * (longBlade ? 393 : 367) +
            s * s * s * (longBlade ? 429 : 375);
        c.globalAlpha = sin(Math.PI * s) * 0.95;
        line(c, `M${x + 3} ${y - 4} l-7 8`, gray(255), 2.2);
        line(c, `M${x - 4} ${y} h8`, gray(238), 0.8);
        c.globalAlpha = 1;
    }
}
