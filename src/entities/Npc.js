import * as THREE from 'three';
import { createNpcSpriteSheet } from '../systems/CharacterSprites.js';
import { createMarkerTexture } from '../systems/PixelTexture.js';

export class Npc {
  constructor(config) {
    this.id = config.id;
    this.name = config.name;
    this.scale = config.scale ?? 1.0;
    this.radius = config.radius ?? 2.6;
    this.dialogue = config.dialogue ?? [];
    this.position = new THREE.Vector3(config.position.x, 0, config.position.z);
    this.phase = (config.position.x * 0.7 + config.position.z * 0.4) % (Math.PI * 2);

    const { texture, cols } = createNpcSpriteSheet(config.preset);
    this.texture = texture;
    this.cols = cols;
    this.blinkTimer = 2.5 + Math.random() * 2.5;
    this.isBlinking = false;

    this.group = new THREE.Group();
    this.group.position.copy(this.position);

    const w = 1.36 * this.scale;
    const h = 2.04 * this.scale;
    const planeGeo = new THREE.PlaneGeometry(w, h);
    planeGeo.translate(0, h / 2, 0);

    const spriteMat = new THREE.MeshStandardMaterial({
      map: this.texture,
      alphaTest: 0.5,
      side: THREE.DoubleSide,
      roughness: 0.85,
      metalness: 0.0,
    });

    this.spriteMesh = new THREE.Mesh(planeGeo, spriteMat);
    this.spriteMesh.castShadow = true;
    // Matikan receiveShadow pada billboard agar tidak terjadi shadow acne di HP.
    this.spriteMesh.receiveShadow = false;
    this.spriteMesh.customDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: this.texture,
      alphaTest: 0.5,
    });
    this.group.add(this.spriteMesh);

    const shadowGeo = new THREE.CircleGeometry(0.42 * this.scale, 16);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x06080f,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    this.contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    this.contactShadow.position.y = 0.015;
    this.group.add(this.contactShadow);

    this.indicatorY = h + 0.45;

    // Sprite penanda tugas melayang di atas kepala NPC ('!' atau bintang siap lapor).
    this.markerAvailTex = createMarkerTexture('available');
    this.markerReadyTex = createMarkerTexture('ready');
    const markerGeo = new THREE.PlaneGeometry(0.56, 0.56);
    this.markerMat = new THREE.MeshBasicMaterial({
      map: this.markerAvailTex,
      transparent: true,
      alphaTest: 0.4,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.markerMesh = new THREE.Mesh(markerGeo, this.markerMat);
    this.markerMesh.position.set(0, h + 0.58, 0);
    this.markerMesh.visible = false;
    this.markerBaseY = h + 0.58;
    this.group.add(this.markerMesh);

    this.disposables = [
      this.texture,
      planeGeo,
      spriteMat,
      this.spriteMesh.customDepthMaterial,
      shadowGeo,
      shadowMat,
      this.markerAvailTex,
      this.markerReadyTex,
      markerGeo,
      this.markerMat,
    ];
  }

  setMarker(mode) {
    if (!mode) {
      this.markerMesh.visible = false;
      return;
    }
    this.markerMat.map = mode === 'ready' ? this.markerReadyTex : this.markerAvailTex;
    this.markerMat.needsUpdate = true;
    this.markerMesh.visible = true;
  }

  setPosition(x, z) {
    this.position.set(x, 0, z);
    this.group.position.copy(this.position);
  }

  getCollider() {
    const r = 0.38;
    return {
      minX: this.position.x - r,
      maxX: this.position.x + r,
      minZ: this.position.z - r,
      maxZ: this.position.z + r,
    };
  }

  update(camera, elapsed) {
    if (camera) {
      const dx = camera.position.x - this.position.x;
      const dz = camera.position.z - this.position.z;
      this.spriteMesh.rotation.y = Math.atan2(dx, dz);
      this.spriteMesh.rotation.x = -0.08;
    }

    const breathe = Math.sin(elapsed * 2.4 + this.phase) * 0.015;
    this.spriteMesh.scale.set(1 - breathe * 0.35, 1 + breathe, 1);

    // Kedip mata alami agar NPC terasa hidup.
    this.blinkTimer -= 0.016;
    if (this.blinkTimer <= 0) {
      if (!this.isBlinking) {
        this.isBlinking = true;
        this.blinkTimer = 0.14;
        this.texture.offset.x = 1 / this.cols;
      } else {
        this.isBlinking = false;
        this.blinkTimer = 3.2 + (Math.sin(elapsed * 7 + this.phase) + 1) * 1.1;
        this.texture.offset.x = 0;
      }
    }

    if (this.markerMesh.visible && camera) {
      const dx = camera.position.x - this.position.x;
      const dz = camera.position.z - this.position.z;
      this.markerMesh.rotation.y = Math.atan2(dx, dz);
      this.markerMesh.position.y =
        this.markerBaseY + Math.sin(elapsed * 4.0 + this.phase) * 0.09;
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
