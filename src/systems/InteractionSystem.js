import * as THREE from 'three';

// Deteksi target interaksi terdekat & penanda [E] melayang resolusi tinggi di atas objek/NPC.

export class InteractionSystem {
  constructor(uiLayer) {
    this.uiLayer = uiLayer;
    this.targets = [];
    this.currentTarget = null;
    this.projected = new THREE.Vector3();

    this.promptEl = document.createElement('button');
    this.promptEl.type = 'button';
    this.promptEl.className = 'interact-prompt';
    this.promptEl.hidden = true;

    this.keyEl = document.createElement('span');
    this.keyEl.className = 'interact-key';
    this.keyEl.textContent = 'E';

    this.labelEl = document.createElement('span');
    this.labelEl.className = 'interact-label';

    this.promptEl.appendChild(this.keyEl);
    this.promptEl.appendChild(this.labelEl);

    this.handleClick = (event) => {
      event.stopPropagation();
      this.trigger();
    };
    this.promptEl.addEventListener('click', this.handleClick);

    if (this.uiLayer) {
      this.uiLayer.appendChild(this.promptEl);
    }
  }

  registerTarget(target) {
    this.targets.push(target);
  }

  updateTargetPosition(id, x, z) {
    const target = this.targets.find((t) => t.id === id);
    if (target) {
      target.x = x;
      target.z = z;
    }
  }

  getActiveTarget() {
    return this.currentTarget;
  }

  trigger() {
    if (!this.currentTarget) return false;
    if (typeof this.currentTarget.onInteract === 'function') {
      this.currentTarget.onInteract();
      return true;
    }
    return false;
  }

  update(playerPos, camera, isLocked = false) {
    if (isLocked) {
      this.currentTarget = null;
      this.promptEl.hidden = true;
      return;
    }

    let best = null;
    let bestDist = Infinity;

    for (const t of this.targets) {
      if (typeof t.isEnabled === 'function' && !t.isEnabled()) continue;
      const dist = Math.hypot(playerPos.x - t.x, playerPos.z - t.z);
      const radius = t.radius ?? 2.5;
      if (dist <= radius && dist < bestDist) {
        best = t;
        bestDist = dist;
      }
    }

    this.currentTarget = best;

    if (!best || !camera) {
      this.promptEl.hidden = true;
      return;
    }

    // Proyeksikan titik di atas NPC/objek ke koordinat layar 2D.
    this.projected.set(best.x, best.indicatorY ?? 2.2, best.z);
    this.projected.project(camera);

    const screenX = (this.projected.x * 0.5 + 0.5) * window.innerWidth;
    const screenY = (-this.projected.y * 0.5 + 0.5) * window.innerHeight;
    const clampedX = Math.max(88, Math.min(window.innerWidth - 88, screenX));
    const clampedY = Math.max(48, Math.min(window.innerHeight - 120, screenY));

    this.labelEl.textContent = typeof best.getLabel === 'function' ? best.getLabel() : best.label;
    this.promptEl.style.left = `${clampedX}px`;
    this.promptEl.style.top = `${clampedY}px`;
    this.promptEl.hidden = false;
  }

  dispose() {
    this.promptEl.removeEventListener('click', this.handleClick);
    this.promptEl.remove();
  }
}
