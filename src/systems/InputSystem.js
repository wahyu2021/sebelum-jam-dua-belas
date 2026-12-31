// Sistem input keyboard (WASD / Panah) dan virtual joystick bulat analog 360° untuk HP.

const KEY_TO_DIR = {
  KeyW: 'up',
  ArrowUp: 'up',
  KeyS: 'down',
  ArrowDown: 'down',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
};

const JOYSTICK_MAX_RADIUS = 42;
const JOYSTICK_DEADZONE = 0.14;

export class InputSystem {
  constructor(uiLayer, { onInteract = null, onToggleQuestLog = null, onToggleMute = null } = {}) {
    this.uiLayer = uiLayer;
    this.onInteract = onInteract;
    this.onToggleQuestLog = onToggleQuestLog;
    this.onToggleMute = onToggleMute;
    this.activeKeys = new Set();

    this.joystickElement = null;
    this.joystickKnob = null;
    this.joystickVec = { x: 0, z: 0 };
    this.activePointerId = null;

    this.actionButton = null;
    this.toggleButton = document.getElementById('btn-toggle-touch');
    this.manualVisible = null;

    this.handleKeyDown = this.onKeyDown.bind(this);
    this.handleKeyUp = this.onKeyUp.bind(this);
    this.handleBlur = this.onBlur.bind(this);

    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);

    this.buildTouchJoystick();
    this.buildTouchActionButton();
    this.setupToggleButton();
  }

  onKeyDown(event) {
    if (event.code === 'KeyM') {
      if (event.repeat) return;
      if (typeof this.onToggleMute === 'function') {
        this.onToggleMute();
      }
      return;
    }

    if (event.code === 'Tab') {
      event.preventDefault();
      if (typeof this.onToggleQuestLog === 'function') {
        this.onToggleQuestLog();
      }
      return;
    }

    if (event.code === 'KeyE' || event.code === 'Space' || event.code === 'Enter') {
      if (event.repeat) return;
      if (event.code === 'Space') {
        event.preventDefault();
      }
      if (typeof this.onInteract === 'function') {
        this.onInteract();
      }
      return;
    }

    const dir = KEY_TO_DIR[event.code];
    if (!dir) return;
    if (event.code.startsWith('Arrow')) {
      event.preventDefault();
    }
    this.activeKeys.add(dir);
  }

  onKeyUp(event) {
    const dir = KEY_TO_DIR[event.code];
    if (!dir) return;
    this.activeKeys.delete(dir);
  }

  onBlur() {
    this.activeKeys.clear();
    this.resetJoystick();
  }

  buildTouchJoystick() {
    if (!this.uiLayer) return;

    const base = document.createElement('div');
    base.className = 'touch-joystick';
    base.setAttribute('role', 'group');
    base.setAttribute('aria-label', 'Joystick gerak sentuh');

    const ring = document.createElement('div');
    ring.className = 'joystick-ring';
    ring.setAttribute('aria-hidden', 'true');

    // Penanda halus 4 arah di sekeliling ring luar.
    for (const dir of ['up', 'down', 'left', 'right']) {
      const pip = document.createElement('span');
      pip.className = `joystick-pip pip-${dir}`;
      ring.appendChild(pip);
    }

    const knob = document.createElement('div');
    knob.className = 'joystick-knob';
    knob.setAttribute('aria-hidden', 'true');

    base.append(ring, knob);

    const updateFromPoint = (clientX, clientY) => {
      const rect = base.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = clientX - cx;
      const dy = clientY - cy;
      const dist = Math.hypot(dx, dy);

      const clampedDist = Math.min(dist, JOYSTICK_MAX_RADIUS);
      const angle = dist > 0 ? Math.atan2(dy, dx) : 0;
      const knobX = Math.cos(angle) * clampedDist;
      const knobY = Math.sin(angle) * clampedDist;

      knob.style.transform = `translate3d(${knobX}px, ${knobY}px, 0)`;

      const norm = clampedDist / JOYSTICK_MAX_RADIUS;
      if (norm < JOYSTICK_DEADZONE) {
        this.joystickVec.x = 0;
        this.joystickVec.z = 0;
      } else {
        const scaled = (norm - JOYSTICK_DEADZONE) / (1 - JOYSTICK_DEADZONE);
        this.joystickVec.x = Math.cos(angle) * scaled;
        this.joystickVec.z = Math.sin(angle) * scaled;
      }
    };

    this.onPointerDown = (event) => {
      if (this.activePointerId !== null) return;
      event.preventDefault();
      event.stopPropagation();
      this.activePointerId = event.pointerId;
      base.setPointerCapture?.(event.pointerId);
      base.classList.add('is-active');
      updateFromPoint(event.clientX, event.clientY);
    };

    this.onPointerMove = (event) => {
      if (event.pointerId !== this.activePointerId) return;
      event.preventDefault();
      updateFromPoint(event.clientX, event.clientY);
    };

    this.onPointerUp = (event) => {
      if (event.pointerId !== this.activePointerId) return;
      this.resetJoystick();
    };

    base.addEventListener('pointerdown', this.onPointerDown);
    base.addEventListener('pointermove', this.onPointerMove);
    base.addEventListener('pointerup', this.onPointerUp);
    base.addEventListener('pointercancel', this.onPointerUp);

    this.joystickElement = base;
    this.joystickKnob = knob;
    this.uiLayer.appendChild(base);
  }

  resetJoystick() {
    this.activePointerId = null;
    this.joystickVec.x = 0;
    this.joystickVec.z = 0;
    if (this.joystickElement) {
      this.joystickElement.classList.remove('is-active');
    }
    if (this.joystickKnob) {
      this.joystickKnob.style.transform = 'translate3d(0px, 0px, 0)';
    }
  }

  buildTouchActionButton() {
    if (!this.uiLayer) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'touch-action-btn';
    btn.textContent = 'Aksi';
    btn.setAttribute('aria-label', 'Tombol aksi interaksi');

    this.onActionPointerDown = (event) => {
      event.preventDefault();
      event.stopPropagation();
      btn.classList.add('is-pressed');
      if (typeof this.onInteract === 'function') {
        this.onInteract();
      }
    };

    this.onActionPointerUp = () => {
      btn.classList.remove('is-pressed');
    };

    btn.addEventListener('pointerdown', this.onActionPointerDown);
    btn.addEventListener('pointerup', this.onActionPointerUp);
    btn.addEventListener('pointercancel', this.onActionPointerUp);
    btn.addEventListener('pointerleave', this.onActionPointerUp);

    this.actionButton = btn;
    this.uiLayer.appendChild(btn);
  }

  setActionState({ ready = false, label = 'Aksi' } = {}) {
    if (!this.actionButton) return;
    this.actionButton.classList.toggle('is-ready', ready);
    if (this.actionButton.textContent !== label) {
      this.actionButton.textContent = label;
    }
  }

  setupToggleButton() {
    if (!this.toggleButton || !this.joystickElement) return;

    const isAutoTouch =
      window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 900;
    this.toggleButton.setAttribute('aria-pressed', isAutoTouch ? 'true' : 'false');

    this.onToggleClick = () => {
      const currentlyShown =
        this.manualVisible !== null
          ? this.manualVisible
          : window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 900;
      const nextShown = !currentlyShown;
      this.manualVisible = nextShown;
      this.joystickElement.classList.toggle('is-visible', nextShown);
      this.joystickElement.classList.toggle('is-hidden', !nextShown);
      if (this.actionButton) {
        this.actionButton.classList.toggle('is-visible', nextShown);
        this.actionButton.classList.toggle('is-hidden', !nextShown);
      }
      this.toggleButton.setAttribute('aria-pressed', nextShown ? 'true' : 'false');
    };

    this.toggleButton.addEventListener('click', this.onToggleClick);
  }

  getMoveVector() {
    let x = this.joystickVec.x;
    let z = this.joystickVec.z;

    if (this.activeKeys.has('left')) x -= 1;
    if (this.activeKeys.has('right')) x += 1;
    if (this.activeKeys.has('up')) z -= 1;
    if (this.activeKeys.has('down')) z += 1;

    const length = Math.hypot(x, z);
    if (length > 1) {
      x /= length;
      z /= length;
    }

    return { x, z };
  }

  dispose() {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    if (this.joystickElement) {
      this.joystickElement.removeEventListener('pointerdown', this.onPointerDown);
      this.joystickElement.removeEventListener('pointermove', this.onPointerMove);
      this.joystickElement.removeEventListener('pointerup', this.onPointerUp);
      this.joystickElement.removeEventListener('pointercancel', this.onPointerUp);
      this.joystickElement.remove();
    }
    if (this.actionButton) {
      this.actionButton.removeEventListener('pointerdown', this.onActionPointerDown);
      this.actionButton.removeEventListener('pointerup', this.onActionPointerUp);
      this.actionButton.removeEventListener('pointercancel', this.onActionPointerUp);
      this.actionButton.removeEventListener('pointerleave', this.onActionPointerUp);
      this.actionButton.remove();
    }
    if (this.toggleButton && this.onToggleClick) {
      this.toggleButton.removeEventListener('click', this.onToggleClick);
    }
  }
}
