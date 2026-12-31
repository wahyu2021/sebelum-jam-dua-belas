import * as THREE from 'three';
import { createItemSpriteTexture } from '../systems/PixelTexture.js';

// Entitas item tugas yang melayang lembut dengan cincin halo hangat agar mudah ditemukan malam hari.

export class CollectibleItem {
  constructor(config) {
    this.id = config.id;
    this.questId = config.questId;
    this.label = config.label;
    this.pickupDialogue = config.pickupDialogue ?? [];
    this.position = new THREE.Vector3(config.position.x, 0, config.position.z);
    this.collected = false;
    this.phase = (config.position.x * 0.9 + config.position.z * 0.6) % (Math.PI * 2);

    this.texture = createItemSpriteTexture(config.preset);

    this.group = new THREE.Group();
    this.group.position.copy(this.position);

    const planeGeo = new THREE.PlaneGeometry(0.85, 0.85);
    const spriteMat = new THREE.MeshBasicMaterial({
      map: this.texture,
      transparent: true,
      alphaTest: 0.4,
      side: THREE.DoubleSide,
    });
    this.spriteMesh = new THREE.Mesh(planeGeo, spriteMat);
    this.spriteMesh.position.y = 0.78;
    this.group.add(this.spriteMesh);

    // Cincin halo emissive hangat di bawah item supaya berpendar lewat UnrealBloomPass.
    const ringGeo = new THREE.RingGeometry(0.32, 0.46, 20);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffd275,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.haloRing = new THREE.Mesh(ringGeo, ringMat);
    this.haloRing.position.y = 0.04;
    this.group.add(this.haloRing);

    this.indicatorY = 1.65;
    this.disposables = [this.texture, planeGeo, spriteMat, ringGeo, ringMat];
  }

  setVisible(visible) {
    this.group.visible = visible && !this.collected;
  }

  markCollected() {
    this.collected = true;
    this.group.visible = false;
  }

  reset() {
    this.collected = false;
    this.group.visible = false;
  }

  isAvailable() {
    return this.group.visible && !this.collected;
  }

  update(camera, elapsed) {
    if (!this.group.visible) return;
    if (camera) {
      const dx = camera.position.x - this.position.x;
      const dz = camera.position.z - this.position.z;
      this.spriteMesh.rotation.y = Math.atan2(dx, dz);
    }

    const bob = Math.sin(elapsed * 3.0 + this.phase) * 0.1;
    this.spriteMesh.position.y = 0.78 + bob;

    const pulse = 0.92 + Math.sin(elapsed * 3.8 + this.phase) * 0.12;
    this.haloRing.scale.setScalar(pulse);
  }

  dispose() {
    for (const item of this.disposables) {
      if (typeof item.dispose === 'function') {
        item.dispose();
      }
    }
  }
}
