"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { covered, uncovered } from "./reveal";
import styles from "./liquid.module.css";

const MAX = 48; // blobs the shader can draw
const LIFE = 1500; // ms a blob takes to shrink away
const GAP = 32; // ms between blobs, so MAX is never reached while one is still large
const REST = 900; // a pointer that lies still lets go of its blob, so the loop can stop
const POUR = 1900;
const SWEEP = 2400;
const SIZE = 0.42; // blob radius; every length here is in canvas heights

const VERTEX = `#version 300 es
out vec2 v;
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);v=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0,1);}`;

// Coffee only; the white letters below come through by blending (see the stylesheet).
const FRAGMENT = `#version 300 es
precision highp float;
in vec2 v;out vec4 o;
uniform vec3 b[${MAX}];uniform int n;uniform float t,ar,top,amp;
const vec3 crema=vec3(.89,.78,.65),coffee=vec3(.769,.584,.416),roast=vec3(.541,.353,.22);
void main(){
  vec2 p=vec2(v.x*ar,v.y);
  vec2 q=p+.035*vec2(sin(p.y*7.+t*1.3)+.5*sin(p.y*13.-t),cos(p.x*6.-t*1.1)+.5*cos(p.x*12.+t*1.4));
  float g=0.;
  for(int i=0;i<n;i++){vec2 d=q-b[i].xy;float k=max(0.,1.-dot(d,d)/(b[i].z*b[i].z));g+=k*k*k;}
  float deep=p.y-top-amp*(sin(p.x*5.+t*3.1)+.6*sin(p.x*9.3-t*4.3));
  // a blob near the surface runs into it, like one liquid
  float f=g+clamp(.3+deep*5.,0.,1.);
  float w=fwidth(f)*.8+1e-4,u=fwidth(g)*.8+1e-4;
  vec3 pool=mix(crema,mix(coffee,roast,clamp(deep*.45,0.,.4)),smoothstep(0.,.07,deep));
  vec3 drop=mix(crema,mix(coffee,roast,smoothstep(.7,2.4,g)),smoothstep(.3,.62,g));
  vec3 lit=mix(pool,crema,smoothstep(.3-u,.3+u,g)*.75);
  float a=smoothstep(.3-w,.3+w,f);
  o=vec4(mix(drop,lit,smoothstep(0.,.05,deep))*a,a);
}`;

/** Builds the program, or returns null so the plain letters stay. */
function prepare(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const at = (name: string) => gl.getUniformLocation(program, name);
  return {
    blobs: at("b"),
    count: at("n"),
    time: at("t"),
    ratio: at("ar"),
    top: at("top"),
    amp: at("amp"),
  };
}

/**
 * White letters with coffee in them. `level` (0 to 1) pours them that full once they are seen;
 * without it a single wave runs through. The pointer, over the nearest [data-pool], stirs it.
 * It draws only while something moves.
 */
export function Liquid({
  className = "",
  level,
  children,
}: {
  className?: string;
  level?: number;
  children: ReactNode;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const pool = el.closest<HTMLElement>("[data-pool]") ?? el;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const stop = new AbortController();
    const { signal } = stop;
    const dry = () => {
      el.dataset.dry = ""; // the stylesheet's still version
      delete el.dataset.live;
    };
    if (calm.matches) return dry();
    delete el.dataset.dry;

    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    let gl: WebGL2RenderingContext | null = null;
    let uniforms: ReturnType<typeof prepare> = null;

    // Without `motion` the full letters are already on screen: do not pour them again.
    let began = document.documentElement.classList.contains("motion")
      ? Infinity
      : -Infinity;
    let trail: { x: number; y: number; r: number; born: number }[] = [];
    let head: { x: number; y: number } | null = null;
    let radius = 0;
    let moved = 0;
    let slosh = 0;
    let sweeping = false;
    let onScreen = false;
    let raf = 0;
    let last = 0;

    const drop = (r: number, now: number) => {
      trail.push({ ...head!, r, born: now });
      if (trail.length > MAX - 1) trail.shift();
    };
    const release = (now: number) => {
      // dated back past its growth, so it only shrinks
      if (head && radius > 0.01) drop(radius, now - 150);
      head = null;
      radius = 0;
    };

    const frame = (now: number) => {
      raf = 0;
      if (!gl || !uniforms) return;
      const dt = Math.min(now - last, 100);
      last = now;
      const ar = canvas.clientWidth / canvas.clientHeight;

      const k = Math.min(
        1,
        Math.max(0, (now - began) / (level === undefined ? SWEEP : POUR))
      );
      if (sweeping) {
        head = { x: ar * (1.1 * k - 0.05), y: 0.5 + 0.22 * Math.sin(k * 12) };
        moved = now;
        if (k === 1) sweeping = false;
      }
      if (head && now - moved > REST) release(now);

      trail = trail.filter((blob) => now - blob.born < LIFE);
      if (head) {
        const prev = trail.at(-1);
        const far = !prev || Math.hypot(prev.x - head.x, prev.y - head.y) > 0.07;
        if (far && (!prev || now - prev.born > GAP)) drop(SIZE * 0.85, now);
        // .12 per frame at 60 fps, whatever the screen's rate
        radius += (SIZE - radius) * (1 - 0.88 ** (dt / 16.7));
      }
      const blobs = trail.flatMap(({ x, y, r, born }) => {
        const age = Math.max(0, now - born);
        return [
          x,
          y,
          Math.max(0.001, r * (1 - (age / LIFE) ** 2) * Math.min(1, age / 150)),
        ];
      });
      if (head && radius > 0.01) blobs.push(head.x, head.y, radius);

      slosh *= Math.exp(-dt / 800);
      const wave = level === undefined ? 0 : slosh + 0.05 * (1 - k);
      const full = level === undefined ? -0.5 : -0.2 + (level + 0.2) * (1 - (1 - k) ** 3);

      const scale = Math.min(devicePixelRatio || 1, 2);
      const w = Math.round(canvas.clientWidth * scale);
      const h = Math.round(canvas.clientHeight * scale);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      if (blobs.length) gl.uniform3fv(uniforms.blobs, blobs);
      gl.uniform1i(uniforms.count, blobs.length / 3);
      gl.uniform1f(uniforms.time, now / 1000);
      gl.uniform1f(uniforms.ratio, ar);
      // the letters fill the canvas but for 5% at either edge; a full one is covered whole
      gl.uniform1f(uniforms.top, level === 1 ? 1 - full * 1.1 : 0.05 + (1 - full) * 0.9);
      gl.uniform1f(uniforms.amp, wave);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      el.dataset.live = "";

      const busy = head || trail.length || (began < Infinity && (k < 1 || wave > 0.001));
      if (busy) go();
    };
    const go = () => {
      if (raf || !gl || !onScreen || document.hidden || signal.aborted) return;
      raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (!raf) last = performance.now();
      go();
    };

    // Building the program and its first draw stall for a while, so they come before the first
    // scroll: behind the loader, or once the hero stands still. By the time it is near at the latest.
    const make = () => {
      if (gl || signal.aborted) return;
      gl = canvas.getContext("webgl2");
      uniforms = gl && prepare(gl);
      if (!gl || !uniforms) return stop.abort();
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); // waits for the GPU
      el.append(canvas);
    };

    // The loop ends off screen.
    const near = new IntersectionObserver(
      (entries) => {
        onScreen = entries.at(-1)!.isIntersecting;
        if (!onScreen) return;
        make();
        wake();
      },
      { rootMargin: "40%" }
    );
    near.observe(el);
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && entry.boundingClientRect.bottom > 0) return;
        seen.disconnect();
        if (began === Infinity) {
          began = performance.now();
          sweeping = level === undefined;
        }
        wake();
      },
      { threshold: 0.25 }
    );
    uncovered().then(() => signal.aborted || seen.observe(el));

    const follow = (event: PointerEvent) => {
      const now = performance.now();
      const box = canvas.getBoundingClientRect();
      if (!box.height) return;
      const next = {
        x: (event.clientX - box.left) / box.height,
        y: (event.clientY - box.top) / box.height,
      };
      if (sweeping) {
        sweeping = false;
        release(now);
      }
      if (head)
        slosh = Math.min(
          0.045,
          slosh + Math.hypot(next.x - head.x, next.y - head.y) * 0.02
        );
      head = next;
      moved = now;
      if (event.type === "pointerdown") drop(SIZE * 1.3, now); // a tap is a splash
      wake();
    };
    const leave = () => {
      if (sweeping) return;
      release(performance.now());
      wake();
    };
    pool.addEventListener("pointermove", follow, { signal });
    pool.addEventListener("pointerdown", follow, { signal });
    pool.addEventListener("pointerleave", leave, { signal });
    pool.addEventListener("pointercancel", leave, { signal });
    const redraw = new ResizeObserver(wake);
    redraw.observe(el);
    document.addEventListener("visibilitychange", wake, { signal });
    canvas.addEventListener("webglcontextlost", () => stop.abort(), { signal });
    calm.addEventListener("change", () => stop.abort(), { signal });

    signal.addEventListener("abort", () => {
      cancelAnimationFrame(raf);
      near.disconnect();
      seen.disconnect();
      redraw.disconnect();
      dry();
      canvas.remove();
    });
    let later: ReturnType<typeof setTimeout> | undefined;
    if (covered()) make();
    else later = setTimeout(() => (window.requestIdleCallback ?? setTimeout)(make), 2500);
    return () => {
      clearTimeout(later);
      stop.abort();
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [level]);

  return (
    <span
      ref={ref}
      className={`${styles.liquid} ${className}`}
      style={level === undefined ? undefined : ({ "--level": level } as CSSProperties)}
    >
      {children}
    </span>
  );
}

/** Warm light on the ground of its parent, drawn `reach` of the way to the pointer. */
export function Glow({ reach = 1 }: { reach?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const glow = ref.current!;
    const ground = glow.parentElement!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const move = (event: PointerEvent) => {
      if (calm.matches) return;
      const box = ground.getBoundingClientRect();
      // the stylesheet's transition does the easing
      const x = (event.clientX - box.left - box.width / 2) * reach;
      const y = (event.clientY - box.top - box.height / 2) * reach;
      glow.style.translate = `${x}px ${y}px`;
    };
    ground.addEventListener("pointermove", move);
    return () => ground.removeEventListener("pointermove", move);
  }, [reach]);

  return <div ref={ref} className={styles.glow} aria-hidden="true" />;
}
