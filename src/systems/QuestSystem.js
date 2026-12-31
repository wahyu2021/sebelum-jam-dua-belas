// Sistem daftar tugas (state, progres, panel DOM resolusi tinggi, dan toast notifikasi).

const STATUS_LABEL = {
  locked: 'Terkunci',
  available: 'Belum',
  active: 'Berjalan',
  ready: 'Lapor!',
  completed: 'Selesai',
};

export class QuestSystem {
  constructor(uiLayer, questDefs) {
    this.uiLayer = uiLayer;
    this.defs = questDefs;
    this.defMap = new Map();
    this.states = new Map();
    this.panelOpen = false;
    this.toastTimer = 0;

    for (const def of questDefs) {
      this.defMap.set(def.id, def);
      this.states.set(def.id, {
        status: def.isOpening ? 'available' : 'locked',
        progress: 0,
      });
    }

    this.toggleButton = document.getElementById('btn-toggle-quests');
    this.buildDom();
    this.render();
  }

  buildDom() {
    this.panel = document.createElement('aside');
    this.panel.className = 'quest-panel';
    this.panel.setAttribute('aria-label', 'Daftar Tugas');
    this.panel.hidden = true;

    const header = document.createElement('div');
    header.className = 'quest-panel-header';

    const title = document.createElement('h2');
    title.className = 'quest-panel-title';
    title.textContent = 'Daftar Tugas';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'quest-panel-close';
    closeBtn.setAttribute('aria-label', 'Tutup daftar tugas');
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', () => this.setPanelOpen(false));

    header.appendChild(title);
    header.appendChild(closeBtn);

    this.bannerEl = document.createElement('div');
    this.bannerEl.className = 'quest-banner';
    this.bannerEl.hidden = true;
    this.bannerEl.textContent = '3 tugas wajib selesai! Bicara ke Ibu di lapangan.';

    this.listEl = document.createElement('ul');
    this.listEl.className = 'quest-list';

    this.panel.appendChild(header);
    this.panel.appendChild(this.bannerEl);
    this.panel.appendChild(this.listEl);

    this.toastEl = document.createElement('div');
    this.toastEl.className = 'quest-toast';
    this.toastEl.setAttribute('role', 'status');
    this.toastEl.hidden = true;

    if (this.uiLayer) {
      this.uiLayer.appendChild(this.panel);
      this.uiLayer.appendChild(this.toastEl);
    }

    if (this.toggleButton) {
      this.handleToggleClick = () => this.togglePanel();
      this.toggleButton.addEventListener('click', this.handleToggleClick);
    }
  }

  setPanelOpen(open) {
    this.panelOpen = Boolean(open);
    this.panel.hidden = !this.panelOpen;
    if (this.toggleButton) {
      this.toggleButton.setAttribute('aria-pressed', this.panelOpen ? 'true' : 'false');
    }
  }

  togglePanel() {
    this.setPanelOpen(!this.panelOpen);
  }

  showToast(message) {
    this.toastEl.textContent = message;
    this.toastEl.hidden = false;
    this.toastEl.classList.add('is-visible');
    this.toastTimer = 3.0;
  }

  getState(id) {
    return this.states.get(id) || { status: 'locked', progress: 0 };
  }

  setStatus(id, status, { toast = null } = {}) {
    const state = this.states.get(id);
    if (!state) return;
    state.status = status;
    this.render();
    if (toast) {
      this.showToast(toast);
    }
  }

  addProgress(id, amount = 1, { toast = null } = {}) {
    const def = this.defMap.get(id);
    const state = this.states.get(id);
    if (!def || !state) return;
    state.progress = Math.min(def.target, state.progress + amount);
    if (state.progress >= def.target && state.status === 'active') {
      state.status = 'ready';
    }
    this.render();
    if (toast) {
      this.showToast(toast);
    }
  }

  setProgress(id, value, { toast = null } = {}) {
    const def = this.defMap.get(id);
    const state = this.states.get(id);
    if (!def || !state) return;
    state.progress = Math.min(def.target, Math.max(0, value));
    if (state.progress >= def.target && state.status === 'active') {
      state.status = 'ready';
    }
    this.render();
    if (toast) {
      this.showToast(toast);
    }
  }

  unlockVillageQuests() {
    for (const def of this.defs) {
      if (!def.isOpening) {
        const state = this.states.get(def.id);
        if (state && state.status === 'locked') {
          state.status = 'available';
        }
      }
    }
    this.render();
  }

  isMandatoryAllDone() {
    return this.defs
      .filter((d) => !d.isOpening && !d.optional)
      .every((d) => this.getState(d.id).status === 'completed');
  }

  reset() {
    for (const def of this.defs) {
      this.states.set(def.id, {
        status: def.isOpening ? 'available' : 'locked',
        progress: 0,
      });
    }
    this.toastTimer = 0;
    this.toastEl.hidden = true;
    this.toastEl.classList.remove('is-visible');
    this.setPanelOpen(false);
    this.render();
  }

  getSummary() {
    const result = {};
    for (const def of this.defs) {
      const s = this.getState(def.id);
      result[def.id] = { status: s.status, progress: s.progress, target: def.target };
    }
    return result;
  }

  render() {
    this.listEl.innerHTML = '';
    const mandatoryDone = this.isMandatoryAllDone();
    this.bannerEl.hidden = !mandatoryDone;

    let completedCount = 0;
    const totalTrackable = this.defs.filter((d) => !d.isOpening && !d.optional).length;
    for (const def of this.defs) {
      const st = this.getState(def.id);
      if (!def.isOpening && !def.optional && st.status === 'completed') {
        completedCount += 1;
      }
      if (st.status === 'locked') continue;

      const li = document.createElement('li');
      li.className = `quest-item is-${st.status}`;

      const topRow = document.createElement('div');
      topRow.className = 'quest-item-top';

      const nameEl = document.createElement('span');
      nameEl.className = 'quest-item-name';
      nameEl.textContent = def.optional ? `${def.title} (Opsional)` : def.title;

      const badgeEl = document.createElement('span');
      badgeEl.className = `quest-badge is-${st.status}`;
      badgeEl.textContent = STATUS_LABEL[st.status] || st.status;

      topRow.appendChild(nameEl);
      topRow.appendChild(badgeEl);
      li.appendChild(topRow);

      if (st.status === 'active' || st.status === 'ready') {
        const metaEl = document.createElement('div');
        metaEl.className = 'quest-item-meta';
        if (def.target > 1) {
          const counter = document.createElement('strong');
          counter.textContent = `${def.unit}: ${st.progress}/${def.target}`;
          metaEl.appendChild(counter);
          metaEl.appendChild(document.createTextNode(' — '));
        }
        const hintText =
          st.status === 'ready' ? 'Sudah lengkap! Kembali untuk melapor.' : def.hint;
        metaEl.appendChild(document.createTextNode(hintText));
        li.appendChild(metaEl);
      }

      this.listEl.appendChild(li);
    }

    if (this.toggleButton) {
      const openingDone = this.getState('taruh_tas').status === 'completed';
      this.toggleButton.textContent = openingDone
        ? `Tugas (${completedCount}/${totalTrackable})`
        : 'Tugas';
    }
  }

  update(dt) {
    if (this.toastTimer <= 0) return;
    this.toastTimer -= dt;
    if (this.toastTimer <= 0) {
      this.toastEl.classList.remove('is-visible');
      this.toastEl.hidden = true;
    }
  }

  dispose() {
    if (this.toggleButton && this.handleToggleClick) {
      this.toggleButton.removeEventListener('click', this.handleToggleClick);
    }
    this.panel.remove();
    this.toastEl.remove();
  }
}
