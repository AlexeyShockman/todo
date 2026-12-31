import { useEffect, useRef } from 'react';
import { solaireColors, solaireSymbols } from './solaire/defaults';
import { paintWinter, paintLights, paintSolaireBack, paintCape, paintSolaire, paintPlume, paintSnow } from './solaire/illustration';

type Props = {
    colors?: Partial<typeof solaireColors>;
    speed?: number;
    intensity?: number;
    fontSize?: number;
    symbols?: string;
    fps?: number;
    paused?: boolean;
};

type RGB = [number, number, number];
const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));
const rgb = (hex: string): RGB => [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
];
const mix = (a: RGB, b: RGB, t: number): RGB => [
    Math.round(a[0]+(b[0]-a[0])*t),
    Math.round(a[1]+(b[1]-a[1])*t),
    Math.round(a[2]+(b[2]-a[2])*t),
];
const STEPS = 18;
const MATERIALS = 7;

function material(r: number, g: number, b: number): number {
    if(r>g*1.4 && r>b*1.2) return 2; // Warm red plume and baubles.
    if(r>g*1.1 && g>b*1.24) return 3; // Gold and amber.
    if(g>r*1.15 && g>b*1.12) return 1; // Pine and moss cloth.
    if(b>r*1.28 && g>r*1.22 && g>b*.79) return 4; // Icy cyan and jewel lights.
    if(b>g*1.16 && r>g*1.12) return 5; // Violet wrapping and ornament.
    if(b>r*1.2 && b>g*1.05) return 6; // Winter sky and snow in shadow.
    return 0; // Steel, chainmail, light snow and the ivory tabard.
}

// The procedural illustration is sampled at one pixel per ASCII cell. A cached
// atlas composes all glyphs and colours once per resize, avoiding thousands of
// per-frame text calls. Animated layers never alter the static illustration.
export default function AsciiSolaire({
    colors,
    speed = 1,
    intensity = 1,
    fontSize = 3,
    symbols = solaireSymbols,
    fps = 30,
    paused = false,
}: Props) {
    const ref = useRef<HTMLCanvasElement>(null);
    const time = useRef(0);
    const {background,ocean,shallow,foam,sand} = { ...solaireColors, ...colors };
    useEffect(() => {
        const canvas = ref.current;
        const ctx = canvas?.getContext('2d');
        if(!canvas || !ctx) return;
        const fieldCanvas = document.createElement('canvas');
        const backdropCanvas = document.createElement('canvas');
        const actorBackCanvas = document.createElement('canvas');
        const actorCanvas = document.createElement('canvas');
        const atlas = document.createElement('canvas');
        const field = fieldCanvas.getContext('2d',{willReadFrequently:true});
        const backdrop = backdropCanvas.getContext('2d');
        const actorBack = actorBackCanvas.getContext('2d');
        const actor = actorCanvas.getContext('2d');
        const glyphInk = atlas.getContext('2d');
        if(!field || !backdrop || !actorBack || !actor || !glyphInk) return;

        const glyphs = Array.from(symbols || solaireSymbols).filter(s=>s.trim()).slice(0,40);
        if(!glyphs.length) glyphs.push('.');
        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const bg = rgb(background), steel = rgb(ocean), green = rgb(shallow);
        const white = rgb(foam), gold = rgb(sand);
        const accents: RGB[] = [
            white, green, [255,98,105], gold, [117,233,248], [215,171,250], mix(steel,white,.74),
        ];
        const low: RGB[] = [
            steel, mix(bg,green,.62), [134,43,59], mix(bg,gold,.56),
            [32,91,117], [66,43,99], mix(bg,steel,.8),
        ];
        const backgroundPixel = new Uint32Array(Uint8Array.from([...bg,255]).buffer)[0];
        const weather = clamp(intensity,0,2);
        const interval = 1000 / clamp(fps,1,60);
        let cols=0, rows=0, cw=0, ch=0, raf=0, last=0;
        let visible=true;
        let noise = new Float32Array(0);
        let output: ImageData|null=null;
        let outputPixels = new Uint32Array(0), tiles = new Uint32Array(0);
        let shadeLookup = new Float32Array(256);

        const palette = (m: number, v: number) => {
            if(m===0) return v<.4 ? mix(bg,steel,v/.4) : mix(steel,white,(v-.4)/.6);
            return v<.37 ? mix(bg,low[m],v/.37) : mix(low[m],accents[m],(v-.37)/.63);
        };
        function draw() {
            if(!ctx||!canvas||!field||!output||!rows||!cols)return;
            field.setTransform(1,0,0,1,0,0);
            field.drawImage(backdropCanvas,0,0);
            field.save();
            field.scale(cols/440,rows/440);
            paintLights(field,time.current,weather);
            field.restore();
            field.drawImage(actorBackCanvas,0,0);
            field.save();
            field.scale(cols/440,rows/440);
            paintCape(field,time.current,weather);
            field.restore();
            field.drawImage(actorCanvas,0,0);
            field.save();
            field.scale(cols/440,rows/440);
            paintPlume(field,time.current,weather);
            paintSnow(field,time.current,weather);
            field.restore();

            const pixels = field.getImageData(0,0,cols,rows).data;
            outputPixels.fill(backgroundPixel);
            for(let j=0;j<rows;j++) {
                for(let i=0;i<cols;i++) {
                    const k=j*cols+i,o=k*4;
                    const r=pixels[o],g=pixels[o+1],b=pixels[o+2];
                    const max=Math.max(r,g,b);
                    if(max<12)continue;
                    const m=material(r,g,b);
                    // Fixed, fine grain helps reveal plate edges and velvet cloth.
                    // Stable across animation frames, with brightness determined by the source image.
                    const n=noise[k];
                    const boost = m===1 ? 1.10 : m===2 || m===3 || m===4 || m===5 ? 1.06 : 1;
                    const v=clamp(shadeLookup[max]*boost*(.94+n*.12));
                    if(v<.095)continue;
                    const shade=Math.round(v*(STEPS-1));
                    const glyph=Math.min(glyphs.length-1,Math.floor(clamp(v*.98+n*.12)*glyphs.length));
                    const sx=glyph*cw,sy=(m*STEPS+shade)*ch;
                    const dx=i*cw,dy=j*ch;
                    const w=Math.min(cw,canvas.width-dx),h=Math.min(ch,canvas.height-dy);
                    for(let y=0;y<h;y++){
                        const src=(sy+y)*atlas.width+sx;
                        const dest=(dy+y)*canvas.width+dx;
                        for(let x=0;x<w;x++)outputPixels[dest+x]=tiles[src+x];
                    }
                }
            }
            ctx.putImageData(output,0,0);
        }
        function tick(now: number) {
            if(!last)last=now;
            const elapsed=now-last;
            if(elapsed>=interval-.5){
                time.current+=Math.min(elapsed,250)*clamp(speed,0,4)/1000;
                last=now;
                draw();
            }
            raf=requestAnimationFrame(tick);
        }
        function sync(){
            cancelAnimationFrame(raf);
            last=0;
            if(rows&&visible&&!document.hidden&&!paused&&speed>0&&!motion.matches)
                raf=requestAnimationFrame(tick);
        }
        function resize(){
            if(!canvas||!ctx||!field||!backdrop||!actorBack||!actor||!glyphInk)return;
            const w=canvas.clientWidth,h=canvas.clientHeight;
            if(!w||!h){rows=0;sync();return;}
            const ratio=Math.min(window.devicePixelRatio||1,2);
            canvas.width=Math.max(1,Math.round(w*ratio));
            canvas.height=Math.max(1,Math.round(h*ratio));
            ch=Math.ceil(Math.max(clamp(fontSize,2,14),Math.sqrt(w*h/49000))*ratio);
            cw=Math.max(1,Math.ceil(ch*.61));
            cols=Math.ceil(canvas.width/cw);
            rows=Math.ceil(canvas.height/ch);
            fieldCanvas.width=backdropCanvas.width=actorBackCanvas.width=actorCanvas.width=cols;
            fieldCanvas.height=backdropCanvas.height=actorBackCanvas.height=actorCanvas.height=rows;
            backdrop.setTransform(cols/440,0,0,rows/440,0,0);
            actorBack.setTransform(cols/440,0,0,rows/440,0,0);
            actor.setTransform(cols/440,0,0,rows/440,0,0);
            paintWinter(backdrop);
            paintSolaireBack(actorBack);
            paintSolaire(actor);
            atlas.width=cw*glyphs.length;
            atlas.height=ch*STEPS*MATERIALS;
            glyphInk.fillStyle=background;
            glyphInk.fillRect(0,0,atlas.width,atlas.height);
            glyphInk.textAlign='center';
            glyphInk.textBaseline='middle';
            glyphInk.font=`${ch}px monospace`;
            for(let m=0;m<MATERIALS;m++){
                for(let s=0;s<STEPS;s++){
                    const v=s/(STEPS-1);
                    glyphInk.globalAlpha=1;
                    const tint=palette(m,v);
                    const underglow=clamp((v-.23)*.23,0,.16);
                    glyphInk.fillStyle=`rgb(${mix(bg,tint,underglow).join(',')})`;
                    glyphInk.fillRect(0,(m*STEPS+s)*ch,atlas.width,ch);
                    glyphInk.fillStyle=`rgb(${tint.join(',')})`;
                    glyphs.forEach((g,i)=>glyphInk.fillText(g,(i+.5)*cw,(m*STEPS+s+.5)*ch,cw));
                }
            }
            glyphInk.globalAlpha=1;
            tiles=new Uint32Array(glyphInk.getImageData(0,0,atlas.width,atlas.height).data.buffer);
            output=ctx.createImageData(canvas.width,canvas.height);
            outputPixels=new Uint32Array(output.data.buffer);
            noise=new Float32Array(cols*rows);
            let seed=25091;
            for(let i=0;i<noise.length;i++){
                seed=(Math.imul(seed,1664525)+1013904223)>>>0;
                noise[i]=seed/4294967296;
            }
            shadeLookup=Float32Array.from({length:256},(_,i)=>{const a=i/255;return a<.16 ? a*.87 : Math.min(1, .14+(a-.16)**.64*1.03);});
            draw();
            sync();
        }
        const size = new ResizeObserver(resize);
        const viewport = new IntersectionObserver(([entry]) => {visible=entry.isIntersecting;sync();});
        size.observe(canvas);
        viewport.observe(canvas);
        motion.addEventListener('change',sync);
        document.addEventListener('visibilitychange',sync);
        window.addEventListener('resize',resize);
        resize();
        return () => {
            cancelAnimationFrame(raf);
            size.disconnect();
            viewport.disconnect();
            motion.removeEventListener('change',sync);
            document.removeEventListener('visibilitychange',sync);
            window.removeEventListener('resize',resize);
        };
    },[background,ocean,shallow,foam,sand,speed,intensity,fontSize,symbols,fps,paused]);

    return <canvas ref={ref} aria-hidden="true" style={{display:'block',width:'100%',height:'100%'}} />;
}
