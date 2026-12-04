/* ══════════════════════════════════════════════════════════════════
   FONDO DEL HOME — cotas de nivel interactivas (reemplaza al video).
   Un plano topográfico vivo: el cursor (o el dedo) levanta un cerro bajo él
   y cada clic/toque lanza una onda que recorre todo el plano, con un "haz
   láser" naranjo en el frente.

   Se dibuja con la tarjeta gráfica (WebGL), píxel por píxel, así que el costo
   es SIEMPRE el mismo: no depende de cuántos clics hay ni de dónde se hacen.
   El relieve (ruido) se calcula una sola vez y se guarda en dos texturas; en
   cada cuadro sólo se suma lo que se mueve (deriva, cerro y ondas).

   - Sin WebGL: queda el fondo tinta liso del .bg-stage (no se rompe nada).
   - "Reducir movimiento": se dibuja un cuadro quieto y no se anima.
   - Pestaña oculta: el bucle se detiene.
   Archivo autónomo: no depende de main.js ni main.js de él.
   ══════════════════════════════════════════════════════════════════ */
(() => {
const cv = document.getElementById('topo');
if (!cv) return;
const readout = document.getElementById('topo-readout');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const bg = [0x15 / 255, 0x18 / 255, 0x1D / 255];   /* tinta #15181D */
/* ── Parámetros (en px CSS) ── */
const SPEED = 0.32;   /* px/ms del frente de onda */
const WIDTH = 120;    /* ancho del frente */
const R = 170;        /* radio del cerro del cursor */
const SLOTS = 8;      /* ondas simultáneas que el sombreador conoce */
const SC = 2;         /* px CSS por punto del relieve horneado */

/* ── Sombreador: relieve + curvas + onda + anillo, todo por píxel ── */
const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const NOISE = `vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec2 mod289(vec2 x){return x-floor(x*(1./289.))*289.;}
vec3 permute(vec3 x){return mod289(((x*34.)+1.)*x);}
float snoise(vec2 v){
  const vec4 C=vec4(.211324865405187,.366025403784439,-.577350269189626,.024390243902439);
  vec2 i=floor(v+dot(v,C.yy)); vec2 x0=v-i+dot(i,C.xx);
  vec2 i1=(x0.x>x0.y)?vec2(1.,0.):vec2(0.,1.);
  vec4 x12=x0.xyxy+C.xxzz; x12.xy-=i1; i=mod289(i);
  vec3 p=permute(permute(i.y+vec3(0.,i1.y,1.))+i.x+vec3(0.,i1.x,1.));
  vec3 m=max(.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.); m=m*m; m=m*m;
  vec3 x=2.*fract(p*C.www)-1.; vec3 h=abs(x)-.5; vec3 ox=floor(x+.5); vec3 a0=x-ox;
  m*=1.79284291400159-.85373472095314*(a0*a0+h*h);
  vec3 g; g.x=a0.x*x0.x+h.x*x0.y; g.yz=a0.yz*x12.xz+h.yz*x12.yw;
  return 130.*dot(m,g);
}
`;
/* Horneado: guarda el relieve en RGBA8 con 16 bits por valor (alto, bajo).
   El filtrado lineal respeta esa suma, así que la textura se interpola bien. */
const BAKE = `precision highp float;
uniform float uSC, uWhich;
${NOISE}
vec2 pack(float v){float x=clamp((v+1.)*.5,0.,1.)*255.;return vec2(floor(x)/255.,fract(x));}
void main(){
  vec2 q=(gl_FragCoord.xy-.5)*uSC/520.;
  if(uWhich<.5){
    float b=snoise(q)*.35+snoise(q*2.1+vec2(0.,7.))*.14+snoise(q*4.3+vec2(0.,3.))*.042;
    gl_FragColor=vec4(pack(b),pack(snoise(q*1.3+vec2(40.,0.))*.1225));
  } else {
    gl_FragColor=vec4(pack(snoise(q*1.3+vec2(0.,40.))*.1225),0.,1.);
  }
}`;
const FS = `#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform sampler2D uT0, uT1;
uniform vec2 uTS;             /* tamaño de las texturas */
uniform float uSC;
uniform int uN;               /* ondas activas */
uniform float uH, uDpr, uPhase;
uniform vec3 uMouse;          /* x, y, altura del cerro */
uniform vec4 uW[${SLOTS}];    /* x, y, radio, intensidad */
uniform vec3 uBg;
uniform vec2 uOpt;            /* maestras, láser */
float unpack(vec2 c){return (c.x+c.y/255.)*2.-1.;}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uH-gl_FragCoord.y)/uDpr;   /* px CSS, origen arriba a la izquierda */
  vec2 uv=(p/uSC+.5)/uTS;
  vec4 t0=texture2D(uT0,uv), t1=texture2D(uT1,uv);
  float z=unpack(t0.rg)+unpack(t0.ba)*cos(uPhase)+unpack(t1.rg)*sin(uPhase);
  vec2 dm=p-uMouse.xy; float g=exp(-dot(dm,dm)/${(R * R).toFixed(1)});
  z+=g*.3*uMouse.z; float near=g*uMouse.z;
  float lit=0., ring=0.;
  for(int k=0;k<${SLOTS};k++){
    if(k>=uN) break;
    vec4 w=uW[k];
    if(w.w>.001){
      vec2 dw=p-w.xy; float sd=length(dw)-w.z;
      float e=exp(-sd*sd/${(WIDTH * WIDTH).toFixed(1)})*w.w;
      z+=e*.26; lit=max(lit,e);
      float dr=abs(sd)*uDpr;
      if(dr<2.){ /* anillo punteado (haz láser), sólo cerca del frente */
        float s=atan(dw.y,dw.x)*w.z/10.;
        ring=max(ring,(1.-smoothstep(.4,1.4,dr))*step(fract(s),.2)*.45*w.w);
      }
    }
  }
  lit*=uOpt.y; ring*=uOpt.y;
  float f=z/.05, fw=max(fwidth(f),1e-4);
  float dl=abs(fract(f+.5)-.5)/fw;                       /* distancia a la curva, en píxeles */
  float master=uOpt.x*step(mod(floor(f+.5),5.),.5);
  float hw=mix(1.,1.4,master)*uDpr*.5;
  float cov=clamp(hw+.5-dl,0.,1.)*(1.-smoothstep(.2,.45,fw));  /* borde suave y sin muaré */
  float aN=mix(.10+.15*clamp(near,0.,1.),.21+.11*clamp(near*1.6,0.,1.),master);
  float sL=smoothstep(.04,.25,lit);
  float a=mix(aN,.22+.36*clamp(lit,0.,1.),sL)*cov;
  vec3 na=vec3(.949,.416,.106);
  vec3 c=mix(uBg,mix(vec3(1.),na,sL),a);
  gl_FragColor=vec4(mix(c,na,ring),1.);
}`;

let gl = null, prog = null, bake = null, U = {}, BU = {}, tex = [], fb = null, tw = 0, th = 0;
function initGL() {
  gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false });
  if (!gl || !gl.getExtension('OES_standard_derivatives')) return false;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const link = (fs) => { const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); return pr; };
  prog = link(FS); bake = link(BAKE);
  tex = [0, 1].map(() => gl.createTexture()); fb = gl.createFramebuffer(); tw = th = 0;
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  for (const n of ['uH', 'uDpr', 'uPhase', 'uMouse', 'uW', 'uBg', 'uOpt', 'uT0', 'uT1', 'uTS', 'uSC', 'uN']) U[n] = gl.getUniformLocation(prog, n);
  for (const n of ['uSC', 'uWhich']) BU[n] = gl.getUniformLocation(bake, n);
  return true;
}

/* Hornea el relieve si la pantalla creció (no al achicarse: la barra del celular no lo rehace). */
function bakeTerrain(cssW, cssH) {
  const nw = Math.ceil(cssW / SC) + 2, nh = Math.ceil(cssH / SC) + 2;
  if (nw <= tw && nh <= th) return;
  tw = Math.max(nw, tw); th = Math.max(nh, th);
  gl.useProgram(bake); gl.uniform1f(BU.uSC, SC);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, tw, th);
  tex.forEach((t, i) => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.uniform1f(BU.uWhich, i); gl.drawArrays(gl.TRIANGLES, 0, 3);
  });
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.useProgram(prog);
  gl.uniform1i(U.uT0, 0); gl.uniform1i(U.uT1, 1); gl.uniform2f(U.uTS, tw, th); gl.uniform1f(U.uSC, SC);
  gl.viewport(0, 0, cv.width, cv.height);
}

/* ── Mismo relieve en JS, sólo para la lectura de coordenadas (un punto por cuadro) ── */
const m289 = (x) => x - Math.floor(x / 289) * 289;
const perm = (x) => m289((x * 34 + 1) * x);
const fr = (x) => x - Math.floor(x);
function snoise(vx, vy) {
  const s = (vx + vy) * 0.366025403784439; const ix = Math.floor(vx + s), iy = Math.floor(vy + s);
  const t = (ix + iy) * 0.211324865405187; const x0 = vx - ix + t, y0 = vy - iy + t;
  const i1x = x0 > y0 ? 1 : 0, i1y = 1 - i1x;
  const xs = [x0, x0 + 0.211324865405187 - i1x, x0 - 0.577350269189626];
  const ys = [y0, y0 + 0.211324865405187 - i1y, y0 - 0.577350269189626];
  const jx = m289(ix), jy = m289(iy), ox = [0, i1x, 1], oy = [0, i1y, 1];
  let sum = 0;
  for (let c = 0; c < 3; c++) {
    let mm = Math.max(0.5 - (xs[c] * xs[c] + ys[c] * ys[c]), 0); mm *= mm; mm *= mm;
    const p = perm(perm(jy + oy[c]) + jx + ox[c]);
    const x = 2 * fr(p * 0.024390243902439) - 1, h = Math.abs(x) - 0.5, a0 = x - Math.floor(x + 0.5);
    mm *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    sum += mm * (a0 * xs[c] + h * ys[c]);
  }
  return 130 * sum;
}
function heightAt(x, y, now) {
  const qx = x / 520, qy = y / 520;
  let z = snoise(qx, qy) * 0.35 + snoise(qx * 2.1, qy * 2.1 + 7) * 0.14 + snoise(qx * 4.3, qy * 4.3 + 3) * 0.042
    + (snoise(qx * 1.3 + 40, qy * 1.3) * Math.cos(phase) + snoise(qx * 1.3, qy * 1.3 + 40) * Math.sin(phase)) * 0.1225;
  const dx = x - m.sx, dy = y - m.sy; z += Math.exp(-(dx * dx + dy * dy) / (R * R)) * 0.3 * m.lift;
  for (const w of waves) { const sd = Math.hypot(x - w.x, y - w.y) - (now - w.t0) * SPEED; z += Math.exp(-sd * sd / (WIDTH * WIDTH)) * w.amp * 0.26; }
  return z;
}

/* ── Estado ── */
const waves = [];     /* { x, y, t0, life, amp, kill } */
const WU = new Float32Array(SLOTS * 4);
const m = { x: 0, y: 0, sx: 0, sy: 0, px: 0, py: 0, vel: 0, lift: 0, on: false };
let phase = 0, W = 0, H = 0, dpr = 1;

function draw(now) {
  WU.fill(0);
  gl.uniform1i(U.uN, Math.min(SLOTS, waves.length));
  for (let k = 0; k < waves.length && k < SLOTS; k++) {
    const w = waves[k]; WU[k * 4] = w.x; WU[k * 4 + 1] = w.y; WU[k * 4 + 2] = (now - w.t0) * SPEED; WU[k * 4 + 3] = w.amp;
  }
  gl.uniform1f(U.uH, cv.height); gl.uniform1f(U.uDpr, dpr); gl.uniform1f(U.uPhase, phase);
  gl.uniform3f(U.uMouse, m.sx, m.sy, m.lift); gl.uniform4fv(U.uW, WU);
  gl.uniform3f(U.uBg, bg[0], bg[1], bg[2]); gl.uniform2f(U.uOpt, 1, 1);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

/* Lectura de coordenadas tipo CAD (sólo escritorio, ver CSS): toca el DOM
   únicamente cuando el texto cambia. */
let lastRead = '';
function hud(now) {
  if (!readout) return;
  let txt = '';
  if (m.on) {
    const z = heightAt(m.x, m.y, now) * 100 + 500;
    txt = `X ${String(Math.round(m.x)).padStart(4, '0')}  Y ${String(Math.round(m.y)).padStart(4, '0')}\nZ ${z.toFixed(1)} m.s.n.m.`;
  }
  if (txt !== lastRead) { readout.textContent = txt; lastRead = txt; }
}

/* ── Bucle ── */
let lastT = 0, running = false;
function frame(now) {
  const dt = lastT ? Math.min(40, now - lastT) : 16; lastT = now;
  phase += dt * 0.00006;                                   /* deriva lenta del terreno */
  /* cursor con inercia + velocidad suavizada → el cerro sube y baja sin saltos */
  const ease = 1 - Math.exp(-dt / 90);
  m.sx += (m.x - m.sx) * ease; m.sy += (m.y - m.sy) * ease;
  const inst = Math.hypot(m.sx - m.px, m.sy - m.py) / dt; m.px = m.sx; m.py = m.sy;
  m.vel += (inst - m.vel) * (1 - Math.exp(-dt / 250));
  const target = m.on ? Math.min(1, 0.35 + m.vel * 0.9) : 0;
  m.lift += (target - m.lift) * (1 - Math.exp(-dt / 320));
  for (let k = waves.length - 1; k >= 0; k--) {
    const w = waves[k], age = now - w.t0, p = age / w.life;
    /* las ondas sobrantes no desaparecen de golpe: se apagan en 400 ms */
    const fadeOut = w.kill ? Math.max(0, 1 - (now - w.kill) / 400) : 1;
    if (p >= 1 || fadeOut <= 0) { waves.splice(k, 1); continue; }
    w.amp = Math.min(1, age / 180) * (1 - p) * (1 - p) * fadeOut;
  }
  draw(now);
  hud(now);
  if (!document.hidden && !gl.isContextLost()) requestAnimationFrame(frame); else running = false;
}
function start() { if (running || reduce || !gl) return; running = true; lastT = 0; requestAnimationFrame(frame); }

function resize() {
  W = innerWidth; H = innerHeight;
  /* hasta 2x y nunca más que una pantalla 4K (~8,3 millones de píxeles):
     en monitores 5K se dibuja a ~1,5x y sobra margen para ir fluido */
  dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(8.3e6 / (W * H)));
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  gl.viewport(0, 0, cv.width, cv.height);
  /* se hornea para el alto de la pantalla completa: la barra del navegador
     del celular cambia el alto a cada rato y eso no debe rehacer el relieve */
  bakeTerrain(W, Math.max(H, screen.height || H));
  if (reduce) draw(performance.now());
}

/* ── Entrada ──
   Se escucha en toda la ventana (el canvas queda detrás del menú): el
   terreno reacciona también bajo los botones, y tocar un botón lanza la onda
   desde ahí sin impedir que el enlace funcione (listeners pasivos). */
function pulse(x, y) {
  /* vive lo justo para salir por la esquina más lejana */
  const far = Math.max(Math.hypot(x, y), Math.hypot(W - x, y), Math.hypot(x, H - y), Math.hypot(W - x, H - y));
  const now = performance.now();
  waves.push({ x, y, t0: now, life: (far + WIDTH * 2) / SPEED, amp: 0, kill: 0 });
  const live = waves.filter((w) => !w.kill);
  for (let k = 0; k < live.length - 4; k++) live[k].kill = now;
  while (waves.length > SLOTS) waves.shift();
  start();
}
function point(e) { m.x = e.clientX; m.y = e.clientY; if (!m.on) { m.sx = m.px = m.x; m.sy = m.py = m.y; m.on = true; } }

let ok = false;
try { ok = initGL(); } catch (err) { ok = false; }
if (!ok) { gl = null; cv.remove(); return; }   /* sin WebGL: fondo tinta liso */
document.body.classList.add('has-topo');

addEventListener('resize', resize);
document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); running = false; });
cv.addEventListener('webglcontextrestored', () => { initGL(); resize(); start(); });
if (!reduce) {
  addEventListener('pointermove', point, { passive: true });
  addEventListener('pointerdown', (e) => { point(e); pulse(e.clientX, e.clientY); }, { passive: true });
  addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') setTimeout(() => { m.on = false; }, 700); }, { passive: true });
  addEventListener('pointercancel', () => { m.on = false; }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => { m.on = false; });
}
/* Al volver con "atrás" (bfcache) el bucle puede estar detenido. */
addEventListener('pageshow', () => start());

resize();
if (!reduce) { start(); setTimeout(() => pulse(W / 2, H * 0.6), 700); }
})();
