"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import styles from "./hero.module.css";

const MAX = 64; // blobs the shader can draw
const LIFE = 1700; // ms a blob takes to shrink away
const GAP = 27; // ms between blobs, so MAX is never reached while one is still large
const SWEEP = 2300;
const IDLE = 5500;

const VERTEX = `#version 300 es
out vec2 v;
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);v=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0,1);}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 v;out vec4 o;
uniform sampler2D toon,me;uniform vec3 b[${MAX}];uniform int n;uniform float t,ar;
void main(){
  vec2 p=vec2(v.x*ar,v.y);
  p+=.016*vec2(sin(p.y*17.+t*1.3)+.5*sin(p.y*31.-t),cos(p.x*15.-t*1.1)+.5*cos(p.x*29.+t*1.4));
  float f=0.;
  for(int i=0;i<n;i++){vec2 d=p-b[i].xy;float k=max(0.,1.-dot(d,d)/(b[i].z*b[i].z));f+=k*k*k;}
  float w=fwidth(f)*.8+1e-4;
  // the bias keeps the scaled-down texture as sharp as the browser's own image
  o=mix(texture(toon,v,-.5),texture(me,v,-.5),smoothstep(.3-w,.3+w,f));
}`;

type Blob = { x: number; y: number; r: number; born: number; grows: boolean };

/** Builds the program and textures, or returns null so the plain cartoon stays. */
function prepare(gl: WebGL2RenderingContext, toon: TexImageSource, me: TexImageSource, ar: number) {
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

  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  [toon, me].forEach((image, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  });
  if (gl.getError()) return null; // e.g. an upload larger than this device allows

  const at = (name: string) => gl.getUniformLocation(program, name);
  gl.uniform1i(at("toon"), 0);
  gl.uniform1i(at("me"), 1);
  gl.uniform1f(at("ar"), ar);
  return { blobs: at("b"), count: at("n"), time: at("t") };
}

/** Cartoon portrait; liquid blobs follow the pointer and show the photo through it. */
export function Portrait({
  className,
  cartoon,
  photo,
  width,
  height,
  fallback,
}: {
  className: string;
  cartoon: string;
  photo: string;
  width: number;
  height: number;
  /** Takes over both faces if either of these two fails to load. */
  fallback: { cartoon: string; photo: string; width: number; height: number };
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const face = ref.current!;
    const entrance = face.parentElement!;
    const hero = face.closest("header")!;
    let ar = width / height;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    // Made here, not in JSX: a released context cannot be used again if the effect re-runs.
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    const gl = canvas.getContext("webgl2", { premultipliedAlpha: true, alpha: true });
    const stop = new AbortController();
    const { signal } = stop;

    // The faces stay hidden until both have loaded, so a swap to the bundled pair is never seen.
    const toons = hero.querySelectorAll<HTMLImageElement>("img[data-cartoon]");
    const toon = face.querySelector("img")!;
    const me = new window.Image();
    me.src = photo;
    const both = () => Promise.all([toon.decode(), me.decode()]);
    const pair = both().catch((error) => {
      if (signal.aborted) throw error;
      ar = fallback.width / fallback.height;
      entrance.style.aspectRatio = `${fallback.width}/${fallback.height}`;
      toons.forEach((img) => (img.src = fallback.cartoon));
      me.src = fallback.photo;
      return both();
    });
    const fit = (gl: WebGL2RenderingContext) => {
      const scale = Math.min(devicePixelRatio || 1, 2);
      const w = Math.round(face.clientWidth * scale);
      const h = Math.round(face.clientHeight * scale);
      if (canvas.width === w && canvas.height === h) return false;
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      return true;
    };

    // Building the program and its first draw stall for a while: done here if the loader hides it.
    let uniforms: ReturnType<typeof prepare> | undefined;
    const warm = pair.then(() => {
      if (!gl || signal.aborted || !document.documentElement.classList.contains("loading")) return;
      uniforms = prepare(gl, toon, me, ar);
      if (!uniforms) return;
      fit(gl);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); // waits for the GPU
    });
    warm.catch(() => {}); // handled where it is awaited
    // the loader and the entrance wait for this (see reveal.tsx)
    const stage = face.closest<HTMLElement & { ready?: Promise<unknown> }>("[data-reveal]")!;
    stage.ready = warm;
    const loaded = () => {
      if (signal.aborted) return;
      toons.forEach((img) => img.parentElement!.setAttribute("data-loaded", ""));
    };
    pair.then(loaded, loaded);

    const start = async (gl: WebGL2RenderingContext) => {
      // Without the loader, building the program waits until the portrait stands still.
      const settled = new Promise<void>((resolve) => {
        const check = () => {
          if ([entrance, face].every((el) => getComputedStyle(el).opacity === "1")) resolve();
        };
        entrance.addEventListener("transitionend", check, { signal });
        check();
      });
      await Promise.all([warm, settled]);
      if (signal.aborted) return;
      if (uniforms === undefined) uniforms = prepare(gl, toon, me, ar);
      if (!uniforms) return;
      const { blobs: blobsAt, count, time } = uniforms;

      let trail: Blob[] = [];
      let head: { x: number; y: number } | null = null;
      // where the pointer is on screen; the portrait moves under it (parallax, scroll)
      let pointer: { x: number; y: number } | null = null;
      let headRadius = 0;
      let idleSince = performance.now();
      let sweep = calm.matches ? null : idleSince + 400;
      let onScreen = false;
      let raf = 0;
      let last = 0;
      let dirty = true;

      const add = (blob: Blob) => {
        trail.push(blob);
        if (trail.length > MAX - 1) trail.shift();
      };
      // The blob under the pointer shrinks away like the rest instead of vanishing.
      const release = (now: number) => {
        if (head) add({ ...head, r: headRadius, born: now, grows: false });
        head = pointer = null;
        headRadius = 0;
        idleSince = now;
      };

      const under = (at: { x: number; y: number }) => {
        const box = face.getBoundingClientRect();
        return { x: ((at.x - box.left) / box.width) * ar, y: (at.y - box.top) / box.height };
      };

      const frame = (now: number) => {
        raf = 0;
        if (pointer) {
          hero.dispatchEvent(new CustomEvent("hero:tick", { detail: now }));
          head = under(pointer);
        }
        if (sweep !== null) {
          const k = (now - sweep) / SWEEP;
          if (k >= 1) {
            sweep = null;
            release(now);
          } else if (k >= 0) {
            head = { x: ar * (0.2 + 0.56 * k), y: 0.4 + 0.13 * Math.sin(k * 9.5) };
          }
        }
        trail = trail.filter((blob) => now - blob.born < LIFE);
        if (head) {
          const prev = trail.at(-1);
          const moved = !prev || Math.hypot(prev.x - head.x, prev.y - head.y) > 0.03;
          if (moved && (!prev || now - prev.born > GAP)) {
            add({ ...head, r: 0.15, born: now, grows: true });
          }
          // .12 per frame at 60 fps, whatever the screen's rate
          headRadius += (0.17 - headRadius) * (1 - 0.88 ** (Math.min(now - last, 100) / 16.7));
        }
        last = now;

        const blobs = trail.flatMap(({ x, y, r, born, grows }) => {
          const age = Math.max(0, now - born);
          const size = r * (1 - (age / LIFE) ** 2) * (grows ? Math.min(1, age / 150) : 1);
          return [x, y, Math.max(0.001, size)];
        });
        if (head && headRadius > 0.01) blobs.push(head.x, head.y, headRadius);

        if (fit(gl)) dirty = true;
        if (blobs.length || dirty) {
          if (blobs.length) gl.uniform3fv(blobsAt, blobs);
          gl.uniform1i(count, blobs.length / 3);
          gl.uniform1f(time, calm.matches ? 0 : now / 1000);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          face.setAttribute("data-live", "");
          dirty = blobs.length > 0; // one more pass clears the last blob
        }

        if (!calm.matches && !head && !trail.length && sweep === null) {
          if (now - idleSince > IDLE) sweep = now;
        }
        go();
      };
      const go = () => {
        if (!raf && onScreen && !document.hidden && !signal.aborted) {
          raf = requestAnimationFrame(frame);
        }
      };

      const follow = (event: PointerEvent) => {
        const now = performance.now();
        if (sweep !== null) release(now);
        sweep = null;
        idleSince = now;
        pointer = { x: event.clientX, y: event.clientY };
        head = under(pointer);
      };
      const leave = () => {
        if (sweep === null) release(performance.now());
      };
      hero.addEventListener("pointermove", follow, { signal });
      hero.addEventListener("pointerdown", follow, { signal });
      hero.addEventListener("pointerleave", leave, { signal });
      hero.addEventListener("pointercancel", leave, { signal });
      hero.addEventListener("pointerup", (e) => e.pointerType !== "mouse" && leave(), { signal });
      document.addEventListener("visibilitychange", go, { signal });
      canvas.addEventListener(
        "webglcontextlost",
        () => {
          face.removeAttribute("data-live");
          stop.abort();
        },
        { signal }
      );
      const seen = new IntersectionObserver((entries) => {
        onScreen = entries.at(-1)!.isIntersecting;
        go();
      });
      seen.observe(face);
      signal.addEventListener("abort", () => {
        seen.disconnect();
        cancelAnimationFrame(raf);
      });
    };
    if (gl) {
      face.append(canvas);
      // If even the bundled pair fails, the plain picture stays.
      start(gl).catch(() => {});
    }

    return () => {
      stop.abort();
      face.removeAttribute("data-live");
      canvas.remove();
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [cartoon, photo, width, height, fallback]);

  return (
    <div className={className} style={{ aspectRatio: `${width}/${height}` }}>
      <div ref={ref} className={styles.face}>
        {/* one fixed address, no srcset: the canvas must draw the same pixels as this picture */}
        <Image
          data-cartoon=""
          src={cartoon}
          width={width}
          height={height}
          unoptimized
          priority
          alt="Cartoon portrait of Rukon, with the real photo showing through wherever the cursor passes"
        />
      </div>
    </div>
  );
}
