import * as THREE from 'three';

/** Stylised animated sea: rolling waves, fresnel sky reflection and a sun glint path. */
export function createWater(opts: {
  size: number;
  deep: number;
  shallow: number;
  sky: number;
  sunColor: number;
  sunDirection: THREE.Vector3;
}): { mesh: THREE.Mesh; update: (time: number) => void } {
  const uniforms = THREE.UniformsUtils.merge([
    THREE.UniformsLib.fog,
    {
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color(opts.deep) },
      uShallow: { value: new THREE.Color(opts.shallow) },
      uSky: { value: new THREE.Color(opts.sky) },
      uSunColor: { value: new THREE.Color(opts.sunColor) },
      uSunDir: { value: opts.sunDirection.clone().normalize() },
    },
  ]);

  const material = new THREE.ShaderMaterial({
    uniforms,
    fog: true,
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vWorld;
      varying float vCrest;
      #include <fog_pars_vertex>

      float wave(vec2 p, vec2 dir, float freq, float speed, float amp) {
        return sin(dot(p, dir) * freq + uTime * speed) * amp;
      }

      void main() {
        vec3 pos = position;
        vec4 world = modelMatrix * vec4(pos, 1.0);
        float h = wave(world.xz, normalize(vec2(1.0, 0.6)), 0.45, 1.1, 0.10)
                + wave(world.xz, normalize(vec2(-0.4, 1.0)), 0.9, 1.7, 0.05)
                + wave(world.xz, normalize(vec2(0.8, -0.3)), 1.9, 2.6, 0.025);
        world.y += h;
        vCrest = h;
        vWorld = world.xyz;
        vec4 mvPosition = viewMatrix * world;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uDeep;
      uniform vec3 uShallow;
      uniform vec3 uSky;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      varying vec3 vWorld;
      varying float vCrest;
      #include <fog_pars_fragment>

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
      }

      void main() {
        // Ripple normal from a few scrolling noise layers
        vec2 p = vWorld.xz;
        float n1 = noise(p * 1.3 + vec2(uTime * 0.25, uTime * 0.12));
        float n2 = noise(p * 3.1 - vec2(uTime * 0.18, -uTime * 0.3));
        vec3 normal = normalize(vec3((n1 - 0.5) * 0.35 + (n2 - 0.5) * 0.2, 1.0, (n2 - 0.5) * 0.35 + (n1 - 0.5) * 0.15));

        vec3 viewDir = normalize(cameraPosition - vWorld);
        float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.0);
        vec3 base = mix(uDeep, uShallow, clamp(vCrest * 4.0 + 0.45, 0.0, 1.0));
        vec3 color = mix(base, uSky, fresnel * 0.85);

        // Sun glint
        vec3 halfDir = normalize(uSunDir + viewDir);
        float spec = pow(max(dot(normal, halfDir), 0.0), 220.0);
        color += uSunColor * spec * 3.0;
        // Foam on crests
        color = mix(color, vec3(0.95, 0.92, 0.85), smoothstep(0.12, 0.17, vCrest + n2 * 0.04) * 0.5);

        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }
    `,
  });

  const geometry = new THREE.PlaneGeometry(opts.size, opts.size, 160, 160);
  geometry.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geometry, material);
  return { mesh, update: (time) => (uniforms.uTime.value = time) };
}
