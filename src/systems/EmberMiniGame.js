// Mini-game timing ritme mengipasi bara Bu Sari (sweet-spot meter, tanpa kondisi kalah).

export class EmberMiniGame {
  constructor(uiLayer, { onFeedback = null } = {}) {
    this.uiLayer = uiLayer;
    this.onFeedback = onFeedback;
    this.active = false;

    this.progress = 0; // panas bara 0..100
    this.decayPerSec = 3.2;

    this.cursor = 10; // posisi jarum 0..100
    this.direction = 1;
    this.speed = 66; // kecepatan ayunan jarum (unit/detik)

    this.zoneCenter = 54;
    this.zoneHalf = 14; // zona 'BAGUS' (±14%)
    this.perfectHalf = 5; // inti 'PAS BANGET!' (±5%)

    this.cooldown = 0;
    this.pulseTimer = 0;
    this.missTimer = 0;
    this.feedbackTimer = 0;
    this.onSuccess = null;

    this.buildDom();
  }

  buildDom() {
    this.overlay = document.createElement('div');
    this.overlay.className = 'minigame-overlay';
    this.overlay.setAttribute('role', 'dialog');
    this.overlay.setAttribute('aria-label', 'Mini-game mengipasi bara');
    this.overlay.hidden = true;

    const title = document.createElement('div');
    title.className = 'minigame-title';
    title.textContent = 'Kipasi Bara Tungku';

    const subtitle = document.createElement('p');
    subtitle.className = 'minigame-subtitle';
    subtitle.textContent = 'Kibas saat jarum tepat di zona emas! (E / Spasi / Klik)';

    // Bilah atas: Panas Bara 0-100%
    const heatHeader = document.createElement('div');
    heatHeader.className = 'minigame-heat-header';
    const heatLabel = document.createElement('span');
    heatLabel.textContent = 'Panas Bara';
    this.percentEl = document.createElement('span');
    this.percentEl.className = 'minigame-percent';
    this.percentEl.textContent = '0%';
    heatHeader.append(heatLabel, this.percentEl);

    this.track = document.createElement('div');
    this.track.className = 'minigame-bar-track';
    this.fill = document.createElement('div');
    this.fill.className = 'minigame-bar-fill';
    this.track.appendChild(this.fill);

    // Bilah tengah: Ritme Kipas (sweet-spot)
    this.timingTrack = document.createElement('div');
    this.timingTrack.className = 'timing-track';

    this.zoneGoodEl = document.createElement('div');
    this.zoneGoodEl.className = 'timing-zone-good';

    this.zonePerfectEl = document.createElement('div');
    this.zonePerfectEl.className = 'timing-zone-perfect';

    this.cursorEl = document.createElement('div');
    this.cursorEl.className = 'timing-cursor';

    this.timingTrack.append(this.zoneGoodEl, this.zonePerfectEl, this.cursorEl);

    this.feedbackEl = document.createElement('div');
    this.feedbackEl.className = 'minigame-feedback';
    this.feedbackEl.textContent = 'Tunggu jarum masuk zona emas...';

    this.fanBtn = document.createElement('button');
    this.fanBtn.type = 'button';
    this.fanBtn.className = 'minigame-fan-btn';
    this.fanBtn.textContent = 'Kibas Kipas!';
    this.handleFanClick = (event) => {
      event.preventDefault();
      event.stopPropagation();
      this.fan();
    };
    this.fanBtn.addEventListener('pointerdown', this.handleFanClick);

    this.overlay.append(
      title,
      subtitle,
      heatHeader,
      this.track,
      this.timingTrack,
      this.feedbackEl,
      this.fanBtn
    );

    if (this.uiLayer) {
      this.uiLayer.appendChild(this.overlay);
    }
  }

  isActive() {
    return this.active;
  }

  pickNextZone() {
    let next = this.zoneCenter;
    for (let i = 0; i < 6; i++) {
      next = 24 + Math.random() * 52;
      if (Math.abs(next - this.zoneCenter) >= 14) break;
    }
    this.zoneCenter = next;
  }

  start(onSuccess) {
    this.active = true;
    this.progress = 12;
    this.cursor = 8;
    this.direction = 1;
    this.speed = 66;
    this.zoneCenter = 55;
    this.cooldown = 0.2;
    this.pulseTimer = 0;
    this.missTimer = 0;
    this.feedbackTimer = 0;
    this.onSuccess = onSuccess;

    this.setFeedback('Tunggu jarum masuk zona emas...', 'neutral');
    this.overlay.hidden = false;
    this.syncUi();
  }

  setFeedback(text, kind) {
    this.feedbackEl.textContent = text;
    this.feedbackEl.className = `minigame-feedback is-${kind}`;
    this.feedbackTimer = 0.9;
  }

  fan() {
    if (!this.active || this.cooldown > 0) return;
    this.cooldown = 0.18;

    const dist = Math.abs(this.cursor - this.zoneCenter);
    let result = 'miss';

    if (dist <= this.perfectHalf) {
      result = 'perfect';
      this.progress = Math.min(100, this.progress + 28);
      this.speed = Math.min(118, this.speed + 10);
      this.pulseTimer = 0.18;
      this.overlay.classList.add('is-pulsing');
      this.setFeedback('PAS BANGET! +28%', 'perfect');
      this.pickNextZone();
    } else if (dist <= this.zoneHalf) {
      result = 'good';
      this.progress = Math.min(100, this.progress + 16);
      this.speed = Math.min(118, this.speed + 4);
      this.pulseTimer = 0.14;
      this.overlay.classList.add('is-pulsing');
      this.setFeedback('BAGUS! +16%', 'good');
      this.pickNextZone();
    } else {
      this.progress = Math.max(0, this.progress - 4);
      this.missTimer = 0.24;
      this.overlay.classList.add('is-miss');
      this.setFeedback('Meleset! Tunggu jarum di zona emas', 'miss');
    }

    if (typeof this.onFeedback === 'function') {
      this.onFeedback(result);
    }

    this.syncUi();

    if (this.progress >= 100) {
      const done = this.onSuccess;
      this.close();
      if (typeof done === 'function') {
        done();
      }
    }
  }

  close() {
    this.active = false;
    this.onSuccess = null;
    this.overlay.classList.remove('is-pulsing', 'is-miss');
    this.overlay.hidden = true;
  }

  syncUi() {
    const pct = Math.round(this.progress);
    this.fill.style.width = `${pct}%`;
    this.percentEl.textContent = `${pct}%`;

    this.zoneGoodEl.style.left = `${this.zoneCenter - this.zoneHalf}%`;
    this.zoneGoodEl.style.width = `${this.zoneHalf * 2}%`;
    this.zonePerfectEl.style.left = `${this.zoneCenter - this.perfectHalf}%`;
    this.zonePerfectEl.style.width = `${this.perfectHalf * 2}%`;
    this.cursorEl.style.left = `${this.cursor}%`;
  }

  update(dt) {
    if (!this.active) return;

    if (this.cooldown > 0) this.cooldown -= dt;

    if (this.pulseTimer > 0) {
      this.pulseTimer -= dt;
      if (this.pulseTimer <= 0) this.overlay.classList.remove('is-pulsing');
    }
    if (this.missTimer > 0) {
      this.missTimer -= dt;
      if (this.missTimer <= 0) this.overlay.classList.remove('is-miss');
    }
    if (this.feedbackTimer > 0) {
      this.feedbackTimer -= dt;
      if (this.feedbackTimer <= 0) {
        this.setFeedback('Tunggu jarum masuk zona emas...', 'neutral');
      }
    }

    // Gerakkan jarum bolak-balik mulus seperti ayunan kipas bambu.
    this.cursor += this.direction * this.speed * dt;
    if (this.cursor >= 98) {
      this.cursor = 98;
      this.direction = -1;
    } else if (this.cursor <= 2) {
      this.cursor = 2;
      this.direction = 1;
    }

    if (this.progress > 0) {
      this.progress = Math.max(0, this.progress - this.decayPerSec * dt);
    }

    this.syncUi();
  }

  dispose() {
    this.fanBtn.removeEventListener('pointerdown', this.handleFanClick);
    this.overlay.remove();
  }
}
