import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutlinePass } from 'three/addons/postprocessing/OutlinePass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import type { SceneRuntime } from './runtime';
import type { CameraSpec } from './types';

/** Colour grade after tone mapping: a gentle S-curve, a little more colour, warmth and a soft vignette. */
const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uVignette: { value: 0.32 },
    uContrast: { value: 0.12 },
    uSaturation: { value: 1.12 },
    uTint: { value: new THREE.Vector3(1.04, 1.0, 0.95) },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uVignette;
    uniform float uContrast;
    uniform float uSaturation;
    uniform vec3 uTint;
    varying vec2 vUv;
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      // S-curve around mid-grey: deeper shadows, brighter highlights, nothing clipped
      vec3 s = c.rgb * c.rgb * (3.0 - 2.0 * c.rgb);
      c.rgb = mix(c.rgb, s, uContrast);
      float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
      c.rgb = mix(vec3(l), c.rgb, uSaturation);
      c.rgb = mix(c.rgb, c.rgb * uTint, 0.6);
      vec2 d = vUv - 0.5;
      float v = 1.0 - dot(d, d) * uVignette * 2.6;
      c.rgb *= clamp(v, 0.0, 1.0);
      gl_FragColor = c;
    }
  `,
};

/** Renderer, camera and post-processing. */
export class World {
  readonly renderer: THREE.WebGLRenderer;
  readonly camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 6000);
  private composer: EffectComposer;
  private renderPass: RenderPass;
  private outline: OutlinePass;
  private bloom: UnrealBloomPass;
  private grade: ShaderPass;
  private spec: CameraSpec | null = null;
  private pan = 0;

  constructor(private container: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.prepend(this.renderer.domElement);

    const dummy = new THREE.Scene();
    this.composer = new EffectComposer(this.renderer);
    this.renderPass = new RenderPass(dummy, this.camera);
    this.composer.addPass(this.renderPass);
    this.outline = new OutlinePass(new THREE.Vector2(256, 256), dummy, this.camera);
    this.outline.edgeStrength = 3.2;
    this.outline.edgeGlow = 0.4;
    this.outline.edgeThickness = 1.4;
    this.outline.visibleEdgeColor.set('#ffe9a8');
    this.outline.hiddenEdgeColor.set('#5a4a20');
    this.composer.addPass(this.outline);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.35, 0.6, 0.88);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.grade = new ShaderPass(GradeShader);
    this.composer.addPass(this.grade);
    // Smooth edges once, at the end: much cheaper than multisampling every pass
    this.composer.addPass(new SMAAPass());

    new ResizeObserver(() => this.resize()).observe(container);
    this.resize();
  }

  get canvas(): HTMLCanvasElement {
    return this.renderer.domElement;
  }

  setRuntime(rt: SceneRuntime) {
    this.renderPass.scene = rt.three;
    this.outline.renderScene = rt.three;
    const g = this.grade.uniforms;
    g.uContrast.value = rt.grade.contrast;
    g.uSaturation.value = rt.grade.saturation;
    g.uVignette.value = rt.grade.vignette;
    g.uTint.value.set(...rt.grade.tint);
    this.outline.selectedObjects = [];
    this.renderer.toneMappingExposure = rt.exposure;
    this.bloom.strength = rt.bloom.strength;
    this.bloom.threshold = rt.bloom.threshold;
    this.spec = rt.def.camera;
    this.camera.fov = this.spec.fov ?? 40;
    this.camera.updateProjectionMatrix();
    this.pan = NaN;
  }

  highlight(obj: THREE.Object3D | null) {
    this.outline.selectedObjects = obj ? [obj] : [];
  }

  /** Places the camera, panning a little to follow the hero. */
  updateCamera(heroX: number, dt: number) {
    const s = this.spec;
    if (!s) return;
    const wanted = (heroX - s.target[0]) * (s.follow ?? 0);
    this.pan = Number.isNaN(this.pan) ? wanted : this.pan + (wanted - this.pan) * Math.min(1, dt * 2.5);
    this.camera.position.set(s.position[0] + this.pan, s.position[1], s.position[2]);
    this.camera.lookAt(s.target[0] + this.pan, s.target[1], s.target[2]);
  }

  /** Screen position (in CSS pixels of the container) of a world point. */
  project(p: THREE.Vector3): { x: number; y: number; visible: boolean } {
    const v = p.clone().project(this.camera);
    const r = this.container.getBoundingClientRect();
    return { x: ((v.x + 1) / 2) * r.width, y: ((1 - v.y) / 2) * r.height, visible: v.z < 1 };
  }

  render() {
    this.composer.render();
  }

  private resize() {
    const r = this.container.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    this.renderer.setSize(r.width, r.height, false);
    this.composer.setSize(r.width, r.height);
    this.camera.aspect = r.width / r.height;
    this.camera.updateProjectionMatrix();
  }
}
