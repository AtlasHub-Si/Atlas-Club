'use client'

import { useEffect, useRef } from 'react'
import styles from './LivingCampus.module.css'

const tones = ['#69d8ec', '#5ed7ac', '#b7a6ff', '#edc78e', '#72cfc8', '#86baff']
const tau = Math.PI * 2
const mix = (a: number, b: number, t: number) => a + (b - a) * t

// Each scene is a distinct procedural illustration. Animate only while visible;
// draw one composed frame for reduced-motion preferences.
export default function AtlasUniverseScene({ variant, hoverOnly = false }: { variant: number; hoverOnly?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const color = tones[variant] || tones[0]
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let width = 1, height = 1, dpr = 1, raf = 0, visible = false, hovered = false, focused = false, last = 0, elapsed = 0
    const cursor = { x: .5, y: .5, tx: .5, ty: .5 }
    const root = canvas.closest('a,button') || canvas.parentElement
    const seed = (i: number) => { const f = Math.sin(i * 127.1 + variant * 39.73) * 43758.5453; return f - Math.floor(f) }
    const nodes = Array.from({length: 45}, (_, i) => ({ x:seed(i+1), y:seed(i+91), z:seed(i+181), speed:.25+seed(i+21)*.5 }))

    function render(t: number) {
      if (!ctx) return
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)
      ctx.save()
      const scale = Math.min(width / 340, height / 202)
      ctx.translate(width * .5, height * .5)
      ctx.scale(scale, scale)
      const cx = (cursor.x-.5)*15, cy = (cursor.y-.5)*10
      ctx.translate(cx, cy)
      ctx.lineCap = 'round'
      const line = (x1:number,y1:number,x2:number,y2:number,alpha=.25,w=1) => {
        ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()
      }
      const point = (x:number,y:number,r:number,alpha=1,fill=color) => {
        ctx.globalAlpha=alpha;ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()
      }
      const ring = (x:number,y:number,rx:number,ry:number,rotation:number,alpha:number) => {
        ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=.7;ctx.beginPath();ctx.ellipse(x,y,rx,ry,rotation,0,tau);ctx.stroke()
      }
      const glow = (x:number,y:number,r:number,intensity=.4) => {
        const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');ctx.globalAlpha=intensity;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
      }
      const poly = (pts: Array<[number,number]>,alpha=.5,fill=false) => {
        ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=.85;ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();if(fill)ctx.fill();else ctx.stroke()
      }
      if (variant===0) {
        // Agent architecture: a rotating spherical graph with a connected core.
        glow(0,-5,100,.15)
        const coords = nodes.map((n,i)=>{
          const phi=Math.acos(2*n.y-1),a=n.x*tau+t*.23;const z=Math.sin(phi)*Math.sin(a)
          return {x:Math.sin(phi)*Math.cos(a)*103,y:Math.cos(phi)*77-4,z,i}
        })
        coords.forEach((a,i)=>coords.slice(i+1).forEach(b=>{const dist=Math.hypot(a.x-b.x,a.y-b.y,(a.z-b.z)*52);if(dist<46)line(a.x,a.y,b.x,b.y,(1-dist/46)*(.18+.19*(a.z+1)),.7)}))
        coords.sort((a,b)=>a.z-b.z).forEach(n=>{const alpha=.28+(n.z+1)*.29;point(n.x,n.y,1.4+(n.z+1)*.95,alpha);if(n.i%9===0){glow(n.x,n.y,11,alpha*.45);point(n.x,n.y,2.4,1,'#eaffff')}})
        for(let i=0;i<3;i++){ring(0,-5,116,36,i*Math.PI/3+t*.12,.22);const a=t*.6+i*2;point(Math.cos(a)*115,Math.sin(a)*36-5,2,.8)}
        const a=t*.38;poly(Array.from({length:6},(_,i)=>[24*Math.cos(a+i*tau/6),24*Math.sin(a+i*tau/6)-5] as [number,number]),.8);glow(0,-5,31,.6);point(0,-5,5,1,'#fff')
      } else if(variant===1) {
        // Radar: a live scanning sweep, plotted signals and concentric tracking rings.
        const r=78, y=-6;glow(0,y,108,.12)
        for(let i=1;i<=4;i++)ring(0,y,i*r/4,i*r/4,0,.24)
        line(-r,y,r,y,.28);line(0,y-r,0,y+r,.28)
        for(let i=0;i<36;i++){const a=i*tau/36;line(Math.cos(a)*(r-4),y+Math.sin(a)*(r-4),Math.cos(a)*r,y+Math.sin(a)*r,.4)}
        const sweep=t*.72;for(let i=0;i<36;i++){const a=sweep-i*.022;line(0,y,Math.cos(a)*r,y+Math.sin(a)*r,.18*(1-i/36),1.3)}
        line(0,y,Math.cos(sweep)*r,y+Math.sin(sweep)*r,.95,1.5)
        nodes.slice(0,15).forEach(n=>{const a=n.x*tau,rr=15+n.y*62;const phase=(sweep-a+tau*100)%tau;const k=Math.exp(-phase*1.05);const x=Math.cos(a)*rr,py=y+Math.sin(a)*rr;point(x,py,1.8,.25+k*.75);if(k>.45)ring(x,py,3+k*4,3+k*4,0,k*.65)})
        point(0,y,3,.9,'#eaffff')
      } else if(variant===2) {
        // Engineering: animated signal / ASCII terminal with shifting data columns.
        glow(15,-6,120,.12);ctx.font='9px ui-monospace, monospace'
        const alphabet='01·:+=/<>#'
        for(let col=0;col<24;col++){for(let row=0;row<12;row++){const i=col*13+row;const wave=(Math.sin(row*.8-col*.45-t*1.25)+1)/2;ctx.fillStyle=wave>.82?'#f2eaff':color;ctx.globalAlpha=.10+wave*.56;ctx.fillText(alphabet[Math.floor(seed(i+Math.floor(t*2)*99)*alphabet.length)],-124+col*10.6,-64+row*13)}}
        const yy= -66+((t*20)%140);line(-134,yy,134,yy,.7,1);glow(0,yy,33,.13)
        ctx.globalAlpha=.85;ctx.fillStyle=color;ctx.font='10px ui-monospace, monospace';ctx.fillText('>_  ENGINEERING',-122,78)
      } else if(variant===3) {
        // Academy: a restrained living gold annotation over official photography.
        if (hoverOnly) {
          glow(0,-2,112,.16)
          for(let i=0;i<4;i++)ring(0,-7,77+i*8,33+i*5,-.28,.12+i*.04)
          for(let side of [-1,1]){const edge=side*76;poly([[0,30],[edge,9],[edge,-38],[side*12,-20],[0,-7]],.1,true);poly([[0,30],[edge,9],[edge,-38],[side*12,-20],[0,-7]],.85);for(let j=0;j<4;j++)line(side*13,-14+j*9,side*64,-29+j*9,.42)}
          glow(0,-7,27,.3);point(0,-7,2.5,.95,'#ffeed6')
        }
        const a=t*.45;for(let i=0;i<3;i++)ring(hoverOnly?0:65,-24,68+i*12,25+i*8,-.28,.16+i*.07)
        for(let i=0;i<8;i++){const q=a+i*tau/8;const x=65+Math.cos(q)*90, y=-24+Math.sin(q)*34;point(x,y,1.6,.75);if(i%3===0)glow(x,y,13,.35)}
        const py=-62+(Math.sin(t*.5)+1)*48;line(-140,py,143,py,.43,.8)
      } else if(variant===4) {
        // Curation: a sequence of floating translucent knowledge sheets.
        glow(0,-10,112,.12)
        for(let i=4;i>=0;i--){const y=-8+i*13-26+Math.sin(t*.85+i*.55)*5;const x=(i-2)*11+Math.cos(t*.5+i)*6;const pts:[[number,number],[number,number],[number,number],[number,number]]=[[x-70,y-15],[x+13,y-43],[x+82,y-9],[x-3,y+21]];poly(pts,.045+(4-i)*.025,true);poly(pts,.3+(4-i)*.12);for(let j=0;j<3;j++){line(mix(pts[0][0],pts[3][0],(j+1)/4),mix(pts[0][1],pts[3][1],(j+1)/4),mix(pts[1][0],pts[2][0],(j+1)/4)-15,mix(pts[1][1],pts[2][1],(j+1)/4)+5,.22)}}
        glow(50,-20,24,.45);point(50,-20,2.5,.95,'#fff')
      } else {
        // Projects: a moving constellation of nodes and connections above Atlas media.
        const pts=nodes.slice(0,10).map((n,i)=>({x:(n.x-.5)*240,y:(n.y-.5)*112+Math.sin(t*.55+i)*7}))
        pts.forEach((a,i)=>pts.slice(i+1).forEach(b=>{if(Math.hypot(a.x-b.x,a.y-b.y)<113)line(a.x,a.y,b.x,b.y,.25,.7)}))
        pts.forEach((n,i)=>{const k=.4+(Math.sin(t*1.2+i)+1)*.3;glow(n.x,n.y,14,k*.43);point(n.x,n.y,2.5,k,'#e9f4ff')})
      }
      ctx.restore();ctx.globalAlpha=1
    }
    const tick = (now:number) => {
      raf=0
      if (!visible || document.hidden || motion.matches || (hoverOnly && !hovered && !focused)) return
      if (!last || now-last>=40) {
        elapsed+=last?Math.min(now-last,120)/1000:0
        last=now;cursor.x+=(cursor.tx-cursor.x)*.12;cursor.y+=(cursor.ty-cursor.y)*.12;render(elapsed)
      }
      raf=requestAnimationFrame(tick)
    }
    const sync = () => {
      cancelAnimationFrame(raf);raf=0;last=0
      if (visible && !document.hidden && !motion.matches && (!hoverOnly || hovered || focused)) {canvas.dataset.motion='live';raf=requestAnimationFrame(tick)}
      else {canvas.dataset.motion='static';render(elapsed)}
    }
    const resize = () => {
      const box=canvas.getBoundingClientRect()
      width=Math.max(1,box.width);height=Math.max(1,box.height);dpr=Math.min(window.devicePixelRatio||1,1.5)
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);render(elapsed)
    }
    const move = (event: Event) => {
      if (motion.matches) return
      const e=event as PointerEvent, box=canvas.getBoundingClientRect()
      cursor.tx=Math.max(0,Math.min(1,(e.clientX-box.left)/Math.max(1,width)));cursor.ty=Math.max(0,Math.min(1,(e.clientY-box.top)/Math.max(1,height)))
    }
    const enter=()=>{hovered=true;if(hoverOnly)sync()}
    const leave=()=>{cursor.tx=.5;cursor.ty=.5;hovered=false;if(hoverOnly)sync()}
    const focus=()=>{focused=true;if(hoverOnly)sync()}
    const blur=()=>{focused=false;if(hoverOnly)sync()}
    const ro=new ResizeObserver(resize);ro.observe(canvas);resize()
    const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()},{threshold:.08});io.observe(canvas)
    motion.addEventListener('change',sync);document.addEventListener('visibilitychange',sync)
    root?.addEventListener('pointermove',move);root?.addEventListener('pointerenter',enter);root?.addEventListener('pointerleave',leave);root?.addEventListener('focusin',focus);root?.addEventListener('focusout',blur)
    return ()=>{cancelAnimationFrame(raf);ro.disconnect();io.disconnect();motion.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);root?.removeEventListener('pointermove',move);root?.removeEventListener('pointerenter',enter);root?.removeEventListener('pointerleave',leave);root?.removeEventListener('focusin',focus);root?.removeEventListener('focusout',blur)}
  },[variant,hoverOnly])
  return <canvas ref={ref} className={styles.universeCanvas} aria-hidden="true" data-atlas-scene={variant} />
}
