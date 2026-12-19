import { useRef, useEffect } from 'react';

type Props = {
    name: 'Moon' | 'Embers' | 'Beacon';
    speed: number;
    intensity: number;
    fps: number;
    paused: boolean;
    colors: Record<
        'background' | 'ocean' | 'shallow' | 'foam' | 'sand',
        string
    >;
};

export default function Scene(props: Props) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const time = useRef(0);
    useEffect(() => {
        const ctx = canvas.current!.getContext('2d')!;
        const { paused, speed, fps } = props;
        let last = performance.now(),
            id = 0;
        function frame(now: number) {
            if (now - last >= 1000 / fps - 0.5) {
                time.current += (Math.min(now - last, 1100) * speed) / 1000;
                last = now;
                paint(ctx, time.current, props);
            }
            id = requestAnimationFrame(frame);
        }
        paint(ctx, time.current, props);
        if (!paused && speed) id = requestAnimationFrame(frame);
        return () => cancelAnimationFrame(id);
    }, [props]);
    return (
        <canvas
            ref={canvas}
            width={960}
            height={960}
            style={{ width: '100%', height: '100%' }}
        />
    );
}

// 80 columns by 40 rows, with sub-cell motion for the actors.
function paint(
    c: CanvasRenderingContext2D,
    t: number,
    { name, intensity, colors }: Props,
) {
    const {
        background: bg,
        ocean: dark,
        shallow: mid,
        foam: light,
        sand: hot,
    } = colors;
    const { sin, cos, floor } = Math;
    c.globalAlpha = 1;
    c.fillStyle = bg;
    c.fillRect(0, 0, 960, 960);
    c.font = 'bold 20px monospace';
    function put(x: number, y: number, s: string, color = mid, a = 1) {
        c.globalAlpha = a;
        c.fillStyle = color;
        c.fillText(s, 12 * x, 24 * y + 19);
    }
    function sprite(x: number, y: number, rows: string[], color = light) {
        rows.forEach((line, i) => {
            c.globalAlpha = 1;
            c.fillStyle = bg;
            c.fillRect(x * 12, (y + i) * 24, line.length * 12, 24);
            put(x, y + i, line, color);
        });
    }
    for (let i = 1; i < 95; i++)
        put(
            (i * 37) % 79,
            (i * i * 13) % 23,
            i % 9 ? '.' : '+',
            light,
            0.48 + 0.32 * sin(i + t),
        );
    if (name === 'Moon') {
        sprite(
            57,
            5,
            [
                '   .----.',
                ' /~..   ~\\',
                '|    ~~.  |',
                ' \\ .~~   /',
                '   ----',
            ],
            mid,
        );
        for (let y = 0; y < 10; y++)
            for (let x = 0; x < 80; x++) {
                const n = sin(x * 81 + y * 13);
                if (!y || n > 0.35)
                    put(
                        x,
                        30 + y + 0.4 * sin(x / 7) * Math.min(1, y),
                        !y ? '_' : n > 0.85 ? ':' : '.',
                        y ? dark : mid,
                    );
            }
        put(8, 34, '(____...----____)');
        put(53, 37, '(______)');
        const step = t * 0.72 + 2.4,
            u = step % 1,
            h =
                4 *
                u *
                (1 - u) *
                [4, 7, 5, 9, 3, 6][floor(step) % 6] *
                intensity;
        const x = ((step * 10) % 100) - 14,
            y = 22 - h;
        put(x + 1, 30, '--======--', dark, 1 - h / 22);
        sprite(x, y, [
            '   .---.',
            '  / .---\\',
            '  | |___|',
            '[]|____/',
            '[]/| + |\\__',
            '[] |___|   ',
            h > 1 ? '  /   \\___' : '  |    |',
            h > 1 ? ' [_/       ' : ' [_]  [_]',
        ]);
        put(x + 5, y + 4, '+', hot);
    } else if (name === 'Embers') {
        put(46, 6, '  .-)', hot);
        put(46, 7, ' (__)', hot);
        for (let i = 0; i < 19; i++) {
            const x = i * 5 - 6,
                height = 6 + floor((12 * (1 + cos(i * 1.37))) / 2);
            for (let j = 0; j < height; j++) {
                const w = floor(j * 0.36);
                put(
                    x - w,
                    27 - height + j,
                    '/' + '#'.repeat(w * 2) + '\\',
                    dark,
                    0.75,
                );
            }
        }
        for (let i = 0; i < 130; i++)
            put((i * 17) % 80, 28 + ((i * i) % 11), '._', dark);
        sprite(
            10,
            28,
            [
                '   .-----------.',
                '  /##:...  :####\\',
                ' /#####:::::#####\\',
                '/#################\\',
            ],
            dark,
        );
        sprite(
            13,
            17,
            [
                '      __/\\_',
                '     /  __ \\',
                '    |==[:::]',
                '    |___\\_/',
                '  .-/====/-.',
                ' /##\\____\\_ \\',
                '|###|   \\__\\_\\____',
                '|###|===/  \\___[O]',
                '|###|__/^^^\\   |',
                '/###/______/\\  |',
                '###/        \\\\ |',
                '##/         [__|__',
            ],
            mid,
        );
        put(21, 19, '::', hot);
        put(29, 23, '+', light);
        put(26, 25, '--=+=--', hot);
        for (let i = 0; i < 6; i++) put(29, 26 + i, i === 5 ? 'V' : '|', light);
        const glow = c.createRadialGradient(
            624,
            720,
            0,
            624,
            720,
            250 + 20 * sin(6 * t),
        );
        glow.addColorStop(0, hot);
        glow.addColorStop(1, bg);
        c.globalCompositeOperation = 'lighter';
        c.globalAlpha = 0.24;
        c.fillStyle = glow;
        c.fillRect(360, 450, 530, 540);
        c.globalCompositeOperation = 'source-over';
        for (let i = 0; i < 26; i++) {
            const r = (i * 0.617 + t * 0.55) % 1;
            put(
                52 +
                    sin(i * 23 + r * 3) * 6 * (1 - r) +
                    sin(t * 3 + r * 6) * r * 2,
                30 - r * (2 + 7 * intensity),
                r > 0.8 ? '.' : i % 2 ? '(' : ')',
                r < 0.35 ? light : hot,
                1 - r * 0.8,
            );
        }
        put(44, 31, '==\\\\==####==//==', hot);
        put(46, 32, '//==------==\\\\', mid);
    } else {
        const angle = t * 0.85;
        for (let i = 1; i < 68; i++) {
            const x = 21 + i * cos(angle),
                y = 12 + i * sin(angle) * 0.17;
            for (let j = -floor(i / 10); j <= i / 10; j++)
                put(x, y + j, j ? '·' : '=', light, 0.84 - i * 0.011);
        }
        sprite(15, 9, [
            '     /\\',
            '   /____\\',
            '   | || |',
            '   | ** |',
            ' ==|____|==',
            '   /    \\',
            '   | [] |',
            '   |    |',
            '  /======\\',
            '  |######|',
            '  |======|',
            ' /   []   \\',
            ' |        |',
            ' |  /--\\  |',
            '/___|__|___\\',
        ]);
        put(20, 12, '**', hot);
        for (let i = 0; i < 5; i++)
            put(8 - i * 3, 24 + i, '/:' + '#'.repeat(23 + i * 6) + '\\', dark);
        const swell = (x: number) => intensity * 0.65 * sin(x * 0.24 + t * 2);
        for (let y = 28; y < 40; y += 2)
            for (let x = 0; x < 80; x += 2)
                put(
                    x,
                    y + swell(x) + 0.3 * sin(y + x + t),
                    sin(y * x + t) > 0.4 ? '~~' : '_',
                    Math.abs(x - 21 + 3 * sin(y + t)) < 5
                        ? hot
                        : y % 4
                          ? mid
                          : dark,
                );
        const x = 57 + 3 * sin(t * 0.6);
        c.save();
        c.translate(12 * x, 24 * (30 + swell(x)));
        c.rotate(0.13 * intensity * cos(x * 0.24 + t * 2));
        sprite(
            -6,
            -5,
            [
                '     |\\',
                '    /| \\',
                '   / |  \\',
                '  /__|___\\',
                '\\____|_____/',
                ' \\_______/',
            ],
            mid,
        );
        put(-1, -1, '*', hot);
        c.restore();
    }
}
