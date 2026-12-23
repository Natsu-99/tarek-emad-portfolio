"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { formations, particleTiers } from "@/lib/config";

const vertex = `
precision highp float;
attribute vec4 a_seed;
uniform vec2 u_resolution;
uniform vec2 u_camera;
uniform float u_time;
uniform float u_dpr;
uniform float u_density;
uniform float u_pointcap;
uniform vec3 u_form;
uniform float u_scene;
uniform float u_burst;
uniform float u_breathe;
varying float v_alpha;
varying float v_depth;
uniform float u_rise;
uniform float u_pulse;
uniform float u_read;
void main(){
  float t=u_time;
  float depth=a_seed.z;
  float turn=a_seed.x*6.2831853+t*(.02+.024*depth)+u_form.y;
  float r=pow(a_seed.y,.82);
  float spiral=turn+r*2.7+depth*.58;
  float spread=u_form.x;
  float strand=sin(3.0*spiral+4.0*r+u_scene+t*.085);
  float ax=cos(spiral)*r;
  float ay=sin(spiral)*r;
  float loose=smoothstep(.65,1.0,a_seed.w);
  vec2 p=vec2(ax*1.04,ay*(.30+.40*loose)+.064*strand);
  p.y+=.12*sin(3.3*p.x+u_scene*1.2+depth*1.4+t*.13)+.03*cos(10.*p.x+turn+t*.18);
  p*=spread/(1.19-.39*depth);
  p.x+=u_form.z;
  p.y+=u_read*.57+.045;
  p-=u_camera*vec2(.045+depth*depth*.41,.025+depth*depth*.24);
  float wind=sin(p.x*7.+turn+t*1.7)*u_breathe;
  p.y+=wind*.19+u_breathe*(.09+depth*.08);
  p.x+=wind*.095;
  p*=1.0+.13*u_burst+.012*u_pulse;
  if(u_resolution.x/u_resolution.y<.75) p.x*=1.35;
  // Peripheral rays bend more on the near plane. Keep the central cloud dense.
  float edge=min(dot(p,p),2.4);
  p*=1.0+edge*(.16+.085*depth);
  p.y+=.055*p.x*p.x*(p.y+.3);
  float rise=clamp((u_rise-.22*a_seed.w)/.78,0.,1.);
  p.y=mix(-1.14-depth*.25,p.y,1.-pow(1.-rise,3.));
  gl_Position=vec4(p,0.,1.);
  float size=(1.12+1.78*depth*depth+.44*loose)*(u_resolution.x<768.0?.76:1.);
  // Only the nearest sparks need space for a wide halo.
  float nearGlow=smoothstep(.80,1.,depth);
  gl_PointSize=min(size*u_dpr*(1.+.08*u_pulse)*(1.+1.25*nearGlow),u_pointcap);
  v_alpha=(.45+depth*.88)*(.84+.16*strand)*(1.+u_burst*.66+u_breathe*.16+.2*u_pulse)*u_density;
  v_alpha*=1.-smoothstep(.59,1.22,abs(p.x))*.8;
  v_depth=depth;
}`;
const fragment = `
precision mediump float;
varying float v_alpha;
varying float v_depth;
void main(){
  vec2 point=gl_PointCoord-.5;
  float nearGlow=smoothstep(.80,1.,v_depth);
  float radius2=dot(point,point);
  float core=exp(-radius2*mix(12.,66.,nearGlow));
  float halo=.14*nearGlow*exp(-radius2*10.);
  float alpha=(core+halo)*v_alpha;
  vec3 ember=mix(vec3(.75,.155,.035),vec3(1.,.64,.36),v_depth*v_depth);
  ember.b+=max(0.,-point.x)*.22;
  gl_FragColor=vec4(ember*alpha,alpha);
}`;

const readingPage = () => !!document.querySelector('.experience:is([data-route="/about"],[data-route="case"])');
const sceneForRoute = (route: string, scene: number) => route === "/" ? scene : route === "/work" ? 1 : route === "/about" ? 2 : 0;

export function Particles() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const path = usePathname();
  const route = useRef(path);
  const scene = useRef(0);
  useEffect(() => { route.current = path.startsWith("/work") ? "/work" : path; window.dispatchEvent(new Event("portfolio:route")); }, [path]);
  useEffect(() => {
    const el = canvas.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const gl = el.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power", preserveDrawingBuffer: false });
    const startFallback = () => fallback(el, motion, () => route.current, () => scene.current);
    if (!gl) return startFallback();
    const seeds = new Float32Array(particleTiers.high * 4);
    let seed = 104729;
    for (let i = 0; i < seeds.length; i++) { seed = (seed * 16807) % 2147483647; seeds[i] = seed / 2147483647; }
    let program: WebGLProgram | null = null, vs: WebGLShader | null = null, fs: WebGLShader | null = null, buffer: WebGLBuffer | null = null;
    let uniforms: Record<string, WebGLUniformLocation | null> = {};
    const dispose = () => { gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.deleteShader(vs); gl.deleteShader(fs); };
    const initialize = () => {
      const compile = (type: number, source: string) => {
        const shader = gl.createShader(type);
        if (!shader) return null;
        gl.shaderSource(shader, source); gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { gl.deleteShader(shader); return null; }
        return shader;
      };
      vs = compile(gl.VERTEX_SHADER, vertex); fs = compile(gl.FRAGMENT_SHADER, fragment);
      if (!vs || !fs) { dispose(); return false; }
      program = gl.createProgram();
      if (!program) { dispose(); return false; }
      gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { dispose(); return false; }
      gl.useProgram(program);
      buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
      const attr = gl.getAttribLocation(program, "a_seed"); gl.enableVertexAttribArray(attr); gl.vertexAttribPointer(attr, 4, gl.FLOAT, false, 0, 0);
      uniforms = Object.fromEntries(["u_resolution", "u_camera", "u_time", "u_dpr", "u_density", "u_pointcap", "u_form", "u_scene", "u_burst", "u_breathe", "u_rise", "u_pulse", "u_read"].map(n => [n, gl.getUniformLocation(program!, n)]));
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(5 / 255, 5 / 255, 5 / 255, 1);
      return true;
    };
    if (!initialize()) return startFallback();
    const cores = navigator.hardwareConcurrency || 4;
    const initialCount = () => motion.matches ? particleTiers.low : innerWidth < 768 ? (cores <= 4 ? particleTiers.low : particleTiers.mobile) : cores <= 4 ? particleTiers.medium : particleTiers.high;
    let readingPageActive = readingPage(), idle = false;
    const routeCount = () => readingPageActive && !idle ? particleTiers.low : route.current === "/work" ? Math.min(initialCount(), idle ? particleTiers.medium : particleTiers.mobile) : initialCount();
    let count: number = routeCount();
    const pointCap = (gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE) as Float32Array)[1];
    let dpr = 1, qualityScale = 1, frame = 0, previous = 0, elapsed = 0, samples = 0, cost = 0, frames = 0;
    let mx = 0, my = 0, x = 0, y = 0, idleBlend = 0, sceneValue = 0, burst = 0, breath = 0, breathTarget = 0;
    let entered = document.documentElement.dataset.entered === "true" || !document.querySelector(".round4-boot"), rise = entered ? 1 : 0, pulse = 0, reading = 0;
    let fallbackCleanup: (() => void) | undefined;
    const current = { ...(formations[route.current] || formations["/"]) };
    const resize = () => {
      count = Math.min(count, initialCount());
      dpr = Math.min(devicePixelRatio || 1, innerWidth < 768 ? 1.5 : 1.25) * qualityScale;
      el.width = Math.round(innerWidth * dpr); el.height = Math.round(innerHeight * dpr); gl.viewport(0, 0, el.width, el.height);
    };
    const pointer = (event: PointerEvent) => { mx = event.clientX / innerWidth * 2 - 1; my = -(event.clientY / innerHeight * 2 - 1); };
    const render = (now: number) => {
      if (document.hidden || gl.isContextLost() || fallbackCleanup) return;
      const delta = previous ? Math.min(now - previous, 100) : 16.67;
      previous = now;
      if (!motion.matches) elapsed += delta * 0.001;
      const sceneTarget = idle ? 1 + Math.sin(elapsed * 0.19) : sceneForRoute(route.current, scene.current);
      rise = motion.matches ? 1 : Math.min(1, rise + delta / 1170);
      burst *= Math.exp(-delta / 420); pulse *= Math.exp(-delta / 160);
      breath += (breathTarget - breath) * (1 - Math.exp(-delta / 235));
      const target = formations[route.current] || formations["/"];
      const formEase = motion.matches ? 1 : 1 - Math.exp(-delta / 240);
      sceneValue += (sceneTarget - sceneValue) * (motion.matches ? 1 : 1 - Math.exp(-delta / 280));
      current.spread += (target.spread - current.spread) * formEase;
      current.twist += (target.twist - current.twist) * formEase;
      current.focus += (target.focus - current.focus) * formEase;
      idleBlend += ((idle ? 1 : 0) - idleBlend) * (1 - Math.exp(-delta / 1600));
      const orbitX = Math.sin(elapsed * 0.16) * 1.12, orbitY = Math.cos(elapsed * 0.12) * 0.52;
      const cameraX = motion.matches ? 0 : mx * (1 - idleBlend) + orbitX * idleBlend + Math.sin(elapsed * 0.055) * 0.055;
      const cameraY = motion.matches ? 0 : my * (1 - idleBlend) + orbitY * idleBlend;
      const cameraEase = motion.matches ? 1 : 1 - Math.exp(-delta / 145);
      x += (cameraX - x) * cameraEase; y += (cameraY - y) * cameraEase;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uniforms.u_resolution, innerWidth, innerHeight); gl.uniform2f(uniforms.u_camera, x, y);
      gl.uniform1f(uniforms.u_scene, sceneValue); gl.uniform1f(uniforms.u_time, elapsed); gl.uniform1f(uniforms.u_dpr, dpr);
      gl.uniform1f(uniforms.u_density, Math.min(4.8, Math.sqrt(particleTiers.high / count) * (route.current === "/work" ? .96 : 1.48))); gl.uniform1f(uniforms.u_pointcap, pointCap);
      gl.uniform1f(uniforms.u_rise, rise); gl.uniform1f(uniforms.u_pulse, pulse);
      gl.uniform1f(uniforms.u_read, route.current === "/about" ? reading : 0);
      gl.uniform1f(uniforms.u_burst, burst); gl.uniform1f(uniforms.u_breathe, breath);
      gl.uniform3f(uniforms.u_form, current.spread, current.twist, current.focus); gl.drawArrays(gl.POINTS, 0, count);
      // Whole-frame timing catches GPU pressure as well as CPU work. Ignore boot spikes.
      if (elapsed > 2) {
        samples++; cost += delta;
        if (cost >= 1800 && samples > 16) {
          if (cost / samples > 29) {
            if (count > particleTiers.low) count = Math.max(particleTiers.low, Math.floor(count * .72));
            else if (qualityScale > .7 && cost / samples > 36) { qualityScale = Math.max(.7, qualityScale * .85); resize(); }
          }
          samples = 0; cost = 0;
        }
      }
      frames++;
      el.dataset.frames = String(frames);
      if (frames % 8 === 1 || motion.matches) {
        el.dataset.particles = String(count); el.dataset.renderer = "webgl"; el.dataset.scene = sceneValue.toFixed(2);
        el.dataset.cameraX = (x * innerWidth * .227).toFixed(1); el.dataset.cameraY = (y * innerHeight * .1325).toFixed(1);
        el.dataset.idle = String(idle); el.dataset.lens = "barrel-0.16-0.245"; el.dataset.dpr = dpr.toFixed(2);
        el.dataset.breathe = breath.toFixed(2); el.dataset.burst = burst.toFixed(2);
      }
      if (!motion.matches && (!readingPageActive || idle)) frame = requestAnimationFrame(render);
    };
    const start = () => { cancelAnimationFrame(frame); previous = 0; if (entered && !document.hidden && !fallbackCleanup) frame = requestAnimationFrame(render); };
    const visibility = () => { cancelAnimationFrame(frame); if (!document.hidden) start(); };
    const resizeAndDraw = () => { resize(); start(); };
    const sceneChange = (event: Event) => { scene.current = Math.max(0, Math.min(2, Number((event as CustomEvent<number>).detail) || 0)); if (motion.matches) start(); };
    const idleChange = (event: Event) => { idle = Boolean((event as CustomEvent<boolean>).detail); count = routeCount(); start(); };
    const routeChange = () => { readingPageActive = readingPage(); count = routeCount(); start(); };
    const entryBloom = () => { entered = true; burst = 1; rise = 0; start(); };
    const beat = (event: Event) => {
      const n = (event as CustomEvent<number>).detail;
      pulse = n % 4 === 0 ? 1 : .62;
      if (!n && rise < 1) burst = 1;
    };
    const scroll = (event: Event) => { reading = Number((event as CustomEvent<number>).detail) || 0; };
    const breathe = (event: Event) => { breathTarget = Math.max(0, Math.min(2, Number((event as CustomEvent<number>).detail) || 0)); };
    const motionChange = () => { count = Math.min(count, initialCount()); start(); };
    const lost = (event: Event) => { event.preventDefault(); cancelAnimationFrame(frame); el.dataset.renderer = "context-lost"; };
    const restored = () => {
      // Context restoration invalidates every previous shader and buffer.
      program = null; vs = null; fs = null; buffer = null;
      if (!initialize()) { fallbackCleanup = startFallback(); return; }
      resize(); start();
    };
    resize();
    // Submit the first draw while the black gate is still opaque. This warms
    // up the WebGL pipeline without animating a hidden full-screen canvas.
    if (!entered) { render(performance.now()); cancelAnimationFrame(frame); previous = 0; rise = 0; }
    start();
    window.addEventListener("portfolio:scene", sceneChange); window.addEventListener("portfolio:idle", idleChange);
    window.addEventListener("portfolio:beat", beat); window.addEventListener("portfolio:reading-scroll", scroll);
      window.addEventListener("portfolio:entry-bloom", entryBloom); window.addEventListener("portfolio:breathe", breathe);
    window.addEventListener("resize", resizeAndDraw); window.addEventListener("pointermove", pointer, { passive: true });
    document.addEventListener("visibilitychange", visibility); window.addEventListener("portfolio:route", routeChange); motion.addEventListener("change", motionChange);
    el.addEventListener("webglcontextlost", lost); el.addEventListener("webglcontextrestored", restored);
    return () => {
      cancelAnimationFrame(frame); fallbackCleanup?.(); dispose();
      window.removeEventListener("portfolio:scene", sceneChange); window.removeEventListener("portfolio:idle", idleChange);
      window.removeEventListener("portfolio:beat", beat); window.removeEventListener("portfolio:reading-scroll", scroll);
      window.removeEventListener("portfolio:entry-bloom", entryBloom); window.removeEventListener("portfolio:breathe", breathe);
      window.removeEventListener("resize", resizeAndDraw); window.removeEventListener("pointermove", pointer); document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("portfolio:route", routeChange); motion.removeEventListener("change", motionChange);
      el.removeEventListener("webglcontextlost", lost); el.removeEventListener("webglcontextrestored", restored);
    };
  }, []);
  return <canvas ref={canvas} className="particle-stage" aria-hidden="true" data-testid="particle-stage" />;
}

function fallback(el: HTMLCanvasElement, motion: MediaQueryList, getRoute: () => string, getScene: () => number) {
  // A fresh canvas also covers shader compilation failure after WebGL was created.
  const replacement = document.createElement("canvas");
  replacement.className = el.className; replacement.setAttribute("aria-hidden", "true");
  el.insertAdjacentElement("afterend", replacement); el.style.display = "none";
  el.dataset.renderer = "canvas2d"; el.dataset.particles = String(particleTiers.fallback);
  const ctx = replacement.getContext("2d");
  if (!ctx) return () => { replacement.remove(); el.style.display = ""; };
  const points = Array.from({ length: particleTiers.fallback }, () => [Math.random(), Math.random(), Math.random()]);
  let frame = 0, previous = 0, time = 0, idle = false, idleBlend = 0, mx = 0, my = 0, x = 0, y = 0, sceneValue = 0, frames = 0, fallbackScene = getScene();
  const current = { ...(formations[getRoute()] || formations["/"]) };
  const resize = () => { replacement.width = innerWidth; replacement.height = innerHeight; };
  const draw = (now: number) => {
    if (document.hidden) return;
    const delta = previous ? Math.min(100, now - previous) : 16.67; previous = now;
    if (!motion.matches) time += delta / 1000;
    const ease = motion.matches ? 1 : 1 - Math.exp(-delta / 430);
    const target = formations[getRoute()] || formations["/"];
    current.spread += (target.spread - current.spread) * ease; current.twist += (target.twist - current.twist) * ease; current.focus += (target.focus - current.focus) * ease;
    sceneValue += (sceneForRoute(getRoute(), fallbackScene) - sceneValue) * ease;
    idleBlend += ((idle ? 1 : 0) - idleBlend) * (1 - Math.exp(-delta / 1600));
    const cameraEase = motion.matches ? 1 : 1 - Math.exp(-delta / 145);
    x += ((motion.matches ? 0 : mx * (1 - idleBlend) + Math.sin(time * .16) * 1.12 * idleBlend) - x) * cameraEase;
    y += ((motion.matches ? 0 : my * (1 - idleBlend) + Math.cos(time * .12) * .52 * idleBlend) - y) * cameraEase;
    ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = "#050505"; ctx.fillRect(0, 0, innerWidth, innerHeight);
    ctx.globalCompositeOperation = "lighter";
    const aspect = innerWidth / innerHeight;
    const ringWeight = Math.max(0, 1 - Math.abs(sceneValue - 1)), helixWeight = Math.max(0, sceneValue - 1);
    for (let i = 0; i < points.length; i++) {
      const [a, b, z] = points[i], turn = a * Math.PI * 2 + time * .024 + current.twist + z * .65, radius = Math.pow(b, .66);
      const cx = Math.cos(turn) * radius * 1.3, cy = Math.sin(turn) * radius * .49;
      const cloudX = cx * .91 + cy * .42, cloudY = -cx * .42 + cy * .91;
      const ringRadius = .44 + b * b * .39;
      let px = cloudX * (1 - ringWeight) + Math.cos(turn) * ringRadius * ringWeight;
      let py = cloudY * (1 - ringWeight) + Math.sin(turn) * ringRadius * .79 * ringWeight;
      px = px * (1 - helixWeight) + (Math.sin((z * 2 - 1) * 5.7 + (a > .5 ? Math.PI : 0) + time * .12) * (.25 + radius * .13) + (b - .5) * .24) * helixWeight;
      py = py * (1 - helixWeight) + (z * 2 - 1) * 1.13 * helixWeight;
      const perspective = 1 / (1.21 - z * .4);
      px = (px * current.spread + current.focus) * perspective - x * (.026 + z * z * .255);
      py = py * current.spread * perspective - y * (.018 + z * z * .2);
      py = py * .34 - .27; if (aspect < .7) px *= 1.35;
      const lens = 1 + Math.min(px * px + py * py, 2.4) * (.16 + .085 * z);
      const sx = (px * lens + 1) * innerWidth * .5, sy = (1 - py * lens) * innerHeight * .5;
      ctx.fillStyle = `rgba(255,77,28,${.16 + z * .5})`; ctx.beginPath(); ctx.arc(sx, sy, .7 + z * 1.4, 0, Math.PI * 2); ctx.fill();
    }
    frames++; el.dataset.frames = String(frames); el.dataset.cameraX = (x * innerWidth * .14).toFixed(1); el.dataset.cameraY = (y * innerHeight * .109).toFixed(1); el.dataset.scene = sceneValue.toFixed(2); el.dataset.idle = String(idle); el.dataset.lens = "barrel-0.16-0.245";
    if (!motion.matches && (idle || !readingPage())) frame = requestAnimationFrame(draw);
  };
  const start = () => { cancelAnimationFrame(frame); previous = 0; if (!document.hidden) frame = requestAnimationFrame(draw); };
  const resizeAndDraw = () => { resize(); start(); };
  const pointer = (event: PointerEvent) => { mx = event.clientX / innerWidth * 2 - 1; my = -(event.clientY / innerHeight * 2 - 1); };
  const sceneChange = (event: Event) => {
    if (event.type === "portfolio:scene") fallbackScene = Math.max(0, Math.min(2, Number((event as CustomEvent<number>).detail) || 0));
    if (motion.matches || event.type === "portfolio:route") start();
  };
  const idleChange = (event: Event) => { idle = Boolean((event as CustomEvent<boolean>).detail); start(); };
  resize(); start(); window.addEventListener("resize", resizeAndDraw); document.addEventListener("visibilitychange", start); motion.addEventListener("change", start);
  window.addEventListener("portfolio:scene", sceneChange); window.addEventListener("portfolio:route", sceneChange); window.addEventListener("portfolio:idle", idleChange); window.addEventListener("pointermove", pointer, { passive: true });
  return () => { cancelAnimationFrame(frame); replacement.remove(); el.style.display = ""; window.removeEventListener("resize", resizeAndDraw); document.removeEventListener("visibilitychange", start); motion.removeEventListener("change", start); window.removeEventListener("portfolio:scene", sceneChange); window.removeEventListener("portfolio:route", sceneChange); window.removeEventListener("portfolio:idle", idleChange); window.removeEventListener("pointermove", pointer); };
}
