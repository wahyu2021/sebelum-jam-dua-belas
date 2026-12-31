import * as THREE from 'three';
import { createPlayerSpriteSheet } from '../systems/CharacterSprites.js';

const DIR_ROW = {
  down: 0,
  up: 1,
  left: 2,
  right: 3,
};

export class Player {
  constructor(startPosition = { x: 0, z: 12.5 }) {
    this.position = new THREE.Vector3(startPosition.x, 0, startPosition.z);
    this.facing = 'down';
    this.speed = 5.2;
    this.radius = 0.42;
    this.isMoving = false;
    this.animTimer = 0;
    this.animFrame = 0;
    this.velocity = new THREE.Vector2(0, 0);

    this.characterId = 'raka';
    this.spriteCache = new Map();
    const rakaSheets = this.getOrCreateCharacterSheets('raka');
    this.getOrCreateCharacterSheets('violet');
    this.textureWithBag = rakaSheets.withBag.texture;
    this.textureWithoutBag = rakaSheets.withoutBag.texture;
    this.texture = this.textureWithBag;
    this.carryingBag = true;
    this.cols = rakaSheets.withBag.cols;
    this.rows = rakaSheets.withBag.rows;

    // Group utama berpindah di permukaan tanah (y = 0) agar kaki tidak melayang atau tenggelam.
    this.group = new THREE.Group();
    this.group.position.copy(this.position);

    const planeGeo = new THREE.PlaneGeometry(1.36, 2.04);
    planeGeo.translate(0, 1.02, 0);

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
    // Depth material khusus agar bayangan di lantai mengikuti siluet pixel Raka.
    this.spriteMesh.customDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: this.texture,
      alphaTest: 0.5,
    });
    this.group.add(this.spriteMesh);

    // Bayangan kontak halus di bawah kaki agar karakter terasa menapak di tanah diorama.
    const shadowGeo = new THREE.CircleGeometry(0.45, 16);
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

    this.disposables = [
      planeGeo,
      spriteMat,
      this.spriteMesh.customDepthMaterial,
      shadowGeo,
      shadowMat,
    ];

    this.setFrame(0, DIR_ROW[this.facing]);
  }

  getOrCreateCharacterSheets(characterId) {
    const id = characterId === 'violet' ? 'violet' : 'raka';
    if (!this.spriteCache.has(id)) {
      this.spriteCache.set(id, {
        withBag: createPlayerSpriteSheet(id, { withBag: true }),
        withoutBag: createPlayerSpriteSheet(id, { withBag: false }),
      });
    }
    return this.spriteCache.get(id);
  }

  applyCurrentTexture() {
    const sheets = this.getOrCreateCharacterSheets(this.characterId);
    this.textureWithBag = sheets.withBag.texture;
    this.textureWithoutBag = sheets.withoutBag.texture;
    this.cols = sheets.withBag.cols;
    this.rows = sheets.withBag.rows;
    this.texture = this.carryingBag ? this.textureWithBag : this.textureWithoutBag;
    this.spriteMesh.material.map = this.texture;
    this.spriteMesh.material.needsUpdate = true;
    this.spriteMesh.customDepthMaterial.map = this.texture;
    this.spriteMesh.customDepthMaterial.needsUpdate = true;
    this.setFrame(this.animFrame, DIR_ROW[this.facing]);
  }

  setCharacter(characterId) {
    const nextId = characterId === 'violet' ? 'violet' : 'raka';
    if (this.characterId === nextId) return;
    this.characterId = nextId;
    this.applyCurrentTexture();
  }

  setCarryingBag(carrying) {
    const next = Boolean(carrying);
    if (this.carryingBag === next) return;
    this.carryingBag = next;
    this.applyCurrentTexture();
  }

  setFrame(col, row) {
    // Baris 0 (down) di atas kanvas -> offset V dibalik karena origin UV Three.js di kiri bawah.
    this.texture.offset.set(col / this.cols, (this.rows - 1 - row) / this.rows);
  }

  resolveAxisX(nextX, z, colliders) {
    let x = THREE.MathUtils.clamp(
      nextX,
      colliders.bounds.minX + this.radius,
      colliders.bounds.maxX - this.radius
    );

    for (const box of colliders.obstacles) {
      if (z + this.radius > box.minZ && z - this.radius < box.maxZ) {
        if (x + this.radius > box.minX && x - this.radius < box.maxX) {
          if (this.position.x <= box.minX) {
            x = box.minX - this.radius;
          } else if (this.position.x >= box.maxX) {
            x = box.maxX + this.radius;
          } else {
            const distLeft = Math.abs(x - box.minX);
            const distRight = Math.abs(box.maxX - x);
            x = distLeft < distRight ? box.minX - this.radius : box.maxX + this.radius;
          }
        }
      }
    }

    return x;
  }

  resolveAxisZ(x, nextZ, colliders) {
    let z = THREE.MathUtils.clamp(
      nextZ,
      colliders.bounds.minZ + this.radius,
      colliders.bounds.maxZ - this.radius
    );

    for (const box of colliders.obstacles) {
      if (x + this.radius > box.minX && x - this.radius < box.maxX) {
        if (z + this.radius > box.minZ && z - this.radius < box.maxZ) {
          if (this.position.z <= box.minZ) {
            z = box.minZ - this.radius;
          } else if (this.position.z >= box.maxZ) {
            z = box.maxZ + this.radius;
          } else {
            const distTop = Math.abs(z - box.minZ);
            const distBottom = Math.abs(box.maxZ - z);
            z = distTop < distBottom ? box.minZ - this.radius : box.maxZ + this.radius;
          }
        }
      }
    }

    return z;
  }

  update(dt, moveInput, colliders, camera, elapsed) {
    const targetVx = moveInput.x * this.speed;
    const targetVz = moveInput.z * this.speed;
    const accel = 1 - Math.exp(-18 * dt);

    this.velocity.x = THREE.MathUtils.lerp(this.velocity.x, targetVx, accel);
    this.velocity.y = THREE.MathUtils.lerp(this.velocity.y, targetVz, accel);

    const movingInput = Math.hypot(moveInput.x, moveInput.z) > 0.05;
    this.isMoving = movingInput || this.velocity.length() > 0.2;

    if (movingInput) {
      if (Math.abs(moveInput.x) > Math.abs(moveInput.z)) {
        this.facing = moveInput.x > 0 ? 'right' : 'left';
      } else {
        this.facing = moveInput.z > 0 ? 'down' : 'up';
      }
    }

    // Resolusi tabrakan terpisah per sumbu agar karakter meluncur mulus di tepi rintangan.
    const nextX = this.resolveAxisX(this.position.x + this.velocity.x * dt, this.position.z, colliders);
    const nextZ = this.resolveAxisZ(nextX, this.position.z + this.velocity.y * dt, colliders);

    this.position.x = nextX;
    this.position.z = nextZ;
    this.group.position.copy(this.position);

    // Orientasi sprite menyesuaikan kamera secara halus agar tetap proporsional di sudut HD-2D.
    if (camera) {
      const dx = camera.position.x - this.position.x;
      const dz = camera.position.z - this.position.z;
      this.spriteMesh.rotation.y = Math.atan2(dx, dz);
      this.spriteMesh.rotation.x = -0.08;
    }

    if (movingInput) {
      this.animTimer += dt;
      const fps = 8.5;
      this.animFrame = Math.floor(this.animTimer * fps) % 4;
      this.spriteMesh.position.y = Math.abs(Math.sin(this.animTimer * 12)) * 0.04;
      this.contactShadow.scale.setScalar(1 - Math.abs(Math.sin(this.animTimer * 12)) * 0.08);
    } else {
      this.animTimer = 0;
      this.animFrame = 0;
      const breathe = Math.sin(elapsed * 2.8) * 0.015;
      this.spriteMesh.scale.set(1 - breathe * 0.4, 1 + breathe, 1);
      this.spriteMesh.position.y = 0;
      this.contactShadow.scale.setScalar(1);
    }

    this.setFrame(this.animFrame, DIR_ROW[this.facing]);
  }

  dispose() {
    for (const pair of this.spriteCache.values()) {
      pair.withBag.texture.dispose();
      pair.withoutBag.texture.dispose();
    }
    this.spriteCache.clear();
    for (const item of this.disposables) {
      if (typeof item.dispose === 'function') {
        item.dispose();
      }
    }
  }
}
