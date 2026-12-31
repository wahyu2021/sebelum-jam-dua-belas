import * as THREE from 'three';

// Sistem partikel kembang api 3D aditif yang menyinari langit dan atap kampung.

const FIREWORK_COLORS = [0xffd86e, 0xff7a6b, 0x7ad4ff, 0xfff2cc, 0xb3ffab, 0xffa6e8];

export class FireworksSystem {
  constructor(scene, { onBurst = null } = {}) {
    this.scene = scene;
    this.onBurst = onBurst;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.bursts = [];
    this.active = false;
    this.spawnTimer = 0;

    // 1 lampu kilat langit yang mengikuti warna letusan terbaru.
    this.flashLight = new THREE.PointLight(0xffd86e, 0, 38, 1.3);
    this.flashLight.position.set(0, 10, -8);
    this.group.add(this.flashLight);
  }

  isActive() {
    return this.active;
  }

  start({ bigOpening = false } = {}) {
    this.active = true;
    this.spawnTimer = 0.25;
    this.spawnBurst(bigOpening);
    if (bigOpening) {
      this.spawnBurst(true, -3.5, 9.8, -10.2);
      this.spawnBurst(true, 3.5, 9.4, -9.8);
    }
  }

  stop() {
    this.active = false;
    this.spawnTimer = 0;
    this.flashLight.intensity = 0;

    for (const b of this.bursts) {
      this.group.remove(b.points);
      b.geometry.dispose();
      b.material.dispose();
    }
    this.bursts = [];
  }

  spawnBurst(isBig = false, forcedX = null, forcedY = null, forcedZ = null) {
    const count = isBig ? 84 : 52;
    const cx = forcedX !== null ? forcedX : (Math.random() - 0.5) * 14;
    const cy = forcedY !== null ? forcedY : 7.8 + Math.random() * 4.5;
    const cz = forcedZ !== null ? forcedZ : -13.0 + Math.random() * 7.5;
    const colorHex = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];

    const positions = new Float32Array(count * 3);
    const velocities = [];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = cx;
      positions[i * 3 + 1] = cy;
      positions[i * 3 + 2] = cz;

      // Distribusi arah bola 3D.
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = (isBig ? 3.8 : 2.5) + Math.random() * (isBig ? 3.0 : 2.2);

      velocities.push({
        x: Math.sin(phi) * Math.cos(theta) * speed,
        y: Math.cos(phi) * speed,
        z: Math.sin(phi) * Math.sin(theta) * speed,
      });
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: colorHex,
      size: isBig ? 0.42 : 0.3,
      transparent: true,
      opacity: 1.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    const points = new THREE.Points(geometry, material);
    this.group.add(points);

    this.flashLight.position.set(cx, cy, cz);
    this.flashLight.color.setHex(colorHex);
    this.flashLight.intensity = isBig ? 42 : 24;

    this.bursts.push({
      points,
      geometry,
      material,
      velocities,
      age: 0,
      life: isBig ? 2.4 : 1.9,
    });

    if (typeof this.onBurst === 'function') {
      this.onBurst(isBig);
    }
  }

  update(dt) {
    if (this.flashLight.intensity > 0.1) {
      this.flashLight.intensity *= Math.exp(-3.8 * dt);
    } else {
      this.flashLight.intensity = 0;
    }

    if (this.active) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnBurst(Math.random() < 0.35);
        this.spawnTimer = 0.8 + Math.random() * 0.65;
      }
    }

    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.age += dt;
      const t = b.age / b.life;

      if (t >= 1) {
        this.group.remove(b.points);
        b.geometry.dispose();
        b.material.dispose();
        this.bursts.splice(i, 1);
        continue;
      }

      const posAttr = b.geometry.attributes.position;
      const drag = Math.exp(-1.55 * dt);

      for (let j = 0; j < b.velocities.length; j++) {
        const v = b.velocities[j];
        v.x *= drag;
        v.y = v.y * drag - 1.85 * dt;
        v.z *= drag;

        posAttr.setXYZ(
          j,
          posAttr.getX(j) + v.x * dt,
          posAttr.getY(j) + v.y * dt,
          posAttr.getZ(j) + v.z * dt
        );
      }

      posAttr.needsUpdate = true;
      b.material.opacity = Math.max(0, 1 - t * t);
    }
  }

  dispose() {
    this.stop();
    this.scene.remove(this.group);
  }
}
