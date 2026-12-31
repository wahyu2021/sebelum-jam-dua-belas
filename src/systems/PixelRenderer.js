import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// Shader efek diorama tilt-shift (buram lembut latar depan & belakang) + vignette tipis.
const TiltShiftDioramaShader = {
  uniforms: {
    tDiffuse: { value: null },
    uResolution: { value: new THREE.Vector2(1280, 720) },
    uFocusY: { value: 0.48 },
    uFocusRange: { value: 0.22 },
    uMaxBlur: { value: 0.0028 },
    uVignette: { value: 0.28 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec2 uResolution;
    uniform float uFocusY;
    uniform float uFocusRange;
    uniform float uMaxBlur;
    uniform float uVignette;
    varying vec2 vUv;

    void main() {
      float distFromFocus = abs(vUv.y - uFocusY);
      float blurMask = smoothstep(uFocusRange * 0.55, uFocusRange + 0.28, distFromFocus);
      float aspect = uResolution.x / max(uResolution.y, 1.0);
      vec2 radius = vec2(uMaxBlur / max(aspect, 0.5), uMaxBlur) * blurMask;

      vec4 color = texture2D(tDiffuse, vUv) * 0.24;
      color += texture2D(tDiffuse, vUv + vec2( radius.x,  0.0)) * 0.11;
      color += texture2D(tDiffuse, vUv + vec2(-radius.x,  0.0)) * 0.11;
      color += texture2D(tDiffuse, vUv + vec2( 0.0,  radius.y)) * 0.11;
      color += texture2D(tDiffuse, vUv + vec2( 0.0, -radius.y)) * 0.11;
      color += texture2D(tDiffuse, vUv + vec2( radius.x,  radius.y) * 0.72) * 0.08;
      color += texture2D(tDiffuse, vUv + vec2(-radius.x,  radius.y) * 0.72) * 0.08;
      color += texture2D(tDiffuse, vUv + vec2( radius.x, -radius.y) * 0.72) * 0.08;
      color += texture2D(tDiffuse, vUv + vec2(-radius.x, -radius.y) * 0.72) * 0.08;

      vec2 centered = (vUv - 0.5) * vec2(1.05, 1.15);
      float vignette = 1.0 - smoothstep(0.45, 0.98, length(centered)) * uVignette;
      color.rgb *= vignette;

      gl_FragColor = color;
    }
  `,
};

export class PixelRenderer {
  constructor(container) {
    this.container = container;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.isMobile =
      window.matchMedia('(pointer: coarse)').matches ||
      window.innerWidth <= 900 ||
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    this.maxPixelRatio = this.isMobile ? 1.0 : 1.25;
    this.composer = null;
    this.bloomPass = null;
    this.tiltShiftPass = null;
    this.camera = null;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isMobile,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.maxPixelRatio));
    this.renderer.setSize(this.width, this.height, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = this.isMobile ? 1.24 : 1.18;
    this.renderer.shadowMap.enabled = true;
    // BasicShadowMap jauh lebih ringan di GPU HP daripada PCFSoftShadowMap.
    this.renderer.shadowMap.type = this.isMobile
      ? THREE.BasicShadowMap
      : THREE.PCFSoftShadowMap;
    this.renderer.domElement.setAttribute('aria-label', 'Kanvas 3D HD-2D Sebelum Jam Dua Belas');

    this.container.appendChild(this.renderer.domElement);

    this.handleResize = this.resize.bind(this);
    window.addEventListener('resize', this.handleResize);
  }

  initComposer(scene, camera) {
    this.camera = camera;

    // Di HP, lewati post-processing multi-pass (bloom + tilt-shift) agar render tetap 1 pass & mulus.
    if (this.isMobile) {
      this.composer = null;
      this.resize();
      return;
    }

    const renderWidth = Math.max(1, window.innerWidth);
    const renderHeight = Math.max(1, window.innerHeight);

    this.composer = new EffectComposer(this.renderer);
    this.composer.setPixelRatio(this.renderer.getPixelRatio());
    this.composer.setSize(renderWidth, renderHeight);

    const renderPass = new RenderPass(scene, camera);
    this.composer.addPass(renderPass);

    // Pendar hangat selektif hanya pada sumber cahaya terang (lampion, kunang-kunang, kembang api).
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(renderWidth, renderHeight),
      0.36,
      0.55,
      0.75
    );
    this.composer.addPass(this.bloomPass);

    this.tiltShiftPass = new ShaderPass(TiltShiftDioramaShader);
    this.tiltShiftPass.uniforms.uResolution.value.set(renderWidth, renderHeight);
    this.composer.addPass(this.tiltShiftPass);

    const outputPass = new OutputPass();
    this.composer.addPass(outputPass);

    this.resize();
  }

  resize() {
    this.width = Math.max(1, window.innerWidth);
    this.height = Math.max(1, window.innerHeight);
    const pixelRatio = Math.min(window.devicePixelRatio || 1, this.maxPixelRatio);

    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(this.width, this.height, false);

    if (this.camera) {
      this.camera.aspect = this.width / this.height;
      this.camera.updateProjectionMatrix();
    }

    if (this.composer) {
      this.composer.setPixelRatio(pixelRatio);
      this.composer.setSize(this.width, this.height);
    }

    if (this.bloomPass) {
      this.bloomPass.resolution.set(this.width, this.height);
    }

    if (this.tiltShiftPass) {
      this.tiltShiftPass.uniforms.uResolution.value.set(this.width, this.height);
    }
  }

  render(scene, camera) {
    if (this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(scene, camera);
    }
  }

  dispose() {
    window.removeEventListener('resize', this.handleResize);
    if (this.composer) {
      this.composer.dispose();
    }
    this.renderer.dispose();
  }
}
