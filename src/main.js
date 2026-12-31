import './style.css';
import { PixelRenderer } from './systems/PixelRenderer.js';
import { CameraRig } from './systems/CameraRig.js';
import { VillageScene } from './scenes/VillageScene.js';
import { Player } from './entities/Player.js';
import { Npc } from './entities/Npc.js';
import { CollectibleItem } from './entities/CollectibleItem.js';
import { InputSystem } from './systems/InputSystem.js';
import { DialogueSystem } from './systems/DialogueSystem.js';
import { InteractionSystem } from './systems/InteractionSystem.js';
import { QuestSystem } from './systems/QuestSystem.js';
import { EmberMiniGame } from './systems/EmberMiniGame.js';
import { FireworksSystem } from './systems/FireworksSystem.js';
import { ClimaxSystem } from './systems/ClimaxSystem.js';
import { AudioSystem } from './systems/AudioSystem.js';
import { NPCS, ENVIRONMENT_OBJECTS, SPEAKER_COLORS } from './data/dialogues.js';
import { QUEST_DEFS, QUEST_ITEMS, QUEST_DIALOGUES } from './data/quests.js';
import { CLIMAX_DIALOGUE, ENDING_LINES, ENDING_KAKEK_LINE } from './data/climax.js';

const appContainer = document.getElementById('app');
const uiLayer = document.getElementById('ui-layer');
const muteButton = document.getElementById('btn-toggle-mute');
if (!appContainer) {
  throw new Error('Elemen #app tidak ditemukan di index.html.');
}

const pixelRenderer = new PixelRenderer(appContainer);
const cameraRig = new CameraRig({
  aspect: window.innerWidth / Math.max(1, window.innerHeight),
  fov: 30,
});
const villageScene = new VillageScene({ isMobile: pixelRenderer.isMobile });
const player = new Player({ x: 0, z: 12.5 });
const audioSystem = new AudioSystem();
const dialogueSystem = new DialogueSystem(uiLayer, {
  onTypeChar: (speaker) => audioSystem.playDialogueBlip(speaker),
});
const interactionSystem = new InteractionSystem(uiLayer);
const questSystem = new QuestSystem(uiLayer, QUEST_DEFS);
const emberMiniGame = new EmberMiniGame(uiLayer, {
  onFeedback: (result) => {
    if (result === 'perfect') {
      audioSystem.playFanEmber();
      audioSystem.playPickup();
    } else if (result === 'good') {
      audioSystem.playFanEmber();
    } else {
      audioSystem.playUiClick();
    }
  },
});
const fireworksSystem = new FireworksSystem(villageScene.scene, {
  onBurst: (isBig) => audioSystem.playFirework(isBig),
});

let phase = 'title'; // 'title' | 'playing' | 'climax' | 'ending'
let climaxPauseTimer = 0;
let pendingEndingLines = false;
let kakekJoinedClimax = false;
let footstepTimer = 0;

const syncMuteButton = () => {
  const muted = audioSystem.isMuted();
  if (muteButton) {
    muteButton.textContent = muted ? 'Suara: Bisu' : 'Suara: On';
    muteButton.setAttribute('aria-pressed', muted ? 'true' : 'false');
  }
  if (typeof climaxSystem !== 'undefined') {
    climaxSystem.syncMuteState(muted);
  }
};

const toggleMute = () => {
  audioSystem.unlock();
  audioSystem.toggleMute();
  syncMuteButton();
};

if (muteButton) {
  muteButton.addEventListener('click', toggleMute);
}

const syncUiMode = () => {
  if (!uiLayer) return;
  uiLayer.classList.toggle('is-cinematic', phase !== 'playing');
};

const climaxSystem = new ClimaxSystem(uiLayer, {
  onSelectCharacter: (selected) => {
    audioSystem.unlock();
    audioSystem.playUiClick();
    if (selected) {
      player.setCharacter(selected.id);
      dialogueSystem.setPlayerName(selected.name);
    }
  },
  onStart: (selected) => {
    if (selected) {
      player.setCharacter(selected.id);
      dialogueSystem.setPlayerName(selected.name);
    }
    audioSystem.unlock().then(() => {
      audioSystem.setMusicMode('village');
      audioSystem.playUiClick();
    });
    phase = 'playing';
    cameraRig.setMode('follow');
    syncUiMode();
    questSystem.showToast('Sapa Ibu di dekat gapura untuk memulai.');
  },
  onReplay: () => {
    audioSystem.playUiClick();
    resetGame();
  },
  onCountdownTick: (val) => {
    audioSystem.playCountdownTick(val === 1);
  },
  onToggleMute: toggleMute,
});

const handleInteract = () => {
  audioSystem.unlock();
  if (
    climaxSystem.isTitleActive() ||
    climaxSystem.isCharacterSelectActive() ||
    climaxSystem.isCountdownPromptActive()
  ) {
    climaxSystem.triggerAction();
    return;
  }
  if (emberMiniGame.isActive()) {
    emberMiniGame.fan();
    return;
  }
  if (dialogueSystem.isActive()) {
    dialogueSystem.advance();
    return;
  }
  if (phase !== 'playing' || climaxSystem.isChoiceOpen()) return;
  interactionSystem.trigger();
};

const inputSystem = new InputSystem(uiLayer, {
  onInteract: handleInteract,
  onToggleQuestLog: () => {
    if (phase === 'playing') {
      audioSystem.playUiClick();
      questSystem.togglePanel();
    }
  },
  onToggleMute: toggleMute,
});

// Buka AudioContext dan aktifkan musik latar sejak di layar judul (patuh kebijakan autoplay browser).
const handleFirstGesture = () => {
  audioSystem.setMusicMode('village');
  audioSystem.unlock();
  window.removeEventListener('pointerdown', handleFirstGesture);
  window.removeEventListener('keydown', handleFirstGesture);
};
window.addEventListener('pointerdown', handleFirstGesture, { once: true });
window.addEventListener('keydown', handleFirstGesture, { once: true });

// Coba mulai musik langsung saat halaman dimuat (berjalan otomatis bila browser mengizinkan autoplay).
audioSystem.setMusicMode('village');
audioSystem.unlock();

villageScene.scene.add(player.group);

const npcs = [];
const npcMap = new Map();
const npcObstacleIndex = new Map();

const moveNpcTo = (id, x, z) => {
  const npc = npcMap.get(id);
  if (!npc) return;
  npc.setPosition(x, z);
  const obsIdx = npcObstacleIndex.get(id);
  if (obsIdx !== undefined) {
    villageScene.updateObstacle(obsIdx, npc.getCollider());
  }
  interactionSystem.updateTargetPosition(id, x, z);
};

const syncNpcMarkers = () => {
  if (phase !== 'playing') {
    for (const npc of npcs) npc.setMarker(null);
    return;
  }

  const opening = questSystem.getState('taruh_tas');
  const lampion = questSystem.getState('lampion');
  const bara = questSystem.getState('bara');
  const terompet = questSystem.getState('terompet');
  const kakek = questSystem.getState('kakek');

  const ibuMarker =
    opening.status === 'available'
      ? 'available'
      : questSystem.isMandatoryAllDone()
        ? 'ready'
        : null;
  npcMap.get('ibu')?.setMarker(ibuMarker);

  npcMap
    .get('pak_rt')
    ?.setMarker(
      lampion.status === 'available'
        ? 'available'
        : lampion.status === 'ready'
          ? 'ready'
          : null
    );

  npcMap
    .get('bu_sari')
    ?.setMarker(
      bara.status === 'available'
        ? 'available'
        : bara.status === 'active' && bara.progress >= 1
          ? 'ready'
          : null
    );

  npcMap
    .get('dito')
    ?.setMarker(
      terompet.status === 'available'
        ? 'available'
        : terompet.status === 'ready'
          ? 'ready'
          : null
    );

  npcMap.get('kakek_wiryo')?.setMarker(kakek.status === 'available' ? 'available' : null);
};

const items = [];
const syncItemVisibility = () => {
  for (const item of items) {
    const qState = questSystem.getState(item.questId);
    const shouldShow = qState.status === 'active' && !item.collected;
    item.setVisible(shouldShow);
  }
  syncNpcMarkers();
};

const beginClimax = () => {
  phase = 'climax';
  kakekJoinedClimax = questSystem.getState('kakek').status === 'completed';
  questSystem.setPanelOpen(false);
  syncUiMode();
  syncNpcMarkers();

  player.position.set(0, 0, -4.6);
  player.facing = 'up';
  player.group.position.copy(player.position);

  moveNpcTo('ibu', -1.8, -5.8);
  moveNpcTo('pak_rt', 0, -8.2);
  moveNpcTo('bu_sari', -3.6, -7.2);
  moveNpcTo('dito', 2.0, -5.4);
  if (kakekJoinedClimax) {
    moveNpcTo('kakek_wiryo', 3.7, -7.0);
  }

  cameraRig.setMode('climax');

  dialogueSystem.start(CLIMAX_DIALOGUE, {
    speakerColors: SPEAKER_COLORS,
    onComplete: () => {
      climaxSystem.startCountdown(({ perfect }) => {
        fireworksSystem.start({ bigOpening: perfect });
        climaxPauseTimer = 3.8;
        pendingEndingLines = true;
      });
    },
  });
};

const resetGame = () => {
  fireworksSystem.stop();
  dialogueSystem.close();
  emberMiniGame.close();
  questSystem.reset();

  villageScene.setPlazaLanternsLit(false);
  villageScene.setEmberBoosted(false);
  villageScene.setRakaBagPlaced(false);
  player.setCarryingBag(true);

  player.position.set(0, 0, 12.5);
  player.facing = 'down';
  player.velocity.set(0, 0);
  player.group.position.copy(player.position);

  for (const cfg of NPCS) {
    moveNpcTo(cfg.id, cfg.position.x, cfg.position.z);
  }
  for (const item of items) {
    item.reset();
  }

  climaxPauseTimer = 0;
  pendingEndingLines = false;
  kakekJoinedClimax = false;
  phase = 'title';
  audioSystem.setMusicMode('village');
  cameraRig.setMode('title');
  climaxSystem.showTitle();
  syncUiMode();
  syncNpcMarkers();
};

const handleNpcInteract = (npcId) => {
  if (npcId === 'ibu') {
    const opening = questSystem.getState('taruh_tas');
    if (opening.status === 'available') {
      dialogueSystem.start(QUEST_DIALOGUES.ibu.pembuka, {
        speakerColors: SPEAKER_COLORS,
        onComplete: () => {
          questSystem.setStatus('taruh_tas', 'active', {
            toast: 'Tugas baru: Taruh tas di teras rumah',
          });
          syncNpcMarkers();
        },
      });
      return;
    }
    if (opening.status === 'active') {
      dialogueSystem.start(QUEST_DIALOGUES.ibu.pengingat_tas, { speakerColors: SPEAKER_COLORS });
      return;
    }
    if (questSystem.isMandatoryAllDone()) {
      const kakekDone = questSystem.getState('kakek').status === 'completed';
      if (!kakekDone) {
        climaxSystem.showKakekChoice({
          onLater: () => {
            audioSystem.playUiClick();
            questSystem.showToast('Kakek Wiryo ada di pos ronda (timur laut).');
          },
          onNow: () => {
            audioSystem.playUiClick();
            beginClimax();
          },
        });
      } else {
        beginClimax();
      }
      return;
    }
    dialogueSystem.start(QUEST_DIALOGUES.ibu.di_lapangan, { speakerColors: SPEAKER_COLORS });
    return;
  }

  if (npcId === 'pak_rt') {
    const q = questSystem.getState('lampion');
    if (q.status === 'locked') {
      dialogueSystem.start(QUEST_DIALOGUES.pak_rt.sebelum_taruh_tas, {
        speakerColors: SPEAKER_COLORS,
      });
      return;
    }
    if (q.status === 'available') {
      dialogueSystem.start(QUEST_DIALOGUES.pak_rt.belum_diambil, {
        speakerColors: SPEAKER_COLORS,
        onComplete: () => {
          questSystem.setStatus('lampion', 'active', {
            toast: 'Tugas baru: Cari 3 lampion Pak RT (0/3)',
          });
          syncItemVisibility();
        },
      });
      return;
    }
    if (q.status === 'active') {
      dialogueSystem.start(QUEST_DIALOGUES.pak_rt.sedang_berjalan(q.progress), {
        speakerColors: SPEAKER_COLORS,
      });
      return;
    }
    if (q.status === 'ready') {
      dialogueSystem.start(QUEST_DIALOGUES.pak_rt.siap_lapor, {
        speakerColors: SPEAKER_COLORS,
        onComplete: () => {
          audioSystem.playQuestComplete();
          villageScene.setPlazaLanternsLit(true);
          questSystem.setStatus('lampion', 'completed', {
            toast: 'Selesai: Lampion lapangan menyala!',
          });
          syncNpcMarkers();
        },
      });
      return;
    }
    dialogueSystem.start(QUEST_DIALOGUES.pak_rt.selesai, { speakerColors: SPEAKER_COLORS });
    return;
  }

  if (npcId === 'bu_sari') {
    const q = questSystem.getState('bara');
    if (q.status === 'locked') {
      dialogueSystem.start(QUEST_DIALOGUES.bu_sari.sebelum_taruh_tas, {
        speakerColors: SPEAKER_COLORS,
      });
      return;
    }
    if (q.status === 'available') {
      dialogueSystem.start(QUEST_DIALOGUES.bu_sari.belum_diambil, {
        speakerColors: SPEAKER_COLORS,
        onComplete: () => {
          questSystem.setStatus('bara', 'active', {
            toast: 'Tugas baru: Ambil arang di depan warung',
          });
          syncItemVisibility();
        },
      });
      return;
    }
    if (q.status === 'active' && q.progress < 1) {
      dialogueSystem.start(QUEST_DIALOGUES.bu_sari.sedang_berjalan, {
        speakerColors: SPEAKER_COLORS,
      });
      return;
    }
    if (q.status === 'active' && q.progress >= 1) {
      dialogueSystem.start(QUEST_DIALOGUES.bu_sari.siap_kipas, {
        speakerColors: SPEAKER_COLORS,
        onComplete: () => {
          emberMiniGame.start(() => {
            audioSystem.playQuestComplete();
            villageScene.setEmberBoosted(true);
            dialogueSystem.start(QUEST_DIALOGUES.bu_sari.setelah_kipas, {
              speakerColors: SPEAKER_COLORS,
              onComplete: () => {
                questSystem.setProgress('bara', 2);
                questSystem.setStatus('bara', 'completed', {
                  toast: 'Selesai: Bara Bu Sari menyala!',
                });
                syncNpcMarkers();
              },
            });
          });
        },
      });
      return;
    }
    dialogueSystem.start(QUEST_DIALOGUES.bu_sari.selesai, { speakerColors: SPEAKER_COLORS });
    return;
  }

  if (npcId === 'dito') {
    const q = questSystem.getState('terompet');
    if (q.status === 'locked') {
      dialogueSystem.start(QUEST_DIALOGUES.dito.sebelum_taruh_tas, {
        speakerColors: SPEAKER_COLORS,
      });
      return;
    }
    if (q.status === 'available') {
      dialogueSystem.start(QUEST_DIALOGUES.dito.belum_diambil, {
        speakerColors: SPEAKER_COLORS,
        onComplete: () => {
          questSystem.setStatus('terompet', 'active', {
            toast: 'Tugas baru: Cari karton & lem (0/2)',
          });
          syncItemVisibility();
        },
      });
      return;
    }
    if (q.status === 'active') {
      dialogueSystem.start(QUEST_DIALOGUES.dito.sedang_berjalan(q.progress), {
        speakerColors: SPEAKER_COLORS,
      });
      return;
    }
    if (q.status === 'ready') {
      dialogueSystem.start(QUEST_DIALOGUES.dito.siap_lapor, {
        speakerColors: SPEAKER_COLORS,
        onComplete: () => {
          audioSystem.playQuestComplete();
          questSystem.setStatus('terompet', 'completed', {
            toast: 'Selesai: Terompet Dito siap dibuat!',
          });
          syncNpcMarkers();
        },
      });
      return;
    }
    dialogueSystem.start(QUEST_DIALOGUES.dito.selesai, { speakerColors: SPEAKER_COLORS });
    return;
  }

  if (npcId === 'kakek_wiryo') {
    const q = questSystem.getState('kakek');
    if (q.status === 'locked') {
      dialogueSystem.start(QUEST_DIALOGUES.kakek_wiryo.sebelum_taruh_tas, {
        speakerColors: SPEAKER_COLORS,
      });
      return;
    }
    if (q.status !== 'completed') {
      dialogueSystem.start(QUEST_DIALOGUES.kakek_wiryo.belum_diambil, {
        speakerColors: SPEAKER_COLORS,
        onComplete: () => {
          audioSystem.playQuestComplete();
          moveNpcTo('kakek_wiryo', 5.8, -6.2);
          questSystem.setProgress('kakek', 1);
          questSystem.setStatus('kakek', 'completed', {
            toast: 'Selesai: Kakek Wiryo ikut ke lapangan!',
          });
          syncNpcMarkers();
        },
      });
      return;
    }
    dialogueSystem.start(QUEST_DIALOGUES.kakek_wiryo.selesai, { speakerColors: SPEAKER_COLORS });
  }
};

for (const cfg of NPCS) {
  const npc = new Npc(cfg);
  npcs.push(npc);
  npcMap.set(npc.id, npc);
  villageScene.scene.add(npc.group);
  const obsIdx = villageScene.addObstacle(npc.getCollider());
  npcObstacleIndex.set(npc.id, obsIdx);

  interactionSystem.registerTarget({
    id: npc.id,
    x: npc.position.x,
    z: npc.position.z,
    indicatorY: npc.indicatorY,
    radius: npc.radius,
    label: `Bicara ke ${npc.name}`,
    onInteract: () => handleNpcInteract(npc.id),
  });
}

for (const itemCfg of QUEST_ITEMS) {
  const item = new CollectibleItem(itemCfg);
  item.setVisible(false);
  items.push(item);
  villageScene.scene.add(item.group);

  interactionSystem.registerTarget({
    id: item.id,
    x: item.position.x,
    z: item.position.z,
    indicatorY: item.indicatorY,
    radius: 2.3,
    label: item.label,
    isEnabled: () => item.isAvailable(),
    onInteract: () => {
      item.markCollected();
      audioSystem.playPickup();
      dialogueSystem.start(item.pickupDialogue, {
        speakerColors: SPEAKER_COLORS,
        onComplete: () => {
          if (item.questId === 'bara') {
            questSystem.setProgress('bara', 1, {
              toast: 'Arang diambil! Kembali ke Bu Sari untuk mengipasi bara.',
            });
          } else {
            questSystem.addProgress(item.questId, 1);
            const q = questSystem.getState(item.questId);
            const def = QUEST_DEFS.find((d) => d.id === item.questId);
            const toast =
              q.status === 'ready'
                ? `${def.title} lengkap! Kembali untuk melapor.`
                : `${def.unit}: ${q.progress}/${def.target}`;
            questSystem.showToast(toast);
          }
          syncItemVisibility();
        },
      });
    },
  });
}

for (const obj of ENVIRONMENT_OBJECTS) {
  const isBench = obj.id === 'bangku_rumah';
  interactionSystem.registerTarget({
    id: obj.id,
    x: obj.position.x,
    z: obj.position.z,
    indicatorY: obj.indicatorY,
    radius: obj.radius,
    label: obj.actionText,
    getLabel: isBench
      ? () =>
          questSystem.getState('taruh_tas').status !== 'completed' ? 'Taruh Tas' : obj.actionText
      : undefined,
    onInteract: () => {
      if (isBench && questSystem.getState('taruh_tas').status !== 'completed') {
        dialogueSystem.start(QUEST_DIALOGUES.bangku_taruh_tas, {
          speakerColors: SPEAKER_COLORS,
          onComplete: () => {
            audioSystem.playQuestComplete();
            villageScene.setRakaBagPlaced(true);
            player.setCarryingBag(false);
            questSystem.setProgress('taruh_tas', 1);
            questSystem.setStatus('taruh_tas', 'completed', {
              toast: 'Tas ditaruh! Sapa Pak RT, Bu Sari, Dito, atau Kakek Wiryo.',
            });
            moveNpcTo('ibu', 1.8, -6.2);
            questSystem.unlockVillageQuests();
            syncNpcMarkers();
          },
        });
        return;
      }
      dialogueSystem.start(obj.dialogue, { speakerColors: SPEAKER_COLORS });
    },
  });
}

pixelRenderer.initComposer(villageScene.scene, cameraRig.camera);
cameraRig.setMode('title');
syncUiMode();
syncMuteButton();
syncNpcMarkers();

let lastTime = performance.now();
let elapsed = 0;
let fps = 60;
let frameCount = 0;
let fpsTimer = 0;

window.__GAME__ = {
  stage: 7,
  rendererMode: pixelRenderer.isMobile ? 'hd2d-mobile' : 'hd2d',
  isMobile: pixelRenderer.isMobile,
  get phase() {
    return phase;
  },
  get character() {
    return player.characterId;
  },
  get muted() {
    return audioSystem.isMuted();
  },
  get audioAssetsLoaded() {
    return audioSystem.getLoadedAssets();
  },
  get fireworksActive() {
    return fireworksSystem.isActive();
  },
  get obstacleCount() {
    return villageScene.getColliders().obstacles.length;
  },
  get npcCount() {
    return npcs.length;
  },
  get activeTarget() {
    const t = interactionSystem.getActiveTarget();
    return t ? t.id : null;
  },
  get dialogueOpen() {
    return dialogueSystem.isActive();
  },
  get miniGameActive() {
    return emberMiniGame.isActive();
  },
  get quests() {
    return questSystem.getSummary();
  },
  get mandatoryDone() {
    return questSystem.isMandatoryAllDone();
  },
  get fov() {
    return cameraRig.camera.fov;
  },
  get cameraPosition() {
    const p = cameraRig.camera.position;
    return {
      x: Number(p.x.toFixed(2)),
      y: Number(p.y.toFixed(2)),
      z: Number(p.z.toFixed(2)),
    };
  },
  get playerPosition() {
    return {
      x: Number(player.position.x.toFixed(2)),
      y: Number(player.position.y.toFixed(2)),
      z: Number(player.position.z.toFixed(2)),
    };
  },
  get playerFacing() {
    return player.facing;
  },
  get isMoving() {
    return player.isMoving;
  },
  get fps() {
    return Math.round(fps);
  },
};

function loop(now) {
  const rawDt = (now - lastTime) / 1000;
  lastTime = now;
  const dt = Math.min(Math.max(rawDt, 0), 0.05);
  elapsed += dt;

  frameCount += 1;
  fpsTimer += dt;
  if (fpsTimer >= 0.5) {
    fps = frameCount / fpsTimer;
    frameCount = 0;
    fpsTimer = 0;
  }

  const isTalking = dialogueSystem.isActive();
  const isMiniGame = emberMiniGame.isActive();
  const isLocked = phase !== 'playing' || isTalking || isMiniGame || climaxSystem.isBlocking();
  const moveInput = isLocked ? { x: 0, z: 0 } : inputSystem.getMoveVector();
  const colliders = villageScene.getColliders();

  // Transparankan atap Rumah Raka saat pemain berada di belakangnya (menuju warung/arang).
  const behindHouse =
    player.position.x < -8.0 && player.position.z < 1.6 && player.position.z > -13.5;
  villageScene.setRakaHouseFaded(behindHouse);

  player.update(dt, moveInput, colliders, cameraRig.camera, elapsed);
  if (player.isMoving && phase === 'playing' && !isLocked) {
    footstepTimer -= dt;
    if (footstepTimer <= 0) {
      audioSystem.playFootstep();
      footstepTimer = 0.34;
    }
  } else {
    footstepTimer = 0.08;
  }

  for (const npc of npcs) {
    npc.update(cameraRig.camera, elapsed);
  }
  for (const item of items) {
    item.update(cameraRig.camera, elapsed);
  }
  villageScene.update(elapsed);
  fireworksSystem.update(dt);
  dialogueSystem.update(dt);
  questSystem.update(dt);
  emberMiniGame.update(dt);
  climaxSystem.update(dt);

  if (pendingEndingLines && climaxPauseTimer > 0) {
    climaxPauseTimer -= dt;
    if (climaxPauseTimer <= 0) {
      pendingEndingLines = false;
      audioSystem.setMusicMode('ending');
      const lines = kakekJoinedClimax ? [...ENDING_LINES, ENDING_KAKEK_LINE] : [...ENDING_LINES];
      dialogueSystem.start(lines, {
        speakerColors: SPEAKER_COLORS,
        onComplete: () => {
          phase = 'ending';
          syncUiMode();
          climaxSystem.showEnding({ kakekPresent: kakekJoinedClimax });
        },
      });
    }
  }

  interactionSystem.update(player.position, cameraRig.camera, isLocked);

  const activeTarget = interactionSystem.getActiveTarget();
  inputSystem.setActionState({
    ready: isMiniGame || isTalking || Boolean(activeTarget),
    label: isMiniGame ? 'Kipas!' : isTalking ? 'Lanjut' : 'Aksi',
  });

  if (phase === 'playing') {
    cameraRig.setTarget(player.position);
  }
  cameraRig.update(dt, elapsed);
  pixelRenderer.render(villageScene.scene, cameraRig.camera);

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);

window.addEventListener('beforeunload', () => {
  if (muteButton) {
    muteButton.removeEventListener('click', toggleMute);
  }
  audioSystem.dispose();
  climaxSystem.dispose();
  fireworksSystem.dispose();
  emberMiniGame.dispose();
  questSystem.dispose();
  interactionSystem.dispose();
  dialogueSystem.dispose();
  inputSystem.dispose();
  for (const item of items) {
    item.dispose();
  }
  for (const npc of npcs) {
    npc.dispose();
  }
  player.dispose();
  villageScene.dispose();
  pixelRenderer.dispose();
});
