import * as THREE from 'three';

export class CameraRig {
  constructor({ aspect = 16 / 9, fov = 30 } = {}) {
    this.camera = new THREE.PerspectiveCamera(fov, aspect, 0.5, 260);
    this.baseFov = fov;
    this.offset = new THREE.Vector3(0, 7.2, 14.8);
    this.lookAtOffset = new THREE.Vector3(0, 1.5, -0.6);
    this.target = new THREE.Vector3(0, 0, 11.5);
    this.currentLookAt = this.target.clone().add(this.lookAtOffset);
    this.damping = 6.5;
    this.mode = 'follow';

    this.desiredPos = new THREE.Vector3();
    this.desiredLookAt = new THREE.Vector3();
    this.clampedTarget = new THREE.Vector3();

    this.applyResponsiveFraming();
    this.snapToTarget();
  }

  applyResponsiveFraming() {
    const isPortrait = this.camera.aspect < 0.85;
    const nextFov = isPortrait ? 34 : this.baseFov;
    if (this.camera.fov !== nextFov) {
      this.camera.fov = nextFov;
      this.camera.updateProjectionMatrix();
    }
    if (isPortrait) {
      this.offset.set(0, 8.8, 13.4);
      this.lookAtOffset.set(0, 1.3, -0.4);
    } else {
      this.offset.set(0, 7.2, 14.8);
      this.lookAtOffset.set(0, 1.5, -0.6);
    }
  }

  setMode(mode) {
    this.mode = mode;
  }

  setAspect(aspect) {
    this.camera.aspect = aspect;
    this.applyResponsiveFraming();
    this.camera.updateProjectionMatrix();
  }

  setTarget(position) {
    this.target.copy(position);
  }

  applyBounds() {
    this.clampedTarget.set(
      THREE.MathUtils.clamp(this.target.x, -17.5, 17.5),
      this.target.y,
      THREE.MathUtils.clamp(this.target.z, -14.0, 14.8)
    );
  }

  snapToTarget() {
    this.applyBounds();
    this.currentLookAt.copy(this.clampedTarget).add(this.lookAtOffset);
    this.camera.position.copy(this.clampedTarget).add(this.offset);
    this.camera.lookAt(this.currentLookAt);
  }

  update(dt, elapsed = 0) {
    this.applyResponsiveFraming();
    const factor = 1 - Math.exp(-this.damping * dt);

    if (this.mode === 'title') {
      const swayX = Math.sin(elapsed * 0.25) * 3.6;
      this.desiredPos.set(swayX, 4.4, 20.5);
      this.desiredLookAt.set(0, 4.2, -6.0);
      this.camera.position.lerp(this.desiredPos, 1 - Math.exp(-2.2 * dt));
      this.currentLookAt.lerp(this.desiredLookAt, 1 - Math.exp(-2.2 * dt));
      this.camera.lookAt(this.currentLookAt);
      return;
    }

    if (this.mode === 'climax') {
      // Sudut sinematik agak menengadah agar warga lapangan dan kembang api terlihat bersamaan.
      this.desiredPos.set(Math.sin(elapsed * 0.18) * 1.6, 4.2, 8.2);
      this.desiredLookAt.set(0, 5.4, -9.5);
      this.camera.position.lerp(this.desiredPos, 1 - Math.exp(-2.0 * dt));
      this.currentLookAt.lerp(this.desiredLookAt, 1 - Math.exp(-2.0 * dt));
      this.camera.lookAt(this.currentLookAt);
      return;
    }

    this.applyBounds();
    this.desiredPos.copy(this.clampedTarget).add(this.offset);
    this.desiredLookAt.copy(this.clampedTarget).add(this.lookAtOffset);

    this.camera.position.lerp(this.desiredPos, factor);
    this.currentLookAt.lerp(this.desiredLookAt, factor);
    this.camera.lookAt(this.currentLookAt);
  }
}
