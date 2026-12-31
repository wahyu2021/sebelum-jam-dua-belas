import {
  TITLE_DATA,
  CHARACTER_SELECT_DATA,
  KAKEK_CONFIRM_DATA,
  ENDING_SCREEN_DATA,
} from '../data/climax.js';
import { getCharacterPortraitUrl } from './CharacterSprites.js';

// Mengelola layar judul, pilih karakter, modal konfirmasi Kakek, hitung mundur 5→1, dan layar ending.

export class ClimaxSystem {
  constructor(
    uiLayer,
    {
      onStart = null,
      onSelectCharacter = null,
      onReplay = null,
      onCountdownTick = null,
      onToggleMute = null,
    } = {}
  ) {
    this.uiLayer = uiLayer;
    this.onStart = onStart;
    this.onSelectCharacter = onSelectCharacter;
    this.onReplay = onReplay;
    this.onCountdownTick = onCountdownTick;
    this.onToggleMute = onToggleMute;
    this.controlsOpen = false;
    this.selectedCharacterId = CHARACTER_SELECT_DATA.options[0].id;
    this.charCardMap = new Map();

    this.countdownActive = false;
    this.countdownValue = 5;
    this.countdownTimer = 0;
    this.promptActive = false;
    this.promptWaitTimer = 0;
    this.onCountdownLaunch = null;

    this.buildDom();
  }

  buildDom() {
    // 1. Layar Judul Gaya Persona (pita diagonal emas, kalender DES 31, judul miring, cut-in Raka)
    this.titleScreen = document.createElement('section');
    this.titleScreen.className = 'title-screen';
    this.titleScreen.setAttribute('aria-label', TITLE_DATA.title);

    const slashBg = document.createElement('div');
    slashBg.className = 'title-slash-bg';
    slashBg.setAttribute('aria-hidden', 'true');

    const calendar = document.createElement('div');
    calendar.className = 'persona-calendar';
    calendar.setAttribute('aria-hidden', 'true');
    const calMonth = document.createElement('div');
    calMonth.className = 'cal-month';
    calMonth.textContent = 'DES';
    const calDay = document.createElement('div');
    calDay.className = 'cal-day';
    calDay.textContent = '31';
    const calMeta = document.createElement('div');
    calMeta.className = 'cal-meta';
    calMeta.textContent = 'MALAM • 23:45';
    calendar.append(calMonth, calDay, calMeta);

    const titleHero = document.createElement('div');
    titleHero.className = 'title-hero';

    const titleSub = document.createElement('div');
    titleSub.className = 'title-subtitle';
    titleSub.textContent = TITLE_DATA.subtitle;

    const titleMain = document.createElement('h1');
    titleMain.className = 'title-heading';
    const line1 = document.createElement('span');
    line1.className = 'title-line-top';
    line1.textContent = 'SEBELUM JAM';
    const line2 = document.createElement('span');
    line2.className = 'title-line-accent';
    line2.textContent = 'DUA BELAS';
    titleMain.append(line1, line2);

    const titleDesc = document.createElement('p');
    titleDesc.className = 'title-tagline';
    titleDesc.textContent = TITLE_DATA.tagline;

    const ctaRow = document.createElement('div');
    ctaRow.className = 'title-cta-row';

    this.startBtn = document.createElement('button');
    this.startBtn.type = 'button';
    this.startBtn.className = 'primary-cta-btn persona-start-btn';
    this.startBtn.textContent = `${TITLE_DATA.startLabel.toUpperCase()} ▸`;
    this.handleStartClick = () => {
      this.showCharacterSelect();
    };
    this.startBtn.addEventListener('click', this.handleStartClick);

    const keyHint = document.createElement('span');
    keyHint.className = 'title-key-hint';
    keyHint.textContent = 'Enter / Spasi';

    ctaRow.append(this.startBtn, keyHint);
    titleHero.append(titleSub, titleMain, titleDesc, ctaRow);

    const cutin = document.createElement('div');
    cutin.className = 'title-raka-cutin';
    cutin.setAttribute('aria-hidden', 'true');
    const rakaUrl = getCharacterPortraitUrl('Raka');
    if (rakaUrl) {
      const cutinImg = document.createElement('img');
      cutinImg.src = rakaUrl;
      cutinImg.alt = '';
      cutin.appendChild(cutinImg);
    }

    this.titleScreen.append(slashBg, calendar, titleHero, cutin);

    // 1b. Layar Pilih Karakter (Raka / Violet) bergaya Persona
    this.charSelectScreen = document.createElement('section');
    this.charSelectScreen.className = 'char-select-screen';
    this.charSelectScreen.setAttribute('aria-label', CHARACTER_SELECT_DATA.title);
    this.charSelectScreen.hidden = true;

    const charPanel = document.createElement('div');
    charPanel.className = 'char-select-panel';

    const charHeader = document.createElement('div');
    charHeader.className = 'char-select-header';

    const charEyebrow = document.createElement('div');
    charEyebrow.className = 'char-select-eyebrow';
    charEyebrow.textContent = TITLE_DATA.subtitle;

    const charTitle = document.createElement('h2');
    charTitle.className = 'char-select-title';
    charTitle.textContent = CHARACTER_SELECT_DATA.title;

    const charSub = document.createElement('p');
    charSub.className = 'char-select-subtitle';
    charSub.textContent = CHARACTER_SELECT_DATA.subtitle;

    charHeader.append(charEyebrow, charTitle, charSub);

    const charGrid = document.createElement('div');
    charGrid.className = 'char-grid';

    for (const option of CHARACTER_SELECT_DATA.options) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'char-option';
      card.dataset.characterId = option.id;
      card.style.setProperty('--char-accent', option.accent);
      card.setAttribute('aria-pressed', 'false');

      const portraitWrap = document.createElement('div');
      portraitWrap.className = 'char-portrait-wrap';
      const portraitUrl = getCharacterPortraitUrl(option.name);
      if (portraitUrl) {
        const img = document.createElement('img');
        img.src = portraitUrl;
        img.alt = option.name;
        portraitWrap.appendChild(img);
      }

      const info = document.createElement('div');
      info.className = 'char-info';

      const nameEl = document.createElement('div');
      nameEl.className = 'char-name';
      nameEl.textContent = option.name;

      const roleEl = document.createElement('div');
      roleEl.className = 'char-role';
      roleEl.textContent = option.role;

      info.append(nameEl, roleEl);
      card.append(portraitWrap, info);

      card.addEventListener('click', () => {
        this.selectCharacter(option.id);
      });

      this.charCardMap.set(option.id, card);
      charGrid.appendChild(card);
    }

    const charActions = document.createElement('div');
    charActions.className = 'char-actions';

    this.charBackBtn = document.createElement('button');
    this.charBackBtn.type = 'button';
    this.charBackBtn.className = 'secondary-cta-btn';
    this.charBackBtn.textContent = CHARACTER_SELECT_DATA.backLabel;
    this.handleCharBackClick = () => {
      this.hideCharacterSelect();
      this.titleScreen.hidden = false;
    };
    this.charBackBtn.addEventListener('click', this.handleCharBackClick);

    this.charConfirmBtn = document.createElement('button');
    this.charConfirmBtn.type = 'button';
    this.charConfirmBtn.className = 'primary-cta-btn';
    this.handleCharConfirmClick = () => {
      this.confirmCharacter();
    };
    this.charConfirmBtn.addEventListener('click', this.handleCharConfirmClick);

    charActions.append(this.charBackBtn, this.charConfirmBtn);
    charPanel.append(charHeader, charGrid, charActions);
    this.charSelectScreen.appendChild(charPanel);
    this.syncCharacterSelectionUi();

    // 2. Modal Konfirmasi Kakek
    this.choiceModal = document.createElement('div');
    this.choiceModal.className = 'choice-modal';
    this.choiceModal.setAttribute('role', 'dialog');
    this.choiceModal.setAttribute('aria-label', 'Konfirmasi acara puncak');
    this.choiceModal.hidden = true;

    const choiceSpeaker = document.createElement('div');
    choiceSpeaker.className = 'dialogue-speaker';
    choiceSpeaker.style.setProperty('--speaker-accent', '#f5b971');
    choiceSpeaker.textContent = KAKEK_CONFIRM_DATA.speaker;

    const choiceMsg = document.createElement('p');
    choiceMsg.className = 'choice-message';
    choiceMsg.textContent = KAKEK_CONFIRM_DATA.message;

    const choiceActions = document.createElement('div');
    choiceActions.className = 'choice-actions';

    this.laterBtn = document.createElement('button');
    this.laterBtn.type = 'button';
    this.laterBtn.className = 'secondary-cta-btn';
    this.laterBtn.textContent = KAKEK_CONFIRM_DATA.laterLabel;

    this.nowBtn = document.createElement('button');
    this.nowBtn.type = 'button';
    this.nowBtn.className = 'primary-cta-btn';
    this.nowBtn.textContent = KAKEK_CONFIRM_DATA.nowLabel;

    choiceActions.append(this.laterBtn, this.nowBtn);
    this.choiceModal.append(choiceSpeaker, choiceMsg, choiceActions);

    // 3. Overlay Hitung Mundur
    this.countdownEl = document.createElement('div');
    this.countdownEl.className = 'countdown-overlay';
    this.countdownEl.hidden = true;

    this.countdownNumEl = document.createElement('div');
    this.countdownNumEl.className = 'countdown-number';
    this.countdownNumEl.textContent = '5';

    this.countdownBtn = document.createElement('button');
    this.countdownBtn.type = 'button';
    this.countdownBtn.className = 'countdown-press-btn';
    this.countdownBtn.textContent = 'TEKAN!';
    this.countdownBtn.hidden = true;
    this.handleCountdownPress = (event) => {
      event.preventDefault();
      event.stopPropagation();
      this.finishCountdown(true);
    };
    this.countdownBtn.addEventListener('pointerdown', this.handleCountdownPress);

    this.countdownEl.append(this.countdownNumEl, this.countdownBtn);

    // 4. Layar Ending
    this.endingScreen = document.createElement('section');
    this.endingScreen.className = 'ending-screen';
    this.endingScreen.setAttribute('aria-label', ENDING_SCREEN_DATA.title);
    this.endingScreen.hidden = true;

    const endingCard = document.createElement('div');
    endingCard.className = 'ending-card';

    const endingHeading = document.createElement('h2');
    endingHeading.className = 'ending-heading';
    endingHeading.textContent = ENDING_SCREEN_DATA.title;

    const endingSub = document.createElement('div');
    endingSub.className = 'ending-subtitle';
    endingSub.textContent = ENDING_SCREEN_DATA.subtitle;

    this.endingNoteEl = document.createElement('p');
    this.endingNoteEl.className = 'ending-note';

    this.replayBtn = document.createElement('button');
    this.replayBtn.type = 'button';
    this.replayBtn.className = 'primary-cta-btn';
    this.replayBtn.textContent = ENDING_SCREEN_DATA.replayLabel;
    this.handleReplayClick = () => {
      this.hideEnding();
      if (typeof this.onReplay === 'function') this.onReplay();
    };
    this.replayBtn.addEventListener('click', this.handleReplayClick);

    endingCard.append(endingHeading, endingSub, this.endingNoteEl, this.replayBtn);
    this.endingScreen.appendChild(endingCard);

    if (this.uiLayer) {
      this.uiLayer.append(
        this.titleScreen,
        this.charSelectScreen,
        this.choiceModal,
        this.countdownEl,
        this.endingScreen
      );
    }
  }

  getSelectedCharacter() {
    return (
      CHARACTER_SELECT_DATA.options.find((opt) => opt.id === this.selectedCharacterId) ||
      CHARACTER_SELECT_DATA.options[0]
    );
  }

  syncCharacterSelectionUi() {
    const selected = this.getSelectedCharacter();
    for (const [id, card] of this.charCardMap.entries()) {
      const active = id === selected.id;
      card.classList.toggle('is-selected', active);
      card.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
    this.charConfirmBtn.textContent = `Main sebagai ${selected.name} ▸`;
  }

  selectCharacter(characterId) {
    const found = CHARACTER_SELECT_DATA.options.find((opt) => opt.id === characterId);
    if (!found) return;
    this.selectedCharacterId = found.id;
    this.syncCharacterSelectionUi();
    if (typeof this.onSelectCharacter === 'function') {
      this.onSelectCharacter(found);
    }
  }

  showCharacterSelect() {
    this.titleScreen.hidden = true;
    this.charSelectScreen.hidden = false;
    this.syncCharacterSelectionUi();
  }

  hideCharacterSelect() {
    this.charSelectScreen.hidden = true;
  }

  isCharacterSelectActive() {
    return !this.charSelectScreen.hidden;
  }

  confirmCharacter() {
    const selected = this.getSelectedCharacter();
    this.hideCharacterSelect();
    this.hideTitle();
    if (typeof this.onStart === 'function') {
      this.onStart(selected);
    }
  }

  showTitle() {
    this.titleScreen.hidden = false;
    this.charSelectScreen.hidden = true;
    this.choiceModal.hidden = true;
    this.countdownEl.hidden = true;
    this.endingScreen.hidden = true;
  }

  syncMuteState() {
    // Tombol suara tampil langsung di HUD pojok kanan atas pada layout ini.
  }

  hideTitle() {
    this.titleScreen.hidden = true;
  }

  isTitleActive() {
    return !this.titleScreen.hidden;
  }

  showKakekChoice({ onLater, onNow }) {
    this.choiceModal.hidden = false;
    this.laterBtn.onclick = () => {
      this.choiceModal.hidden = true;
      if (typeof onLater === 'function') onLater();
    };
    this.nowBtn.onclick = () => {
      this.choiceModal.hidden = true;
      if (typeof onNow === 'function') onNow();
    };
  }

  isChoiceOpen() {
    return !this.choiceModal.hidden;
  }

  startCountdown(onLaunch) {
    this.countdownActive = true;
    this.countdownValue = 5;
    this.countdownTimer = 1.0;
    this.promptActive = false;
    this.promptWaitTimer = 0;
    this.onCountdownLaunch = onLaunch;

    this.countdownNumEl.textContent = '5';
    this.countdownBtn.hidden = true;
    this.countdownEl.hidden = false;
    if (typeof this.onCountdownTick === 'function') {
      this.onCountdownTick(5);
    }
  }

  isCountdownPromptActive() {
    return this.countdownActive && this.promptActive;
  }

  finishCountdown(perfect) {
    if (!this.countdownActive) return;
    const cb = this.onCountdownLaunch;
    this.countdownActive = false;
    this.promptActive = false;
    this.onCountdownLaunch = null;
    this.countdownEl.hidden = true;
    this.countdownBtn.hidden = true;
    if (typeof cb === 'function') {
      cb({ perfect });
    }
  }

  showEnding({ kakekPresent }) {
    this.endingNoteEl.textContent = kakekPresent
      ? ENDING_SCREEN_DATA.kakekPresentNote
      : ENDING_SCREEN_DATA.kakekAbsentNote;
    this.endingScreen.hidden = false;
  }

  hideEnding() {
    this.endingScreen.hidden = true;
  }

  isBlocking() {
    return (
      !this.titleScreen.hidden ||
      !this.charSelectScreen.hidden ||
      !this.choiceModal.hidden ||
      this.countdownActive ||
      !this.endingScreen.hidden
    );
  }

  triggerAction() {
    if (this.isTitleActive()) {
      this.showCharacterSelect();
      return true;
    }
    if (this.isCharacterSelectActive()) {
      this.confirmCharacter();
      return true;
    }
    if (this.isCountdownPromptActive()) {
      this.finishCountdown(true);
      return true;
    }
    return false;
  }

  update(dt) {
    if (!this.countdownActive) return;

    if (!this.promptActive) {
      this.countdownTimer -= dt;
      if (this.countdownTimer <= 0) {
        if (this.countdownValue > 1) {
          this.countdownValue -= 1;
          this.countdownNumEl.textContent = String(this.countdownValue);
          this.countdownTimer = 1.0;

          if (typeof this.onCountdownTick === 'function') {
            this.onCountdownTick(this.countdownValue);
          }

          if (this.countdownValue === 1) {
            this.promptActive = true;
            this.promptWaitTimer = 3.0;
            this.countdownBtn.hidden = false;
          }
        }
      }
    } else {
      // Tanpa hukuman gagal: jika lewat 3 detik, kembang api tetap meluncur otomatis.
      this.promptWaitTimer -= dt;
      if (this.promptWaitTimer <= 0) {
        this.finishCountdown(false);
      }
    }
  }

  dispose() {
    this.startBtn.removeEventListener('click', this.handleStartClick);
    this.charBackBtn.removeEventListener('click', this.handleCharBackClick);
    this.charConfirmBtn.removeEventListener('click', this.handleCharConfirmClick);
    this.countdownBtn.removeEventListener('pointerdown', this.handleCountdownPress);
    this.replayBtn.removeEventListener('click', this.handleReplayClick);
    this.titleScreen.remove();
    this.charSelectScreen.remove();
    this.choiceModal.remove();
    this.countdownEl.remove();
    this.endingScreen.remove();
  }
}
