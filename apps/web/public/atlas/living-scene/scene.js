// Atlas Living Core: adapted from the owner-authorized Atlas portal.
// Original brand particle geometry retained; independent CPU fallback for luminous tubes.
const basePulse = 0.14;
let liveAudioLevel = 0;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const scene = document.body;
const toggler = document.getElementById('motion');
let userPaused = false, tubes = null, generation = 0, inView = true, lastFrame = 0, gpuFailed = false, initializing = false;
const tubesCanvas = document.getElementById('tubesCanvas');
const fallbackCanvas = document.getElementById('fallbackTubes');
const fx = fallbackCanvas.getContext('2d');
let fxW=0,fxH=0;
function resizeFallback() {
  const rect=fallbackCanvas.getBoundingClientRect();
  const scale=Math.min(devicePixelRatio||1,1.5);
  fxW=Math.max(1,rect.width);fxH=Math.max(1,rect.height);
  fallbackCanvas.width=Math.round(fxW*scale);fallbackCanvas.height=Math.round(fxH*scale);
  fx?.setTransform(scale,0,0,scale,0,0);
}
resizeFallback();
addEventListener('resize',resizeFallback);
// 3-dimensional parametric curves projected into Canvas 2D; the highlight is
// painted per depth segment, not a still image or a CSS path.
function drawFallbackTubes(phase) {
  if (scene.dataset.tubes==='active' || !fx) return;
  fx.clearRect(0,0,fxW,fxH);
  const w=fxW,h=fxH,m=Math.min(w,h),cx=w*.54,cy=h*.49;
  const px=ptr.active?ptr.x*m*.11:0,py=ptr.active?ptr.y*m*.09:0;
  let segments=[];
  for(let k=0;k<3;k++){
    const points=[];
    for(let j=0;j<=132;j++){
      const u=j/132, a=u*Math.PI*2.0+phase*.36+k*2.1;
      const r=m*(.39+.052*Math.sin(u*6.283+phase*.7+k));
      const x=Math.cos(a)*r+px*Math.sin(u*Math.PI);
      const y=Math.sin(a*1.06)*r*.57+(u-.5)*m*.55+py;
      const z=Math.sin(a+k*.48)*m*.24;
      const p=1.9*m/(1.9*m-z);
      points.push({x:cx+x*p,y:cy+y*p,z,p,u});
    }
    for(let j=1;j<points.length;j++){const a=points[j-1],b=points[j];segments.push({a,b,k,z:(a.z+b.z)*.5});}
  }
  segments.sort((a,b)=>a.z-b.z);
  fx.lineCap='round';fx.lineJoin='round';
  for(const {a,b,k,z} of segments){
    let depth=Math.max(0,Math.min(1,(z/m+.24)/.48));
    let pulse=.65+.35*Math.sin(a.u*13-phase*2+k);
    let size=(5+10*depth)*Math.max(.7,m/600), alpha=(.20+.36*depth)*pulse;
    const color=k===0?'40,167,255':k===1?'100,95,255':'118,224,255';
    fx.beginPath();fx.moveTo(a.x,a.y);fx.lineTo(b.x,b.y);
    fx.strokeStyle='rgba('+color+','+(alpha*.24)+')';fx.lineWidth=size*3.4;fx.stroke();
    fx.strokeStyle='rgba('+color+','+alpha+')';fx.lineWidth=size;fx.stroke();
    fx.strokeStyle='rgba(190,238,255,'+(alpha*.72)+')';fx.lineWidth=Math.max(1,size*.20);fx.stroke();
  }
}

    const PATH_RIGHT = "M540 410 L598 307 Q624 286 652 307 L968 852 Q980 880 950 880 L818 880 Q800 880 790 864 Z";
    const PATH_LEFT  = "M512 474 Q524 456 538 474 L588 570 L402 870 Q396 880 382 880 L284 880 Q258 880 270 860 Z";
    const PATH_BASE  = "M538 752 L688 752 Q700 752 706 762 L752 864 Q758 880 740 880 L480 880 Q462 880 468 864 L518 762 Q524 752 538 752 Z";
    const PATH_VOID  = "M588 575 L702 742 L510 742 Z";

    function createSprite(inner, mid, outer) {
      const c = document.createElement("canvas");
      c.width = 32; c.height = 32;
      const gctx = c.getContext("2d");
      const g = gctx.createRadialGradient(16, 16, 0, 16, 16, 16);
      g.addColorStop(0, inner);
      g.addColorStop(0.28, mid);
      g.addColorStop(0.62, outer);
      g.addColorStop(1, "rgba(0,0,0,0)");
      gctx.fillStyle = g;
      gctx.fillRect(0, 0, 32, 32);
      return c;
    }

    const sprites = [
      createSprite("rgba(255,255,255,1)", "rgba(240,251,255,0.92)", "rgba(135,220,255,0.28)"),
      createSprite("rgba(230,252,255,1)", "rgba(40,212,255,0.88)", "rgba(14,165,233,0.26)"),
      createSprite("rgba(165,232,255,0.96)", "rgba(22,132,255,0.85)", "rgba(11,59,255,0.24)"),
      createSprite("rgba(110,185,255,0.92)", "rgba(18,86,255,0.8)", "rgba(8,36,185,0.22)")
    ];

    function buildSwarm() {
      const off = document.createElement("canvas");
      off.width = 1000; off.height = 1000;
      const octx = off.getContext("2d");
      const pR = new Path2D(PATH_RIGHT);
      const pL = new Path2D(PATH_LEFT);
      const pB = new Path2D(PATH_BASE);
      const pV = new Path2D(PATH_VOID);

      const total = 9400;
      const buf = {
        count: total,
        hx: new Float32Array(total), hy: new Float32Array(total), hz: new Float32Array(total),
        px: new Float32Array(total), py: new Float32Array(total), pz: new Float32Array(total),
        vx: new Float32Array(total), vy: new Float32Array(total), vz: new Float32Array(total),
        piece: new Uint8Array(total), sprite: new Uint8Array(total),
        edge: new Float32Array(total), size: new Float32Array(total),
        phase: new Float32Array(total), speed: new Float32Array(total),
        life: new Float32Array(total), dx: new Float32Array(total), dy: new Float32Array(total)
      };

      const cx0 = 620, cy0 = 595, norm = 340;
      let seed = 884219;
      const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
      let cursor = 0;

      const sample = (path, id, target, x0, x1, y0, y1, fdx, fdy) => {
        let added = 0, tries = 0;
        while (added < target && tries < target * 30) {
          tries++;
          const x = x0 + rand() * (x1 - x0);
          const y = y0 + rand() * (y1 - y0);
          if (!octx.isPointInPath(path, x, y)) continue;
          const inInner = octx.isPointInPath(path, x + 20, y) && octx.isPointInPath(path, x - 20, y) &&
                          octx.isPointInPath(path, x, y + 20) && octx.isPointInPath(path, x, y - 20);
          const inMid = inInner || (octx.isPointInPath(path, x + 9, y) && octx.isPointInPath(path, x - 9, y) &&
                          octx.isPointInPath(path, x, y + 9) && octx.isPointInPath(path, x, y - 9));
          const ed = inInner ? rand() * 0.16 : inMid ? 0.28 + rand() * 0.25 : 0.72 + rand() * 0.28;
          let sx = x, sy = y;
          if (ed > 0.78 && rand() > 0.45) {
            const jx = (rand() - 0.5) * 18, jy = (rand() - 0.5) * 18;
            if (!octx.isPointInPath(pV, x + jx, y + jy)) { sx = x + jx; sy = y + jy; }
          }
          const bx = (sx - cx0) / norm, by = (sy - cy0) / norm;
          const bz = (rand() - 0.5) * (inInner ? 0.18 : 0.28);
          const idx = cursor++;
          buf.hx[idx] = bx; buf.hy[idx] = by; buf.hz[idx] = bz;
          buf.px[idx] = bx + (rand() - 0.5) * 0.9;
          buf.py[idx] = by + (rand() - 0.5) * 0.9;
          buf.pz[idx] = bz + (rand() - 0.5) * 0.7;
          buf.piece[idx] = id; buf.edge[idx] = ed;
          buf.phase[idx] = rand() * Math.PI * 2; buf.speed[idx] = 0.6 + rand() * 1.4;
          buf.life[idx] = rand(); buf.dx[idx] = fdx; buf.dy[idx] = fdy;
          if (id === 1) buf.sprite[idx] = ed > 0.78 ? (rand() > 0.35 ? 1 : 2) : (rand() > 0.14 ? 0 : 1);
          else if (id === 2) buf.sprite[idx] = ed > 0.8 ? 1 : (rand() > 0.22 ? 0 : 1);
          else buf.sprite[idx] = by < -0.45 ? (rand() > 0.35 ? 1 : 0) : by < 0.15 ? (rand() > 0.28 ? 1 : 2) : (rand() > 0.35 ? 2 : 3);
          const sr = rand();
          buf.size[idx] = sr > 0.97 ? 5.2 + rand() * 4.2 : sr > 0.8 ? 2.8 + rand() * 2.0 : 1.5 + rand() * 1.4;
          added++;
        }
      };

      sample(pR, 0, 4000, 535, 985, 285, 890, 0.52, 0.85);
      sample(pL, 1, 2800, 255, 595, 450, 890, 0.52, -0.85);
      sample(pB, 2, 1350, 458, 765, 745, 890, 1.0, 0.0);

      let tries = 0;
      while (cursor < total && tries < 25000) {
        tries++;
        const a = rand() * Math.PI * 2;
        const r = 0.58 + Math.pow(rand(), 0.75) * 0.95;
        const bx = Math.cos(a) * r * 1.15, by = Math.sin(a) * r * 0.95 + 0.04;
        if (octx.isPointInPath(pV, bx * norm + cx0, by * norm + cy0)) continue;
        const idx = cursor++;
        buf.hx[idx] = bx; buf.hy[idx] = by; buf.hz[idx] = (rand() - 0.5) * 0.9;
        buf.px[idx] = bx; buf.py[idx] = by; buf.pz[idx] = buf.hz[idx];
        buf.piece[idx] = 3; buf.edge[idx] = 1;
        buf.phase[idx] = rand() * Math.PI * 2; buf.speed[idx] = 0.35 + rand() * 1.05;
        buf.life[idx] = rand();
        const rc = rand();
        buf.sprite[idx] = rc > 0.82 ? 0 : rc > 0.48 ? 1 : rc > 0.2 ? 2 : 3;
        const br = rand();
        buf.size[idx] = br > 0.93 ? 6.8 + rand() * 6.5 : br > 0.76 ? 2.9 + rand() * 2.4 : 1.1 + rand() * 1.5;
      }
      buf.count = cursor;
      return buf;
    }

    const coreCanvas = document.getElementById("coreCanvas");
    const ctx = coreCanvas.getContext("2d", { alpha: true });
    let swarm;
    let running = false, raf = 0;
    const ptr = { x: 0, y: 0, active: false };
    let w = 520, h = 430, t = 0, smoothAudio = 0;

    function resizeCore() {
      const rect = coreCanvas.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      coreCanvas.width = Math.floor(w * dpr);
      coreCanvas.height = Math.floor(h * dpr);
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeCore();
    window.addEventListener("resize", resizeCore);

    coreCanvas.addEventListener("pointermove", (e) => {
      const rect = coreCanvas.getBoundingClientRect();
      const s = Math.min(rect.width, rect.height) * 0.39;
      ptr.x = (e.clientX - rect.left - rect.width * 0.5) / s;
      ptr.y = (e.clientY - rect.top - rect.height * 0.46) / s;
      ptr.active = true;
    });
    coreCanvas.addEventListener("pointerleave", () => { ptr.active = false; });

    function drawOrbit(cx, cy, rx, ry, tilt, phase, energy, alpha) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tilt);
      const end = phase + Math.PI * 1.35;
      const g = ctx.createLinearGradient(-rx, -ry, rx, ry);
      g.addColorStop(0, "rgba(11,59,255,0)");
      g.addColorStop(0.28, `rgba(22,140,255,${(alpha * 0.5).toFixed(3)})`);
      g.addColorStop(0.75, `rgba(140,235,255,${(alpha * 0.95).toFixed(3)})`);
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.25 + energy * 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, phase, end);
      ctx.stroke();
      const ha = end - 0.14;
      const rH = 9 + energy * 12;
      ctx.globalAlpha = Math.min(1, alpha * 1.15);
      ctx.drawImage(sprites[0], Math.cos(ha) * rx - rH, Math.sin(ha) * ry - rH, rH * 2, rH * 2);
      ctx.restore();
    }

    function loop(now) {
      if (lastFrame && now-lastFrame<30) { if(running) raf=requestAnimationFrame(loop); return; }
      lastFrame=now;
      drawFallbackTubes(t);
      const cx = w * 0.5, cy = h * 0.46;
      const scaleBase = Math.min(w, h) * 0.39;
      smoothAudio += (liveAudioLevel - smoothAudio) * 0.22;
      const energy = basePulse + smoothAudio * 1.05;
      t += 0.025 * (1 + energy * 1.15);

      ctx.clearRect(0, 0, w, h);
      // Keep coreCanvas transparent so the 3D WebGL Tubes shine cleanly behind the Atlas-A in ALL modes!

      const heartbeat = Math.sin(t * 2.1) * 0.02 + Math.pow(Math.max(0, Math.sin(t * 1.05)), 6) * 0.032;

      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      const auraR = scaleBase * (1.45 + energy * 0.28);
      const aura = ctx.createRadialGradient(cx, cy + scaleBase * 0.08, 12, cx, cy, auraR);
      aura.addColorStop(0, `rgba(18,145,255,${(0.18 + energy * 0.16).toFixed(3)})`);
      aura.addColorStop(0.45, `rgba(11,59,255,${(0.1 + energy * 0.1).toFixed(3)})`);
      aura.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = aura;
      ctx.beginPath(); ctx.arc(cx, cy, auraR, 0, Math.PI * 2); ctx.fill();

      const floorY = cy + scaleBase * 0.96;
      ctx.save();
      ctx.translate(cx, floorY);
      ctx.scale(1.5, 0.18);
      const fg = ctx.createRadialGradient(0, 0, 4, 0, 0, scaleBase * 0.92);
      fg.addColorStop(0, `rgba(185,238,255,${(0.36 + energy * 0.22).toFixed(3)})`);
      fg.addColorStop(0.38, `rgba(22,119,255,${(0.24 + energy * 0.15).toFixed(3)})`);
      fg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.arc(0, 0, scaleBase * 0.92, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      ctx.globalCompositeOperation = "lighter";
      drawOrbit(cx, cy + scaleBase * 0.08, scaleBase * (1.2 + energy * 0.08), scaleBase * (0.44 + energy * 0.05), -0.32, t * 0.95, energy, 0.52 + energy * 0.34);

      const rotY = Math.sin(t * 0.52) * (0.14 + energy * 0.07) + (ptr.active ? ptr.x * 0.18 : 0);
      const rotX = Math.cos(t * 0.4) * 0.07 - (ptr.active ? ptr.y * 0.12 : 0);
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
      const fov = scaleBase * 4.4;

      const { count, hx, hy, hz, px, py, pz, vx, vy, vz, piece, sprite, edge, size, phase, speed, life, dx, dy } = swarm;
      for (let i = 0; i < count; i++) {
        const pId = piece[i], ph = phase[i], sp = speed[i], ed = edge[i];
        let tx = hx[i], ty = hy[i], tz = hz[i];
        if (pId === 3) {
          const oa = t * 0.2 * sp + ph * 0.12;
          const co = Math.cos(oa), so = Math.sin(oa);
          tx = hx[i] * co - hz[i] * so + Math.sin(t * sp + ph) * (0.06 + energy * 0.14);
          ty = hy[i] + Math.cos(t * 0.8 * sp + ph) * (0.06 + energy * 0.14);
          tz = hx[i] * so + hz[i] * co;
        } else {
          const sc = Math.sin(t * 2.2 * sp + ph) * (0.018 + energy * 0.045);
          const mc = Math.sin(ty * 5.2 + t * 1.8 * sp + ph) * (0.007 + ed * 0.026) * (1 + energy * 1.4);
          const rd = Math.hypot(tx, ty) + 0.001;
          const vw = Math.sin(rd * 10.5 - t * 5.6 + ph * 0.2) * energy * (0.028 + ed * 0.075);
          tx = tx * (1 + heartbeat + vw) + dx[i] * sc + mc;
          ty = ty * (1 + heartbeat + vw) + dy[i] * sc + mc * 0.7;
          tz = tz + Math.cos(tx * 4.5 + t * 2.0 + ph) * (0.03 + energy * 0.13);
          if (ed > 0.78) {
            let l = life[i] + 0.007 * sp * (1 + energy);
            if (l > 1) l -= 1;
            life[i] = l;
            const dr = Math.sin(l * Math.PI) * (0.042 + energy * 0.11);
            tx += (hx[i] / rd) * dr;
            ty += (hy[i] / rd) * dr - dr * 0.25;
          }
        }
        if (ptr.active) {
          const mdx = px[i] - ptr.x, mdy = py[i] - ptr.y;
          const md2 = mdx * mdx + mdy * mdy;
          if (md2 < 0.22 && md2 > 0.0001) {
            const md = Math.sqrt(md2);
            const f = (0.47 - md) * 0.095;
            vx[i] += (mdx / md) * f; vy[i] += (mdy / md) * f;
            vz[i] += Math.sin(ph + t * 4) * 0.05;
          }
        }
        vx[i] = (vx[i] + (tx - px[i]) * 0.092) * 0.82;
        vy[i] = (vy[i] + (ty - py[i]) * 0.092) * 0.82;
        vz[i] = (vz[i] + (tz - pz[i]) * 0.092) * 0.82;
        px[i] += vx[i]; py[i] += vy[i]; pz[i] += vz[i];

        const x0 = px[i] * scaleBase, y0 = py[i] * scaleBase, z0 = pz[i] * scaleBase;
        const x1 = x0 * cosY - z0 * sinY, z1 = x0 * sinY + z0 * cosY;
        const y2 = y0 * cosX - z1 * sinX, z2 = y0 * sinX + z1 * cosX;
        const proj = fov / (fov + z2 + scaleBase * 0.55);
        if (proj <= 0.1) continue;

        const sx = cx + x1 * proj, sy = cy + y2 * proj;
        const alpha = (0.65 + 0.35 * Math.sin(t * 4.0 * sp + ph)) * (pId === 3 ? 0.44 + energy * 0.32 : 0.78 + energy * 0.22);
        const dr = size[i] * proj * (1 + energy * (pId === 3 ? 0.35 : 0.2));
        ctx.globalAlpha = alpha > 1 ? 1 : alpha;
        ctx.drawImage(sprites[sprite[i]], sx - dr, sy - dr, dr * 2, dr * 2);
      }

      drawOrbit(cx, cy + scaleBase * 0.12, scaleBase * (1.08 + energy * 0.09), scaleBase * (0.37 + energy * 0.05), 0.24, -t * 1.18 + 2.1, energy, 0.62 + energy * 0.36);

      const fR = scaleBase * (0.17 + energy * 0.12);
      ctx.globalAlpha = 0.52 + energy * 0.35;
      ctx.drawImage(sprites[1], cx + 0.02 * scaleBase - fR, cy - 0.82 * scaleBase - fR, fR * 2, fR * 2);
      ctx.globalAlpha = 1;

      if (running) raf = requestAnimationFrame(loop);
    }
    
async function supportsGraphics() {
  // Test the exact fallback backend before importing the optional vendor.
  // Do not rely on an API existing: the cloud browser exposed WebGL but could not create a context.
  try {
    const probe=document.createElement('canvas');
    const gl=probe.getContext('webgl2',{failIfMajorPerformanceCaveat:true});
    if(gl){gl.getExtension('WEBGL_lose_context')?.loseContext();return true;}
  } catch { /* unsupported or already disposed */ }
  try { return !!(navigator.gpu && await navigator.gpu.requestAdapter()); }
  catch { return false; }
}
async function tryTubes() {
  if(tubes || gpuFailed || initializing || !running) return;
  initializing=true;
  const run=generation;
  try {
    if(!(await supportsGraphics())){gpuFailed=true;return;}
    if(run!==generation || !running) return;
    const mod=await import('./tubes1.min.js');
    if(run!==generation || !running) return;
    const candidate=mod.default(tubesCanvas,{tubes:{colors:['#38bdf8','#6366f1','#e0f2fe'],lights:{intensity:215,colors:['#22d3ee','#818cf8','#ffffff','#38bdf8']}}});
    tubes=candidate;
    if(candidate.three?.renderer?.init) await candidate.three.renderer.init();
    if(run!==generation || !running) return;
    // Keep CPU fallback visible until actual rendering finishes one frame.
    const previous=candidate.three.onAfterRender;
    candidate.three.onAfterRender=(...args)=>{previous?.(...args); if(running) scene.dataset.tubes='active';};
  } catch(_error) {
    gpuFailed=true;scene.dataset.tubes='fallback';
    try { tubes?.dispose(); } catch { /* unsupported or already disposed */ } tubes=null;
    console.info('Atlas: native graphics unavailable; animated Canvas fallback selected.');
  } finally {initializing=false;}
}
function start() {
  if(running || reduced.matches || userPaused || document.hidden || !inView) return;
  if(!ctx || !fx) {scene.dataset.motion='paused';toggler.disabled=true;return;}
  if(!swarm) swarm=buildSwarm();
  running=true;generation++;lastFrame=0;scene.dataset.motion='live';scene.dataset.tubes=tubes?'active':'fallback';
  toggler.textContent='Pausar animação';toggler.setAttribute('aria-pressed','false');
  raf=requestAnimationFrame(loop);tryTubes();
}
function stop() {
  generation++;running=false;cancelAnimationFrame(raf);
  scene.dataset.motion='paused';scene.dataset.tubes='paused';
  toggler.textContent='Ativar animação';toggler.setAttribute('aria-pressed','true');
}
function sync(){if(reduced.matches||userPaused||document.hidden||!inView)stop();else start();}
toggler.addEventListener('click',()=>{if(reduced.matches)return;userPaused=!userPaused;sync();});
function preference(){toggler.disabled=reduced.matches;toggler.title=reduced.matches?'Preferência do sistema: movimento reduzido':'';sync();}
reduced.addEventListener('change',preference);document.addEventListener('visibilitychange',sync);
window.addEventListener('pagehide',()=>{stop();try{tubes?.dispose();}catch{ /* already disposed */ }tubes=null;});
window.addEventListener('pageshow',sync);
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync();},{threshold:.02}).observe(document.body);
preference();
