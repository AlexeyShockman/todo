// An original miniature winter scene drawn in a 440×440 design space.
// The source colours encode materials for the ASCII renderer; there are no image assets.
type Ctx = CanvasRenderingContext2D;
type Ink = string | CanvasGradient;
const TAU = Math.PI * 2;
const rand = (i: number) => {
    const n = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return n - Math.floor(n);
};
const path = (c: Ctx, d: string, ink: Ink, outline?: Ink, width = 1) => {
    const p = new Path2D(d);
    c.fillStyle = ink;
    c.fill(p);
    if (outline) {
        c.strokeStyle = outline;
        c.lineWidth = width;
        c.stroke(p);
    }
};
const line = (c: Ctx, d: string, ink: Ink, width = 1) => {
    c.strokeStyle = ink;
    c.lineWidth = width;
    c.stroke(new Path2D(d));
};
const ellipse = (c: Ctx, x: number, y: number, rx: number, ry: number, ink: Ink) => {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, TAU);
    c.fillStyle = ink;
    c.fill();
};
const circle = (c: Ctx, x: number, y: number, r: number, ink: Ink) =>
    ellipse(c, x, y, r, r, ink);
const linear = (c: Ctx, x: number, y: number, x2: number, y2: number,
    stops: [number, string][]) => {
    const g = c.createLinearGradient(x, y, x2, y2);
    stops.forEach(([at, col]) => g.addColorStop(at, col));
    return g;
};
const radial = (c: Ctx, x: number, y: number, r: number, stops: [number, string][]) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    stops.forEach(([at, col]) => g.addColorStop(at, col));
    return g;
};
const metal = (c: Ctx, x1: number, x2: number) => linear(c, x1, 0, x2, 0, [
    [0, '#545e70'], [.12, '#a3aebd'], [.28, '#e1e4e6'], [.37, '#8e98a9'],
    [.58, '#acb5bd'], [.76, '#626c7c'], [.91, '#354455'], [1, '#a5b1bd'],
]);
const cloth = (c: Ctx, x1: number, x2: number) => linear(c, x1, 0, x2, 0, [
    [0, '#515061'], [.18, '#bdbdb0'], [.36, '#f2efdc'], [.67, '#d7d0bc'],
    [.9, '#777b76'], [1, '#434f61'],
]);
const pine = (c: Ctx, x: number, y: number, h: number, w: number, value: string) => {
    path(c, `M${x} ${y} Q${x-w*.1} ${y+h*.25} ${x-w*.28} ${y+h*.37}
        L${x-w*.15} ${y+h*.35} Q${x-w*.27} ${y+h*.57} ${x-w*.39} ${y+h*.68}
        L${x-w*.23} ${y+h*.64} Q${x-w*.35} ${y+h*.84} ${x-w*.5} ${y+h}
        Q${x} ${y+h*1.03} ${x+w*.5} ${y+h}
        Q${x+w*.35} ${y+h*.82} ${x+w*.23} ${y+h*.64}
        L${x+w*.39} ${y+h*.68} Q${x+w*.26} ${y+h*.57} ${x+w*.15} ${y+h*.35}
        L${x+w*.28} ${y+h*.37} Q${x+w*.1} ${y+h*.25} ${x} ${y}Z`, value);
};
function starShape(c: Ctx, x: number, y: number, r: number, inner: number, ink: Ink,
    angle = -Math.PI / 2) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
        const a = angle + i * Math.PI / 5;
        const radius = i % 2 ? inner : r;
        const dx = x + Math.cos(a) * radius, dy = y + Math.sin(a) * radius;
        if (!i) c.moveTo(dx, dy); else c.lineTo(dx, dy);
    }
    c.closePath();
    c.fillStyle = ink;
    c.fill();
}

type Ornament = { x: number; y: number; r: number; hue: number; phase: number };
const ornaments: Ornament[] = [
    { x: 307, y: 112, r: 5.2, hue: 0, phase: 1.2 },
    { x: 281, y: 141, r: 4.3, hue: 2, phase: 3.2 },
    { x: 331, y: 151, r: 7.3, hue: 1, phase: 2.7 },
    { x: 301, y: 176, r: 6.1, hue: 0, phase: 5.1 },
    { x: 356, y: 199, r: 7.2, hue: 2, phase: .8 },
    { x: 276, y: 205, r: 5.5, hue: 1, phase: 4.2 },
    { x: 324, y: 217, r: 4.7, hue: 3, phase: 3.8 },
    { x: 376, y: 238, r: 6.6, hue: 0, phase: 1.7 },
    { x: 297, y: 251, r: 6.4, hue: 2, phase: 2.9 },
    { x: 345, y: 260, r: 7.8, hue: 1, phase: 0.3 },
    { x: 388, y: 286, r: 6.6, hue: 3, phase: 2.2 },
    { x: 315, y: 301, r: 7, hue: 0, phase: 5.2 },
    { x: 366, y: 318, r: 8.5, hue: 1, phase: 4.6 },
];
const ornamentColors = ['#fa3d45', '#ffbc47', '#3ecce5', '#b58ef1'];

function treeTier(c: Ctx, x: number, y: number, h: number, w: number, seed: number) {
    const d = `M${x} ${y} Q${x-w*.11} ${y+h*.28} ${x-w*.21} ${y+h*.46}
        L${x-w*.15} ${y+h*.43} Q${x-w*.31} ${y+h*.65} ${x-w*.4} ${y+h*.81}
        L${x-w*.29} ${y+h*.76} Q${x-w*.4} ${y+h*.91} ${x-w*.5} ${y+h}
        Q${x-w*.35} ${y+h*1.035} ${x-w*.24} ${y+h*.98}
        Q${x-w*.1} ${y+h*1.05} ${x} ${y+h*.93}
        Q${x+w*.13} ${y+h*1.03} ${x+w*.25} ${y+h*.96}
        Q${x+w*.37} ${y+h*1.01} ${x+w*.5} ${y+h*.99}
        Q${x+w*.39} ${y+h*.89} ${x+w*.29} ${y+h*.75}
        L${x+w*.39} ${y+h*.8} Q${x+w*.28} ${y+h*.62} ${x+w*.15} ${y+h*.43}
        L${x+w*.21} ${y+h*.46} Q${x+w*.11} ${y+h*.28} ${x} ${y}Z`;
    const p = new Path2D(d);
    c.save();
    c.clip(p);
    path(c, d, linear(c, x-w/2, y, x+w/2, y+h*.25, [
        [0, '#1b3929'], [.22, '#4c9863'], [.46, '#326d48'],
        [.64, '#6bb779'], [.83, '#315a3b'], [1, '#143a2d'],
    ]));
    // Short, layered needle strokes provide directional texture instead of flat triangles.
    for (let i = 0; i < Math.round(w * 1.15); i++) {
        const n = seed + i * 7;
        const yy = y + h * (.26 + .76 * rand(n));
        const xx = x + (rand(n+1)-.5) * w;
        const side = xx < x ? -1 : 1;
        const len = 4 + rand(n+2) * 14;
        line(c, `M${xx} ${yy} l${side*len} ${len*.55}`,
            rand(n+3) > .62 ? '#7cbf85' : rand(n+4) > .6 ? '#2b5838' : '#467d53',
            .7 + rand(n+5) * 1.25);
    }
    // Snow settles on the upper edge of branches.
    for (let j = 0; j < 5; j++) {
        const yy = y+h*(.37+j*.125);
        const spread = w * (.12+j*.077);
        const lift = 4+rand(seed+j)*6;
        line(c, `M${x-spread} ${yy} q${spread*.5} ${-lift} ${spread*.92} ${-lift*.65}`,
            '#8ba5b4', 1.5+j*.2);
        line(c, `M${x+spread*.9} ${yy+2} q${-spread*.48} ${-lift} ${-spread*.72} ${-lift*.7}`,
            '#99b9c7', 1.1+j*.21);
    }
    c.restore();
    line(c, d, '#163926', 1.3);
}

const gifts = [
    { x: 286, y: 354, w: 35, h: 31, box: '#a82e3d', ribbon: '#f6c458' },
    { x: 341, y: 345, w: 36, h: 32, box: '#285e75', ribbon: '#f4c767' },
    { x: 375, y: 365, w: 42, h: 31, box: '#2c724d', ribbon: '#f1a4a8' },
    { x: 322, y: 369, w: 38, h: 25, box: '#873e8c', ribbon: '#f2c56b' },
];
function gift(c: Ctx, { x, y, w, h, box, ribbon }: typeof gifts[number]) {
    const depth = 8;
    path(c, `M${x} ${y} l${w} 4 v${h} l${-w} -4Z`, box, '#1b1b2b', 1.5);
    path(c, `M${x+w} ${y+4} l${depth} -6 v${h} l${-depth} 6Z`, '#3a4253');
    path(c, `M${x} ${y} l${depth} -6 ${w} 4 ${-depth} 6Z`, box, '#d2a384', 1);
    line(c, `M${x+w*.52} ${y-3} v${h+5} M${x} ${y+h*.46} l${w} 4`, ribbon, 4);
    line(c, `M${x+w*.52} ${y-3} q-15 -12 -15 -3 q4 8 15 3 q19 -14 15 0 q-6 7 -15 0`, ribbon, 2.3);
}

export function paintWinter(c: Ctx) {
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.fillStyle = linear(c, 0, 0, 0, 440, [
        [0, '#020508'], [.47, '#101f33'], [.77, '#1a3148'], [1, '#253b50'],
    ]);
    c.fillRect(0, 0, 440, 440);
    c.fillStyle = radial(c, 310, 120, 214, [[0, '#1c2a43'], [1, '#080d1700']]);
    c.fillRect(0, 0, 440, 350);
    // Faint night stars, an airy horizon, and layered distant pines.
    for (let i = 0; i < 83; i++) {
        const x = rand(i*4+10)*440, y = rand(i*4+11)*245;
        circle(c, x, y, .35+rand(i*4+12)*.85, i%11 === 0 ? '#99b7d4' : '#3a5369');
    }
    path(c, 'M0 271Q86 192 155 268Q215 234 286 272Q363 216 440 264V440H0Z', '#112337');
    for (let i = 0; i < 15; i++) {
        const x = i * 34 + rand(i+91) * 15 - 10;
        const h = 70 + rand(i+113)*80;
        pine(c, x, 323-h, h, h*.61, i%2 ? '#132d39' : '#18333f');
    }
    path(c, 'M0 333 Q64 311 137 335 T279 338 T440 319 V440 H0Z',
        linear(c, 0, 320, 0, 440, [[0, '#6d839a'], [.22, '#456075'], [.6, '#293e53'], [1, '#0e1b31']]));
    path(c, 'M0 365 Q100 337 158 365 T323 366 T440 341 V440H0Z',
        linear(c, 0, 344, 0, 440, [[0, '#526b82'], [.4, '#243c57'], [1, '#101e38']]));
    for (let i = 0; i < 270; i++) {
        const xx = rand(i*3+201)*440, yy = 342+rand(i*3+202)*98;
        ellipse(c, xx, yy, 1+rand(i*3+203)*2.8, .45, i%5 === 0 ? '#b7cbd4' : '#63819a');
    }
    // The woodland tree sits behind the knight. Far boughs and trunk are visible through its edges.
    ellipse(c, 311, 358, 111, 21, '#122338');
    path(c, 'M299 293 L320 293 L328 360 L294 360Z', '#71513a', '#2d2828', 2);
    treeTier(c, 310, 159, 189, 216, 410);
    treeTier(c, 309, 116, 188, 181, 820);
    treeTier(c, 309, 94, 147, 147, 1220);
    treeTier(c, 309, 63, 130, 113, 1620);
    treeTier(c, 309, 63, 78, 70, 2020);
    // Curving strings of tiny warm lights hang between the branches.
    const garlands = [
        [284, 127, 334, 139], [269, 173, 352, 185], [254, 226, 373, 242],
        [233, 280, 393, 299],
    ];
    for (const [x1, y1, x2, y2] of garlands) {
        const midx = (x1+x2)/2, midy = (y1+y2)/2+17;
        line(c, `M${x1} ${y1} Q${midx} ${midy} ${x2} ${y2}`, '#b19044', 2.4);
        const n = Math.floor((x2-x1)/10);
        for (let j = 0; j <= n; j++) {
            const u=j/n;
            const x=(1-u)**2*x1+2*u*(1-u)*midx+u*u*x2;
            const y=(1-u)**2*y1+2*u*(1-u)*midy+u*u*y2;
            circle(c,x,y,2.1,j%3===0?'#ffde8a':'#eec577');
        }
    }
    for (const o of ornaments) {
        line(c, `M${o.x} ${o.y-o.r-6} v6`, '#b49b65', 1);
        circle(c, o.x, o.y, o.r+1, '#183027');
        circle(c, o.x, o.y, o.r, radial(c, o.x-o.r*.26, o.y-o.r*.29, o.r*1.35,
            [[0, '#ffffdb'], [.27, ornamentColors[o.hue]], [1, '#553044']]));
        circle(c, o.x-o.r*.28, o.y-o.r*.29, o.r*.24, '#ffeecb');
    }
    // Tree-top star and its five-pointed metallic facets.
    c.fillStyle = radial(c, 309, 47, 42, [[0, '#ffc24a66'], [.5, '#d2a84a1a'], [1, '#ffc24a00']]);
    c.fillRect(266, 4, 86, 86);
    starShape(c, 309, 47, 22, 9.5, '#b06d22');
    starShape(c, 309, 47, 19.5, 8.8, '#ffd369');
    starShape(c, 307.5, 44.5, 13, 6, '#fff3b7');
    line(c, 'M309 26 L309 47 328 40 M309 47 321 65 M309 47 292 57 M309 47 291 39', '#cda34a', 1.4);
    for (const present of gifts) gift(c, present);
    ellipse(c, 154, 396, 103, 14, '#132439');
    ellipse(c, 152, 395, 73, 9, '#263b53');
}

export function paintLights(c: Ctx, t: number, intensity: number) {
    // Animate only glints and illumination; stable ornament positions avoid flicker.
    for (const o of ornaments) {
        const strength = .72+.28*Math.sin(t*2.15+o.phase);
        c.globalAlpha = strength*.5;
        c.fillStyle = radial(c, o.x, o.y, o.r*3.1,
            [[0, ornamentColors[o.hue]], [.24, ornamentColors[o.hue]+'80'], [1, ornamentColors[o.hue]+'00']]);
        c.fillRect(o.x-o.r*3.1,o.y-o.r*3.1,o.r*6.2,o.r*6.2);
        c.globalAlpha = .7 + strength*.3;
        circle(c, o.x-o.r*.24, o.y-o.r*.23, 1.5 + strength*.8, '#ffffe6');
    }
    c.globalAlpha = .5 + .18*Math.sin(t*1.25);
    c.fillStyle = radial(c, 309, 47, 37, [[0, '#fff4afaa'], [.3, '#ffcb5777'], [1, '#ffcb5700']]);
    c.fillRect(270, 8, 78, 78);
    c.globalAlpha = 1;
    const r = 2.5+Math.sin(t*2.1)*.8*intensity;
    line(c, `M${309-r} 47 H${309+r} M309 ${47-r} V${47+r}`, '#fffee0', 1.2);
}

function sun(c: Ctx, x: number, y: number, radius: number) {
    c.save();
    c.translate(x, y);
    const rays = 12;
    for (let i=0;i<rays;i++) {
        c.save();
        c.rotate(i*TAU/rays);
        path(c, `M${-radius*.18} ${-radius*.70} Q${-radius*.45} ${-radius*.97} 0 ${-radius*1.32}
           Q${-radius*.06} ${-radius*.97} ${radius*.20} ${-radius*.73}Z`,
           i%2 ? '#b65b28' : '#d97b28');
        c.restore();
    }
    circle(c,0,0,radius*.7,'#ad6325');
    circle(c,0,0,radius*.59,radial(c,-radius*.16,-radius*.23,radius,
        [[0,'#ffec92'],[.46,'#ebaf35'],[1,'#a86026']]));
    // A little smiling face in the ancient sun emblem.
    circle(c,-radius*.19,-radius*.09,radius*.07,'#69371d');
    circle(c,radius*.19,-radius*.09,radius*.07,'#69371d');
    line(c,`M${-radius*.21} ${radius*.19} Q0 ${radius*.35} ${radius*.21} ${radius*.19}`,'#83421d',Math.max(1,radius*.065));
    c.restore();
}

function mail(c: Ctx, d: string, x: number, y: number, w: number, h: number) {
    const p=new Path2D(d);
    c.save();
    c.clip(p);
    c.fillStyle='#414952';
    c.fillRect(x,y,w,h);
    for(let j=0;j<h/4;j++) for(let i=0;i<w/4;i++) {
        const xx=x+i*4+(j%2?2:0), yy=y+j*4;
        c.beginPath();
        c.ellipse(xx,yy,1.8,1.2,0,0,TAU);
        c.strokeStyle=(i+j)%3===0?'#a1a6ac':'#69717e';
        c.lineWidth=.85;
        c.stroke();
    }
    c.restore();
    line(c,d,'#28313e',1);
}

function raisedArm(c: Ctx, mirror: boolean) {
    c.save();
    if(mirror) {c.translate(320,0);c.scale(-1,1);}
    // Inner arm chainmail follows the upward forearm shape.
    mail(c,'M121 257 Q106 259 94 247 L79 223 62 194 Q57 181 67 178 L80 177 98 204 117 222 134 234Z',55,175,84,86);
    path(c,'M112 256 Q96 252 92 239 L104 221 Q115 222 129 233 L134 250Z',
        metal(c,94,134),'#323944',2);
    path(c,'M97 238 78 213 Q73 207 75 199 L87 192 109 217 116 228 104 239Z',
        metal(c,76,115),'#303644',2);
    line(c,'M80 205 L101 227 M91 200 L109 222','#d5dce1',1.8);
    path(c,'M76 212 64 198 65 193 84 182 92 190 96 200 88 209Z',
        metal(c,64,96),'#3a414c',2);
    line(c,'M70 196 L84 189 M75 203 89 196','#e1e5e6',1.5);
    // Rounded plated gauntlet with four individual fingers and curled thumb.
    path(c,`M64 193 Q54 187 53 176 L50 166 Q49 162 53 159 L58 162 58 148 Q59 143 64 144
        L69 153 68 142 Q69 137 74 139 L78 151 80 143 Q84 139 87 144 L88 157
        91 151 Q95 148 98 153 L96 168 Q95 178 87 185 L80 191Z`,
        metal(c,49,98),'#202b39',2);
    line(c,'M58 162 L62 173 M69 153 71 167 M78 151 80 164 M88 157 86 166 M56 177 Q69 171 87 174','#c1cbd2',1.55);
    line(c,'M65 190 Q77 186 87 180','#f1f0e9',1.7);
    c.restore();
}

export function paintSolaire(c: Ctx) {
    c.lineCap='round'; c.lineJoin='round';
    // His iconic round shield is strapped behind his back for the raised arms gesture.
    ellipse(c,199,274,53,58,'#263341');
    ellipse(c,199,272,49,54,metal(c,151,248));
    ellipse(c,199,272,44,49,'#bbad80');
    ellipse(c,199,272,40,44,'#81754d');
    sun(c,199,272,24);
    for(let i=0;i<15;i++){
        const a=i*TAU/15;
        circle(c,199+Math.cos(a)*46,272+Math.sin(a)*51,1.9,'#dbe2d6');
    }
    // A sheathed straight sword follows the opposite hip.
    c.save(); c.translate(118,304); c.rotate(.57);
    path(c,'M-5 -14 L5 -14 4 77 0 84 -4 77Z','#633d32','#273341',2);
    line(c,'M-2 -8 V74','#bb9864',2);
    path(c,'M-5 68 H5 V78 L0 84 -5 78Z','#af9a6d','#4d4438');
    path(c,'M-4 -28 H4 V-14 H-4Z','#a28554');
    line(c,'M-12 -14 H12','#bc9e6d',4);
    circle(c,0,-29,5,'#c2af7e'); c.restore();
    // A layered green cloak frames the stocky body.
    path(c,`M126 232 Q153 220 193 232 Q216 254 217 299 L231 346 210 340 197 353 182 343
        157 355 137 344 115 351 99 337 92 346 111 290 Q108 256 126 232Z`,
        linear(c,93,0,233,0,[[0,'#244738'],[.25,'#4e7952'],[.47,'#324e39'],[.7,'#406645'],[1,'#172e29']]),'#1d3032',2);
    line(c,'M114 272 Q106 321 102 337 M203 272 Q214 314 218 340 M126 273 Q121 322 117 343 M190 273 Q195 326 207 345',
        '#769064',1.6);
    // Mail legs and articulated steel boots.
    mail(c,'M121 307 L159 313 155 360 152 378 115 378 116 352Z',112,306,49,76);
    mail(c,'M163 313 L199 306 205 351 202 377 165 377 161 355Z',158,305,49,77);
    path(c,'M116 347 Q134 354 154 346 L152 374 148 383 Q156 387 159 394 L155 403 116 403 Q105 402 105 395 107 385 117 380Z',
        metal(c,104,161),'#273443',2);
    path(c,`M165 347 Q186 353 201 345 L206 380 Q216 386 216 394 L214 403 174 403
        Q165 402 161 395 Q163 386 169 382Z`,metal(c,161,217),'#273443',2);
    for (const x of [115,170]) {
        line(c,`M${x} 357 Q${x+17} 362 ${x+36} 357 M${x} 367 Q${x+16} 371 ${x+36} 367`,'#c5ced5',1.5);
        line(c,`M${x-4} 387 Q${x+14} 384 ${x+38} 388 M${x-6} 396 H${x+40}`,'#dee2de',1.7);
        line(c,`M${x-5} 400 H${x+37}`,'#333d49',2);
    }
    raisedArm(c, false); raisedArm(c,true);
    // The warm white tabard and broad leather belt.
    path(c,`M123 239 Q160 232 197 238 L209 273 204 313 216 342 199 351 184 345
      161 354 139 346 124 352 105 341 117 312 111 273Z`,
      cloth(c,107,215),'#28333d',2.4);
    line(c,'M124 277 Q124 309 114 339 M140 283 Q137 313 133 343 M179 283 Q183 316 186 345 M197 275 Q198 310 204 338',
        '#a6a99d',2);
    line(c,'M109 340 L124 347 139 342 161 350 184 342 199 346 212 340','#d8d6c3',1.5);
    sun(c,160,287,24);
    path(c,'M116 315 Q160 323 205 314 L206 325 Q160 335 115 325Z',
        linear(c,113,312,206,327,[[0,'#62432c'],[.44,'#9b7952'],[1,'#4e362a']]),'#3a3028',2);
    path(c,'M152 319 L168 319 168 331 152 331Z','#d4b77a','#735c3a',1.4);
    path(c,'M155 322 H165 V328H155Z','#4a433a');
    line(c,'M160 324 L169 324','#e5c27b',1.6);
    for (const x of [127,136,182,193])circle(c,x,322,1.5,'#c2a56d');
    // Fur collar and overlapping moss cape shoulders with a clasp in front.
    path(c,`M109 238 L127 229 Q160 248 193 228 L211 240 203 260 195 253 190 264 182 252
        160 266 139 254 130 263 125 253 115 260Z`,
      linear(c,108,235,209,259,[[0,'#38613b'],[.27,'#72955a'],[.53,'#39563c'],[.75,'#648c4b'],[1,'#263c30']]),'#2c4232',1.8);
    for(let j=0;j<24;j++){
        const x=117+j*3.7;
        line(c,`M${x} ${240+Math.sin(j*.5)*3} l${rand(j+881)*6-3} 8`,'#9ba76c',1);
    }
    circle(c,160,256,5.6,'#a8925d'); circle(c,160,254.7,2.4,'#ead998');
    // Oversized great helm: cylinder, shallow domed crown and rim, dark horizontal visor.
    path(c,`M101 165 Q102 146 117 140 Q160 123 203 140 Q220 146 222 165 V222 Q220 234 204 242
        Q160 255 116 242 Q102 237 100 222Z`,
        metal(c,100,223),'#283746',3.3);
    path(c,`M101 165 Q112 152 133 151 Q160 145 185 151 Q211 155 222 165
        L221 153 Q216 139 202 135 Q160 123 118 135 Q103 139 101 153Z`,
        linear(c,108,134,212,166,[[0,'#778694'],[.28,'#eff0e5'],[.55,'#afbbc1'],[.78,'#687686'],[1,'#8796a3']]),'#445365',1.7);
    // Stacked plate edges and a riveted reinforcing strip.
    line(c,'M104 165 Q159 149 218 166','#d4dfe3',2);
    line(c,'M105 181 Q160 168 218 183 M105 222 Q158 235 218 222','#697587',1.5);
    path(c,'M154 153 Q160 151 166 153 L167 243 Q161 246 154 243Z',
        linear(c,154,0,167,0,[[0,'#71808e'],[.27,'#e2e4e0'],[.66,'#b1bdc5'],[1,'#647184']]),'#667684',1);
    for(const y of [162,174,215,230,240]){circle(c,160,y,2.15,'#596774');circle(c,159.6,y-.7,.9,'#e1e7e6');}
    path(c,`M108 186 Q132 184 154 186 L166 186 Q195 184 214 188 L213 202
        Q190 199 166 200 L154 200 Q130 200 109 203Z`,'#080d15','#53606c',1.7);
    line(c,'M109 186 Q134 182 154 185 M166 185 Q195 182 214 188','#e6e9df',1.8);
    line(c,'M109 204 Q133 201 154 201 M166 201 Q194 200 213 204','#8893a3',1.2);
    // Paired tiny ventilation holes, polished vertical glints, subtle battle marks.
    for(const x of [113,121,129,137,184,192,200,208]) {
        circle(c,x,215+(Math.abs(160-x)*.045),1.45,'#374653');
        circle(c,x-.25,214.5+(Math.abs(160-x)*.045),.6,'#c6cfd1');
    }
    line(c,'M107 231 Q159 248 217 231 M108 235 Q162 252 215 235','#d3dbda',2);
    line(c,'M115 168 V180 M116 206 L115 212 M208 171 V179 M202 207 205 211','#e9e9df',1.1);
    for(let i=0;i<15;i++){
        const x=118+rand(i*3+711)*81, y=168+rand(i*3+712)*61;
        if(y>184&&y<205)continue;
        line(c,`M${x} ${y} l${1+rand(i*3+713)*5} -1.8`,'#bac2c8',.8);
    }
}

export function paintPlume(c: Ctx, time: number, intensity: number) {
    c.save();
    // The red crest drapes off the back of the top of the helm. Its base stays anchored.
    c.translate(159,136);
    c.rotate(Math.sin(time*1.4)*.045*intensity);
    path(c,`M-3 3 Q-7 -8 -2 -17 Q-13 -33 8 -45 Q32 -58 51 -43 Q64 -35 58 -19
      Q51 -25 44 -26 Q53 -10 46 -2 Q35 -18 25 -17 Q30 -4 18 2 Q11 -8 3 3Z`,
      linear(c,-8,-40,53,-8,[[0,'#762d3d'],[.34,'#c93646'],[.53,'#ee5260'],[.74,'#b32c43'],[1,'#692b3b']]),
      '#492533',2);
    line(c,'M0 -9 Q11 -41 34 -43 Q50 -40 57 -28 M3 -8 Q20 -30 38 -31 M6 -5 Q23 -20 42 -14',
        '#f06770',2.1);
    for(let i=0;i<9;i++){
        const x=12+i*4.8;
        line(c,`M${x} ${-43+Math.sin(i*.45)*4} q-9 10 -11 19`,'#883145',1);
    }
    path(c,'M-7 0 Q0 -5 8 0 L8 5 Q0 8 -7 5Z','#b7ab70','#524b40',1);
    c.restore();
}

const flakes=Array.from({length: 270},(_,i)=>({
    x:rand(i*8+232)*440,y:rand(i*8+233)*440,z:rand(i*8+234),
    drift:rand(i*8+235)*TAU, sparkle:i%13===0
}));
export function paintSnow(c: Ctx, t: number, intensity: number) {
    // Depth-sorted, seeded snowfall moving continuously across the square.
    const count=Math.floor(intensity*150);
    for(let i=0;i<Math.min(flakes.length,count);i++){
        const f=flakes[i];
        const speed=(.45+f.z*1.1)*(10+intensity*13);
        const y=(f.y+t*speed)%460-10;
        const x=((f.x+t*(2+intensity*5)*(f.z+.4)+Math.sin(t*.65+f.drift)*10)%460+460)%460-10;
        const r=.65+f.z*1.75;
        c.globalAlpha=.5+f.z*.5;
        circle(c,x,y,r,f.z>.7?'#dcebf1':'#9bbbd4');
        if(f.sparkle&&f.z>.65){
            line(c,`M${x-2.6} ${y} H${x+2.6} M${x} ${y-2.6} V${y+2.6}`,'#c9e6ee',.85);
        }
    }
    c.globalAlpha=1;
}
