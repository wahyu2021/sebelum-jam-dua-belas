import { getCharacterPortraitUrl } from './CharacterSprites.js';

// Sistem kotak dialog DOM resolusi tinggi dengan efek typewriter halus & potret karakter.

export class DialogueSystem {
  constructor(uiLayer, { onTypeChar = null } = {}) {
    this.uiLayer = uiLayer;
    this.onTypeChar = onTypeChar;
    this.active = false;
    this.lines = [];
    this.index = 0;
    this.charCount = 0;
    this.lastBlipIndex = 0;
    this.lastSpeaker = null;
    this.charsPerSec = 45;
    this.speakerColors = {};
    this.playerName = 'Raka';
    this.onComplete = null;

    this.buildDom();
  }

  buildDom() {
    this.box = document.createElement('div');
    this.box.className = 'dialogue-box';
    this.box.setAttribute('role', 'dialog');
    this.box.setAttribute('aria-live', 'polite');
    this.box.hidden = true;

    this.portraitFrameEl = document.createElement('div');
    this.portraitFrameEl.className = 'dialogue-portrait-frame';
    this.portraitFrameEl.hidden = true;

    this.portraitEl = document.createElement('img');
    this.portraitEl.className = 'dialogue-portrait';
    this.portraitEl.alt = '';
    this.portraitFrameEl.appendChild(this.portraitEl);

    this.contentEl = document.createElement('div');
    this.contentEl.className = 'dialogue-content';

    this.speakerEl = document.createElement('div');
    this.speakerEl.className = 'dialogue-speaker';

    this.textEl = document.createElement('p');
    this.textEl.className = 'dialogue-text';

    this.footerEl = document.createElement('div');
    this.footerEl.className = 'dialogue-footer';

    this.nextBtn = document.createElement('button');
    this.nextBtn.type = 'button';
    this.nextBtn.className = 'dialogue-next-btn';
    this.nextBtn.textContent = 'Lanjut ▸';

    this.footerEl.appendChild(this.nextBtn);
    this.contentEl.append(this.speakerEl, this.textEl, this.footerEl);
    this.box.append(this.portraitFrameEl, this.contentEl);

    this.handleBoxClick = (event) => {
      event.stopPropagation();
      this.advance();
    };
    this.box.addEventListener('click', this.handleBoxClick);

    if (this.uiLayer) {
      this.uiLayer.appendChild(this.box);
    }
  }

  isActive() {
    return this.active;
  }

  setPlayerName(name) {
    this.playerName = name ? String(name) : 'Raka';
  }

  formatLineForPlayer(line) {
    if (!line || this.playerName === 'Raka') return line;
    const speaker = line.speaker === 'Raka' ? this.playerName : line.speaker;
    const text = typeof line.text === 'string'
      ? line.text.replace(/\bRaka\b/g, this.playerName)
      : line.text;
    return { ...line, speaker, text };
  }

  start(lines, { speakerColors = {}, onComplete = null } = {}) {
    if (!Array.isArray(lines) || lines.length === 0) return;
    this.lines = lines.map((line) => this.formatLineForPlayer(line));
    this.index = 0;
    this.speakerColors = speakerColors;
    this.onComplete = onComplete;
    this.active = true;
    this.box.hidden = false;
    this.renderCurrentLine();
  }

  renderCurrentLine() {
    const line = this.lines[this.index];
    this.charCount = 0;
    this.lastBlipIndex = 0;

    if (line.speaker) {
      this.speakerEl.textContent = line.speaker;
      this.speakerEl.hidden = false;
      const accent = this.speakerColors[line.speaker] || '#ffbe66';
      this.box.style.setProperty('--speaker-accent', accent);
      this.speakerEl.style.setProperty('--speaker-accent', accent);
      this.textEl.classList.remove('is-narration');

      const portraitUrl = getCharacterPortraitUrl(line.speaker);
      if (portraitUrl) {
        this.portraitEl.src = portraitUrl;
        this.portraitEl.alt = line.speaker;
        this.portraitFrameEl.hidden = false;
        this.box.classList.add('has-portrait');
        if (this.lastSpeaker !== line.speaker) {
          this.portraitFrameEl.classList.remove('is-entering');
          void this.portraitFrameEl.offsetWidth;
          this.portraitFrameEl.classList.add('is-entering');
        }
      } else {
        this.portraitFrameEl.hidden = true;
        this.box.classList.remove('has-portrait');
      }
      this.lastSpeaker = line.speaker;
    } else {
      this.speakerEl.textContent = '';
      this.speakerEl.hidden = true;
      this.portraitFrameEl.hidden = true;
      this.box.classList.remove('has-portrait');
      this.box.style.setProperty('--speaker-accent', '#ffbe66');
      this.lastSpeaker = null;
      this.textEl.classList.add('is-narration');
    }

    this.textEl.textContent = '';
    this.updateNextButtonLabel();
  }

  updateNextButtonLabel() {
    const isLast = this.index >= this.lines.length - 1;
    this.nextBtn.textContent = isLast ? 'Selesai' : 'Lanjut ▸';
  }

  advance() {
    if (!this.active) return;
    const line = this.lines[this.index];
    const fullText = line.text || '';

    // Jika ketikan belum selesai, langsung tampilkan seluruh kalimat.
    if (Math.floor(this.charCount) < fullText.length) {
      this.charCount = fullText.length;
      this.textEl.textContent = fullText;
      return;
    }

    if (this.index < this.lines.length - 1) {
      this.index += 1;
      this.renderCurrentLine();
      return;
    }

    const doneCallback = this.onComplete;
    this.close();
    if (typeof doneCallback === 'function') {
      doneCallback();
    }
  }

  close() {
    this.active = false;
    this.lines = [];
    this.index = 0;
    this.charCount = 0;
    this.lastSpeaker = null;
    this.onComplete = null;
    this.portraitFrameEl.hidden = true;
    this.box.classList.remove('has-portrait');
    this.box.hidden = true;
  }

  update(dt) {
    if (!this.active) return;
    const line = this.lines[this.index];
    const fullText = line.text || '';
    if (Math.floor(this.charCount) >= fullText.length) return;

    this.charCount = Math.min(fullText.length, this.charCount + this.charsPerSec * dt);
    const visibleCount = Math.floor(this.charCount);
    this.textEl.textContent = fullText.slice(0, visibleCount);

    if (
      typeof this.onTypeChar === 'function' &&
      visibleCount - this.lastBlipIndex >= 3
    ) {
      const ch = fullText[visibleCount - 1];
      if (ch && ch !== ' ') {
        this.onTypeChar(line.speaker || null);
      }
      this.lastBlipIndex = visibleCount;
    }
  }

  dispose() {
    this.box.removeEventListener('click', this.handleBoxClick);
    this.box.remove();
  }
}
