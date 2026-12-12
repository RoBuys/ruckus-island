import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';

const models = new Map<string, GLTF>();
const loading = new Map<string, Promise<void>>();

/** Thrown when a scene asks for a model that hasn't arrived yet: wait for it, then build again. */
export class ModelMissing extends Error {
  constructor(readonly model: string) {
    super(`Model not loaded yet: ${model}`);
  }
}

/**
 * Starts downloading every glTF model of public/models/ named in the list, all at once.
 * Nothing waits here: use whenLoaded() for the ones needed now.
 */
export function startLoading(names: string[], onProgress: (done: number, total: number) => void) {
  const loader = new GLTFLoader();
  let done = 0;
  for (const name of names) {
    if (loading.has(name)) continue;
    loading.set(
      name,
      loader.loadAsync(`${import.meta.env.BASE_URL}models/${name}.gltf`).then((gltf) => {
        models.set(name, gltf);
        onProgress(++done, names.length);
      }),
    );
  }
}

/** Resolves once these models are ready. */
export async function whenLoaded(...names: string[]) {
  await Promise.all(names.map((n) => loading.get(n) ?? Promise.reject(new Error(`Model never requested: ${n}`))));
}

/** A fresh copy of a model, with shadows on. Skinned models get their own skeleton. */
export function instance(name: string): THREE.Object3D {
  const gltf = models.get(name);
  if (!gltf) throw new ModelMissing(name);
  const obj = cloneSkinned(gltf.scene);
  obj.traverse((c) => {
    const mesh = c as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
  });
  return obj;
}

export function clips(name: string): THREE.AnimationClip[] {
  return models.get(name)?.animations ?? [];
}

// ───────────────────────── Procedural textures ─────────────────────────

function canvasTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void, repeat?: [number, number]) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  draw(ctx);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (repeat) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  return tex;
}

/** Deterministic pseudo-random numbers, so textures look the same on every load. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function grain(ctx: CanvasRenderingContext2D, w: number, h: number, amount: number, seed: number) {
  const r = rng(seed);
  for (let i = 0; i < w * h * 0.02; i++) {
    ctx.fillStyle = r() > 0.5 ? `rgba(255,255,255,${amount * r()})` : `rgba(0,0,0,${amount * r()})`;
    ctx.fillRect(r() * w, r() * h, 1 + r() * 2, 1);
  }
}

/** Wooden planks running along U. */
export function planksTexture(base: string, repeat: [number, number], seed = 3) {
  return canvasTexture(
    512,
    512,
    (ctx) => {
      const r = rng(seed);
      const rows = 8;
      const h = 512 / rows;
      for (let i = 0; i < rows; i++) {
        const c = new THREE.Color(base).offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.1, (r() - 0.5) * 0.08);
        ctx.fillStyle = `#${c.getHexString()}`;
        ctx.fillRect(0, i * h, 512, h);
        for (let k = 0; k < 14; k++) {
          ctx.strokeStyle = `rgba(0,0,0,${0.04 + r() * 0.06})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          const y = i * h + r() * h;
          ctx.moveTo(0, y);
          ctx.bezierCurveTo(170, y + (r() - 0.5) * 8, 340, y + (r() - 0.5) * 8, 512, y);
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(0, i * h, 512, 3);
        const joint = r() * 512;
        ctx.fillRect(joint, i * h, 3, h);
        ctx.fillStyle = 'rgba(40,25,15,0.7)';
        ctx.fillRect(joint + 8, i * h + h / 2 - 2, 4, 4);
        ctx.fillRect(joint - 12, i * h + h / 2 - 2, 4, 4);
      }
      grain(ctx, 512, 512, 0.15, seed);
    },
    repeat,
  );
}

/** Round cobblestones. */
export function cobbleTexture(repeat: [number, number]) {
  return canvasTexture(
    512,
    512,
    (ctx) => {
      ctx.fillStyle = '#4a443c';
      ctx.fillRect(0, 0, 512, 512);
      const r = rng(11);
      for (let y = 0; y < 512; y += 32) {
        for (let x = (y / 32) % 2 ? 16 : 0; x < 528; x += 32) {
          const c = new THREE.Color('#8d8476').offsetHSL(0, (r() - 0.5) * 0.08, (r() - 0.5) * 0.12);
          const g = ctx.createRadialGradient(x - 4, y - 5, 2, x, y, 16);
          g.addColorStop(0, `#${c.clone().offsetHSL(0, 0, 0.1).getHexString()}`);
          g.addColorStop(1, `#${c.clone().offsetHSL(0, 0, -0.12).getHexString()}`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(x + (r() - 0.5) * 3, y + (r() - 0.5) * 3, 14, 13, r() * 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      grain(ctx, 512, 512, 0.12, 12);
    },
    repeat,
  );
}

/** Square floor tiles. */
export function tilesTexture(a: string, b: string, repeat: [number, number]) {
  return canvasTexture(
    256,
    256,
    (ctx) => {
      const r = rng(5);
      for (let y = 0; y < 4; y++) {
        for (let x = 0; x < 4; x++) {
          const c = new THREE.Color((x + y) % 2 ? a : b).offsetHSL(0, 0, (r() - 0.5) * 0.05);
          ctx.fillStyle = `#${c.getHexString()}`;
          ctx.fillRect(x * 64, y * 64, 64, 64);
          ctx.fillStyle = 'rgba(0,0,0,0.25)';
          ctx.fillRect(x * 64, y * 64, 64, 2);
          ctx.fillRect(x * 64, y * 64, 2, 64);
        }
      }
      grain(ctx, 256, 256, 0.08, 6);
    },
    repeat,
  );
}

/** Plaster wall with a darker skirting at the bottom. */
export function plasterTexture(base: string, repeat: [number, number]) {
  return canvasTexture(
    512,
    512,
    (ctx) => {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, 512, 512);
      const r = rng(21);
      for (let i = 0; i < 60; i++) {
        ctx.fillStyle = `rgba(0,0,0,${r() * 0.05})`;
        ctx.beginPath();
        ctx.arc(r() * 512, r() * 512, 10 + r() * 60, 0, Math.PI * 2);
        ctx.fill();
      }
      grain(ctx, 512, 512, 0.1, 22);
    },
    repeat,
  );
}

/** Vertical stripes, for parasols and awnings. */
export function stripesTexture(a: string, b: string, count: number) {
  return canvasTexture(256, 64, (ctx) => {
    const w = 256 / count;
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = i % 2 ? a : b;
      ctx.fillRect(i * w, 0, w + 1, 64);
    }
  });
}

/** A painted sign. Returns the texture and its width/height ratio. */
export function signTexture(
  lines: string[],
  opts: { bg?: string; fg?: string; border?: string; font?: string; width?: number } = {},
) {
  const width = opts.width ?? 1024;
  const lineH = 120;
  const height = lines.length * lineH + 60;
  const tex = canvasTexture(width, height, (ctx) => {
    if (opts.bg) {
      ctx.fillStyle = opts.bg;
      ctx.fillRect(0, 0, width, height);
      grain(ctx, width, height, 0.12, 9);
    }
    if (opts.border) {
      ctx.strokeStyle = opts.border;
      ctx.lineWidth = 14;
      ctx.strokeRect(10, 10, width - 20, height - 20);
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = opts.font ?? "bold 92px Georgia, 'Times New Roman', serif";
    lines.forEach((line, i) => {
      const y = 30 + lineH * (i + 0.5);
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillText(line, width / 2 + 4, y + 4, width - 60);
      ctx.fillStyle = opts.fg ?? '#f3e6c0';
      ctx.fillText(line, width / 2, y, width - 60);
    });
  });
  return { texture: tex, aspect: width / height };
}

/** Soft round glow sprite, for fire, lanterns and particles. */
export function glowTexture() {
  return canvasTexture(64, 64, (ctx) => {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.3, 'rgba(255,255,255,0.6)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  });
}
