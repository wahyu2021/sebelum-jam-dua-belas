import * as THREE from 'three';
import {
  createGroundTexture,
  createLanternSpriteTexture,
  createGrassTuftTexture,
  createFoliageTexture,
  isPathOrPlaza,
} from '../systems/PixelTexture.js';
import { buildVillageLandmarks } from './VillageBuildings.js';

export const WORLD_WIDTH = 48;
export const WORLD_DEPTH = 40;

function createSeededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export class VillageScene {
  constructor({ isMobile = false } = {}) {
    this.isMobile = Boolean(isMobile);
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0c1326);
    this.scene.fog = new THREE.FogExp2(0x131b33, 0.011);

    this.lanterns = [];
    this.obstacles = [];
    this.footprints = [];
    this.animators = [];
    this.disposables = [];
    this.grassUniforms = { uTime: { value: 0 } };
    this.fireflies = null;
    this.fireflyBase = [];
    this.starMaterials = [];

    this.setupNightSky();
    this.setupLighting();
    this.setupGround();
    this.setupLandmarks();
    this.setupSurroundingForest();
    this.setupGrass();
    this.setupLanternPosts();
    this.setupFireflies();
  }

  setupNightSky() {
    // 1. Sky dome gradien malam (biru tua atas -> biru malam -> ungu-biru hangat di cakrawala).
    const skyGeo = new THREE.SphereGeometry(145, 24, 16);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uTopColor: { value: new THREE.Color(0x060a18) },
        uMidColor: { value: new THREE.Color(0x101d3c) },
        uHorizonColor: { value: new THREE.Color(0x2a3154) },
      },
      vertexShader: /* glsl */ `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uTopColor;
        uniform vec3 uMidColor;
        uniform vec3 uHorizonColor;
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y;
          vec3 col = mix(uHorizonColor, uMidColor, smoothstep(-0.04, 0.24, h));
          col = mix(col, uTopColor, smoothstep(0.22, 0.72, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(skyDome);
    this.disposables.push(skyGeo, skyMat);

    // 2. Bintang berkelip halus di langit rendah-tengah agar langsung masuk bingkai kamera.
    const rand = createSeededRandom(311299);
    const starColors = [0xffffff, 0xcce4ff, 0xfff0c8, 0xffd79e];
    for (let groupIdx = 0; groupIdx < 2; groupIdx++) {
      const count = 120;
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      const tmpColor = new THREE.Color();

      for (let i = 0; i < count; i++) {
        const theta = rand() * Math.PI * 2;
        const elev = 0.04 + rand() * 0.42;
        const radius = 128;
        positions[i * 3] = Math.cos(theta) * Math.cos(elev) * radius;
        positions[i * 3 + 1] = Math.sin(elev) * radius;
        positions[i * 3 + 2] = Math.sin(theta) * Math.cos(elev) * radius;

        tmpColor.setHex(starColors[Math.floor(rand() * starColors.length)]);
        colors[i * 3] = tmpColor.r;
        colors[i * 3 + 1] = tmpColor.g;
        colors[i * 3 + 2] = tmpColor.b;
      }

      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      starGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

      const starMat = new THREE.PointsMaterial({
        size: groupIdx === 0 ? 1.9 : 1.35,
        vertexColors: true,
        transparent: true,
        opacity: groupIdx === 0 ? 0.95 : 0.78,
        fog: false,
        depthWrite: false,
        sizeAttenuation: true,
      });

      const stars = new THREE.Points(starGeo, starMat);
      this.scene.add(stars);
      this.starMaterials.push({ mat: starMat, base: starMat.opacity, phase: groupIdx * 2.4 });
      this.disposables.push(starGeo, starMat);
    }

    // 3. Bulan hangat diturunkan agar jelas terlihat di atas hutan pada layar judul & gameplay.
    const moonGeo = new THREE.CircleGeometry(4.4, 28);
    const moonMat = new THREE.MeshBasicMaterial({
      color: 0xfff0c8,
      fog: false,
    });
    const moon = new THREE.Mesh(moonGeo, moonMat);
    moon.position.set(16, 16.5, -96);
    moon.lookAt(0, 4, 0);
    this.scene.add(moon);

    const haloCanvas = document.createElement('canvas');
    haloCanvas.width = 64;
    haloCanvas.height = 64;
    const hctx = haloCanvas.getContext('2d');
    const grad = hctx.createRadialGradient(32, 32, 6, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 232, 178, 0.76)');
    grad.addColorStop(0.45, 'rgba(182, 206, 255, 0.24)');
    grad.addColorStop(1, 'rgba(120, 150, 220, 0)');
    hctx.fillStyle = grad;
    hctx.fillRect(0, 0, 64, 64);

    const haloTex = new THREE.CanvasTexture(haloCanvas);
    haloTex.colorSpace = THREE.SRGBColorSpace;
    const haloMat = new THREE.SpriteMaterial({
      map: haloTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      fog: false,
      depthWrite: false,
    });
    const halo = new THREE.Sprite(haloMat);
    halo.position.copy(moon.position);
    halo.scale.set(24, 24, 1);
    this.scene.add(halo);
    this.disposables.push(moonGeo, moonMat, haloTex, haloMat);

    // 4. Siluet perbukitan jauh lebih rendah agar tidak menutupi bulan dan bintang.
    const hillMatFar = new THREE.MeshBasicMaterial({ color: 0x0f172e, fog: false });
    const hillMatNear = new THREE.MeshBasicMaterial({ color: 0x151f38, fog: false });
    const hillGeo = new THREE.ConeGeometry(1, 1, 7);
    this.disposables.push(hillMatFar, hillMatNear, hillGeo);

    const hills = [
      { x: -64, z: -76, sx: 32, sy: 10.5, mat: hillMatFar },
      { x: -24, z: -82, sx: 36, sy: 12.5, mat: hillMatFar },
      { x: 18, z: -80, sx: 34, sy: 11.0, mat: hillMatFar },
      { x: 60, z: -74, sx: 32, sy: 10.0, mat: hillMatFar },
      { x: -46, z: -66, sx: 26, sy: 8.5, mat: hillMatNear },
      { x: -4, z: -68, sx: 28, sy: 9.2, mat: hillMatNear },
      { x: 38, z: -66, sx: 26, sy: 8.2, mat: hillMatNear },
    ];

    for (const h of hills) {
      const m = new THREE.Mesh(hillGeo, h.mat);
      m.position.set(h.x, h.sy * 0.36 - 1.8, h.z);
      m.scale.set(h.sx, h.sy, h.sx * 0.65);
      this.scene.add(m);
    }
  }

  setupLandmarks() {
    const built = buildVillageLandmarks({ isMobile: this.isMobile });
    this.landmarks = built;
    this.scene.add(built.group);
    this.obstacles.push(...built.obstacles);
    this.footprints.push(...built.footprints);
    this.animators.push(...built.animators);
    this.disposables.push(...built.disposables);
  }

  setPlazaLanternsLit(lit) {
    this.landmarks?.setPlazaLanternsLit?.(lit);
  }

  setEmberBoosted(boosted) {
    this.landmarks?.setEmberBoosted?.(boosted);
  }

  setRakaBagPlaced(placed) {
    this.landmarks?.setRakaBagPlaced?.(placed);
  }

  setRakaHouseFaded(faded) {
    this.landmarks?.setRakaHouseFaded?.(faded);
  }

  isInsideFootprint(x, z) {
    for (const fp of this.footprints) {
      if (x >= fp.minX && x <= fp.maxX && z >= fp.minZ && z <= fp.maxZ) {
        return true;
      }
    }
    return false;
  }

  setupLighting() {
    const hemiLight = new THREE.HemisphereLight(0x5272ad, 0x1e2230, 0.95);
    this.scene.add(hemiLight);

    const ambientLight = new THREE.AmbientLight(0x232c44, 0.35);
    this.scene.add(ambientLight);

    const moonLight = new THREE.DirectionalLight(0x9ab8f0, 0.85);
    moonLight.position.set(18, 28, 16);
    moonLight.castShadow = true;
    const shadowSize = this.isMobile ? 512 : 1024;
    moonLight.shadow.mapSize.set(shadowSize, shadowSize);
    moonLight.shadow.camera.near = 4;
    moonLight.shadow.camera.far = 75;
    moonLight.shadow.camera.left = -26;
    moonLight.shadow.camera.right = 26;
    moonLight.shadow.camera.top = 24;
    moonLight.shadow.camera.bottom = -24;
    moonLight.shadow.bias = -0.0015;
    moonLight.shadow.normalBias = 0.04;
    this.scene.add(moonLight);
  }

  setupGround() {
    // Hamparan tanah luar luas agar tidak ada celah kosong/jurang di luar pagar kampung.
    const outerGeo = new THREE.PlaneGeometry(240, 220);
    const outerMat = new THREE.MeshLambertMaterial({
      color: 0x162326,
    });
    const outerGround = new THREE.Mesh(outerGeo, outerMat);
    outerGround.rotation.x = -Math.PI / 2;
    outerGround.position.y = -0.06;
    outerGround.receiveShadow = false;
    this.scene.add(outerGround);

    // Kelanjutan jalan batu mengarah keluar selatan gapura.
    const southRoadGeo = new THREE.PlaneGeometry(4.4, 22);
    const southRoadMat = new THREE.MeshLambertMaterial({
      color: 0x453a31,
    });
    const southRoad = new THREE.Mesh(southRoadGeo, southRoadMat);
    southRoad.rotation.x = -Math.PI / 2;
    southRoad.position.set(0, -0.04, 29);
    southRoad.receiveShadow = false;
    this.scene.add(southRoad);

    const groundTexture = createGroundTexture();
    const groundGeo = new THREE.PlaneGeometry(WORLD_WIDTH, WORLD_DEPTH);
    const groundMat = new THREE.MeshStandardMaterial({
      map: groundTexture,
      roughness: 0.94,
      metalness: 0.02,
    });

    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    this.disposables.push(outerGeo, outerMat, southRoadGeo, southRoadMat, groundTexture, groundGeo, groundMat);
  }

  setupSurroundingForest() {
    // Sabuk hutan pohon 3D rindang di luar pagar menggunakan InstancedMesh agar tetap ringan.
    const rand = createSeededRandom(551231);
    const trees = [];

    const addZone = (xMin, xMax, zMin, zMax, count, skipGapura = false) => {
      let tries = 0;
      let added = 0;
      while (added < count && tries < count * 8) {
        tries += 1;
        const x = xMin + rand() * (xMax - xMin);
        const z = zMin + rand() * (zMax - zMin);
        if (skipGapura && Math.abs(x) < 3.6 && z > 18) continue;

        let tooClose = false;
        for (const t of trees) {
          if (Math.hypot(x - t.x, z - t.z) < 2.9) {
            tooClose = true;
            break;
          }
        }
        if (tooClose) continue;

        trees.push({
          x,
          z,
          s: 0.95 + rand() * 0.7,
          rotY: rand() * Math.PI * 2,
        });
        added += 1;
      }
    };

    // Barat, Timur, Utara, dan Selatan luar pagar (jumlah disesuaikan agar ringan di HP).
    if (this.isMobile) {
      addZone(-42, -24.6, -32, 26, 16);
      addZone(24.6, 42, -32, 26, 16);
      addZone(-38, 38, -36, -20.6, 16);
      addZone(-34, 34, 20.6, 30, 8, true);
    } else {
      addZone(-44, -24.6, -34, 28, 34);
      addZone(24.6, 44, -34, 28, 34);
      addZone(-40, 40, -38, -20.6, 36);
      addZone(-38, 38, 20.6, 32, 18, true);
    }

    const trunkGeo = new THREE.CylinderGeometry(0.22, 0.38, 2.6, 6);
    const trunkMat = new THREE.MeshLambertMaterial({
      color: 0x3b2619,
    });

    const foliageTex = createFoliageTexture();
    const crownGeo = new THREE.DodecahedronGeometry(1.75, 0);
    const crownMat = new THREE.MeshLambertMaterial({
      map: foliageTex,
    });

    const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, trees.length);
    const crownLowInst = new THREE.InstancedMesh(crownGeo, crownMat, trees.length);
    const crownTopInst = new THREE.InstancedMesh(crownGeo, crownMat, trees.length);

    trunkInst.castShadow = false;
    trunkInst.receiveShadow = false;
    crownLowInst.receiveShadow = false;

    const dummy = new THREE.Object3D();
    for (let i = 0; i < trees.length; i++) {
      const t = trees[i];

      dummy.position.set(t.x, 1.3 * t.s, t.z);
      dummy.rotation.set(0, t.rotY, 0);
      dummy.scale.set(t.s, t.s, t.s);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x, 3.05 * t.s, t.z);
      dummy.scale.set(t.s * 1.12, t.s * 0.88, t.s * 1.05);
      dummy.updateMatrix();
      crownLowInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x, 4.45 * t.s, t.z);
      dummy.rotation.set(0.18, t.rotY + 0.9, 0.1);
      dummy.scale.set(t.s * 0.72, t.s * 0.76, t.s * 0.72);
      dummy.updateMatrix();
      crownTopInst.setMatrixAt(i, dummy.matrix);
    }

    trunkInst.instanceMatrix.needsUpdate = true;
    crownLowInst.instanceMatrix.needsUpdate = true;
    crownTopInst.instanceMatrix.needsUpdate = true;

    this.scene.add(trunkInst, crownLowInst, crownTopInst);
    this.disposables.push(trunkGeo, trunkMat, foliageTex, crownGeo, crownMat);
  }

  setupGrass() {
    // Dua bidang menyilang (cross-quad) sebagai satu rumpun rumput 3D bertekstur pixel.
    const tuftW = 0.72;
    const tuftH = 0.62;
    const p1 = new THREE.PlaneGeometry(tuftW, tuftH);
    p1.translate(0, tuftH / 2, 0);
    const p2 = new THREE.PlaneGeometry(tuftW, tuftH);
    p2.rotateY(Math.PI / 2);
    p2.translate(0, tuftH / 2, 0);

    // Gabungkan atribut posisi, normal, uv, dan index secara manual tanpa ketergantungan tambahan.
    const pos1 = p1.attributes.position.array;
    const pos2 = p2.attributes.position.array;
    const norm1 = p1.attributes.normal.array;
    const norm2 = p2.attributes.normal.array;
    const uv1 = p1.attributes.uv.array;
    const uv2 = p2.attributes.uv.array;
    const idx1 = p1.index.array;
    const idx2 = p2.index.array;

    const mergedGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(pos1.length + pos2.length);
    positions.set(pos1, 0);
    positions.set(pos2, pos1.length);

    const normals = new Float32Array(norm1.length + norm2.length);
    normals.set(norm1, 0);
    normals.set(norm2, norm1.length);

    const uvs = new Float32Array(uv1.length + uv2.length);
    uvs.set(uv1, 0);
    uvs.set(uv2, uv1.length);

    const indices = new Uint16Array(idx1.length + idx2.length);
    indices.set(idx1, 0);
    const vertexOffset = p1.attributes.position.count;
    for (let i = 0; i < idx2.length; i++) {
      indices[idx1.length + i] = idx2[i] + vertexOffset;
    }

    mergedGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    mergedGeo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    mergedGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    mergedGeo.setIndex(new THREE.BufferAttribute(indices, 1));
    p1.dispose();
    p2.dispose();

    const grassTex = createGrassTuftTexture();
    const grassMat = new THREE.MeshLambertMaterial({
      map: grassTex,
      alphaTest: 0.5,
      side: THREE.DoubleSide,
    });

    // Inject goyangan angin halus pada ujung atas bilah rumput.
    grassMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.grassUniforms.uTime;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          /* glsl */ `
          #include <common>
          uniform float uTime;
          `
        )
        .replace(
          '#include <begin_vertex>',
          /* glsl */ `
          #include <begin_vertex>
          float swayMask = smoothstep(0.05, 0.55, position.y);
          vec3 instPos = vec3(0.0);
          #ifdef USE_INSTANCING
            instPos = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
          #endif
          float sway = sin(uTime * 1.9 + instPos.x * 0.45 + instPos.z * 0.35) * 0.09;
          float gust = cos(uTime * 1.15 + instPos.z * 0.6) * 0.04;
          transformed.x += (sway + gust) * swayMask;
          transformed.z += sway * 0.45 * swayMask;
          `
        );
    };

    const rand = createSeededRandom(20261231);
    const placements = [];
    const maxCount = this.isMobile ? 90 : 240;
    let attempts = 0;

    while (placements.length < maxCount && attempts < 2600) {
      attempts++;
      const x = (rand() - 0.5) * (WORLD_WIDTH - 4.5);
      const z = (rand() - 0.5) * (WORLD_DEPTH - 4.5);
      if (isPathOrPlaza(x, z)) continue;
      if (this.isInsideFootprint(x, z)) continue;

      const scale = 0.72 + rand() * 0.58;
      const rotY = rand() * Math.PI * 2;
      placements.push({ x, z, scale, rotY });
    }

    const instancedGrass = new THREE.InstancedMesh(mergedGeo, grassMat, placements.length);
    instancedGrass.receiveShadow = false;

    const dummy = new THREE.Object3D();
    for (let i = 0; i < placements.length; i++) {
      const p = placements[i];
      dummy.position.set(p.x, 0, p.z);
      dummy.rotation.set(0, p.rotY, 0);
      dummy.scale.set(p.scale, p.scale, p.scale);
      dummy.updateMatrix();
      instancedGrass.setMatrixAt(i, dummy.matrix);
    }
    instancedGrass.instanceMatrix.needsUpdate = true;

    this.scene.add(instancedGrass);
    this.disposables.push(mergedGeo, grassTex, grassMat);
  }

  setupLanternPosts() {
    const lanternTex = createLanternSpriteTexture();
    const poleGeo = new THREE.CylinderGeometry(0.09, 0.13, 2.8, 8);
    const armGeo = new THREE.BoxGeometry(0.82, 0.12, 0.12);
    const braceGeo = new THREE.BoxGeometry(0.58, 0.08, 0.08);
    const capGeo = new THREE.ConeGeometry(0.26, 0.18, 6);
    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x453126,
      roughness: 0.9,
      metalness: 0.04,
    });
    const baseGeo = new THREE.CylinderGeometry(0.24, 0.34, 0.24, 8);
    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0x5c5b66,
      roughness: 0.92,
    });
    const coreGeo = new THREE.CylinderGeometry(0.15, 0.13, 0.3, 8);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xffe4a8,
      emissive: 0xffb85c,
      emissiveIntensity: 2.1,
      roughness: 0.2,
    });

    this.disposables.push(
      lanternTex,
      poleGeo,
      armGeo,
      braceGeo,
      capGeo,
      baseGeo,
      coreGeo,
      woodMat,
      stoneMat,
      coreMat
    );

    const lanternSpots = [
      { x: -3.2, z: 11.2, phase: 0.0 },
      { x: 3.4, z: 0.8, phase: 1.9 },
      { x: -5.4, z: -6.8, phase: 3.7 },
    ];

    for (const spot of lanternSpots) {
      const group = new THREE.Group();
      group.position.set(spot.x, 0, spot.z);

      const base = new THREE.Mesh(baseGeo, stoneMat);
      base.position.y = 0.12;
      base.castShadow = true;
      base.receiveShadow = true;
      group.add(base);

      const pole = new THREE.Mesh(poleGeo, woodMat);
      pole.position.y = 1.5;
      pole.castShadow = true;
      pole.receiveShadow = true;
      group.add(pole);

      const arm = new THREE.Mesh(armGeo, woodMat);
      arm.position.set(0.34, 2.72, 0);
      arm.castShadow = true;
      group.add(arm);

      const brace = new THREE.Mesh(braceGeo, woodMat);
      brace.position.set(0.22, 2.52, 0);
      brace.rotation.z = 0.72;
      group.add(brace);

      const cap = new THREE.Mesh(capGeo, woodMat);
      cap.position.set(0.62, 2.6, 0);
      group.add(cap);

      const core = new THREE.Mesh(coreGeo, coreMat);
      core.position.set(0.62, 2.34, 0);
      group.add(core);

      const spriteMat = new THREE.SpriteMaterial({
        map: lanternTex,
        transparent: true,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(spriteMat);
      sprite.scale.set(0.92, 0.92, 1);
      sprite.position.set(0.62, 2.34, 0);
      group.add(sprite);

      const light = new THREE.PointLight(0xffb454, 20, 18, 1.5);
      light.position.set(0.62, 2.4, 0);
      group.add(light);

      this.scene.add(group);
      this.disposables.push(spriteMat);
      this.lanterns.push({
        sprite,
        core,
        light,
        baseX: 0.62,
        baseY: 2.34,
        baseIntensity: 20,
        phase: spot.phase,
      });

      // Collider AABB tiang lampu agar karakter tidak menembus tiang.
      this.obstacles.push({
        minX: spot.x - 0.36,
        maxX: spot.x + 0.36,
        minZ: spot.z - 0.36,
        maxZ: spot.z + 0.36,
      });
    }
  }

  setupFireflies() {
    const count = this.isMobile ? 22 : 42;
    const rand = createSeededRandom(998877);
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const x = (rand() - 0.5) * (WORLD_WIDTH - 8);
      const y = 0.65 + rand() * 2.5;
      const z = (rand() - 0.5) * (WORLD_DEPTH - 8);
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      this.fireflyBase.push({
        x,
        y,
        z,
        phase: rand() * Math.PI * 2,
        speed: 0.45 + rand() * 0.75,
        ampX: 0.35 + rand() * 0.55,
        ampY: 0.16 + rand() * 0.25,
      });
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: 0xffd98a,
      size: 0.22,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    this.fireflies = new THREE.Points(geo, mat);
    this.scene.add(this.fireflies);
    this.disposables.push(geo, mat);
  }

  addObstacle(box) {
    this.obstacles.push(box);
    return this.obstacles.length - 1;
  }

  updateObstacle(index, box) {
    if (index >= 0 && index < this.obstacles.length) {
      this.obstacles[index] = box;
    }
  }

  getColliders() {
    return {
      bounds: {
        minX: -WORLD_WIDTH / 2 + 1.5,
        maxX: WORLD_WIDTH / 2 - 1.5,
        minZ: -WORLD_DEPTH / 2 + 1.5,
        maxZ: WORLD_DEPTH / 2 - 1.5,
      },
      obstacles: this.obstacles,
    };
  }

  update(elapsed) {
    this.grassUniforms.uTime.value = elapsed;

    for (const animate of this.animators) {
      animate(elapsed);
    }

    for (const s of this.starMaterials) {
      s.mat.opacity = s.base * (0.78 + Math.sin(elapsed * 1.4 + s.phase) * 0.22);
    }

    for (const lantern of this.lanterns) {
      const flicker =
        Math.sin(elapsed * 4.2 + lantern.phase) * 1.1 +
        Math.sin(elapsed * 9.7 + lantern.phase * 1.7) * 0.55;
      lantern.light.intensity = lantern.baseIntensity + flicker;

      const swayX = Math.sin(elapsed * 2.1 + lantern.phase) * 0.04;
      const swayY = Math.cos(elapsed * 3.0 + lantern.phase) * 0.025;
      lantern.sprite.position.x = lantern.baseX + swayX;
      lantern.sprite.position.y = lantern.baseY + swayY;
      lantern.core.position.x = lantern.baseX + swayX;
      lantern.core.position.y = lantern.baseY + swayY;
    }

    if (this.fireflies) {
      const posAttr = this.fireflies.geometry.attributes.position;
      for (let i = 0; i < this.fireflyBase.length; i++) {
        const f = this.fireflyBase[i];
        const t = elapsed * f.speed + f.phase;
        posAttr.setXYZ(
          i,
          f.x + Math.sin(t * 0.9) * f.ampX,
          f.y + Math.sin(t * 1.5) * f.ampY,
          f.z + Math.cos(t * 0.7) * f.ampX
        );
      }
      posAttr.needsUpdate = true;
    }
  }

  dispose() {
    for (const item of this.disposables) {
      if (typeof item.dispose === 'function') {
        item.dispose();
      }
    }
  }
}
