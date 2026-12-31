import * as THREE from 'three';

// Generator tekstur pixel art prosedural 16-bit dengan NearestFilter agar tetap renyah di dunia HD-2D.

function createSeededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function finalizePixelTexture(canvas, { repeatX = 1, repeatY = 1, wrap = false } = {}) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.colorSpace = THREE.SRGBColorSpace;

  if (wrap) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeatX, repeatY);
  } else {
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
  }

  texture.needsUpdate = true;
  return texture;
}

// Mengecek apakah koordinat dunia berada di atas jalan setapak atau lingkaran lapangan.
export function isPathOrPlaza(wx, wz) {
  if (wx >= -2.6 && wx <= 2.6 && wz >= -11.5 && wz <= 17.0) return true;
  if (wx >= -14.5 && wx <= 2.0 && wz >= 6.8 && wz <= 11.0) return true;
  if (wx >= -15.0 && wx <= 2.0 && wz >= -8.9 && wz <= -4.8) return true;
  if (wx >= 1.5 && wx <= 15.6 && wz >= -9.6 && wz <= -5.8) return true;
  if (wx >= -6.3 && wx <= 6.3 && wz >= -12.0 && wz <= -2.0) return true;
  return false;
}

export function createGroundTexture() {
  // Peta 48x40 unit digambar pada 8 px/unit agar tekstur piksel konsisten di dunia 3D.
  const pxPerUnit = 8;
  const worldW = 48;
  const worldD = 40;
  const width = worldW * pxPerUnit;
  const height = worldD * pxPerUnit;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const rand = createSeededRandom(31122026);

  // Basis rumput malam biru-hijau yang tetap terbaca jelas di bawah cahaya bulan.
  ctx.fillStyle = '#1f3033';
  ctx.fillRect(0, 0, width, height);

  const grassPalette = ['#1b2a2d', '#233638', '#293f40', '#1d322c'];
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      const r = rand();
      if (r < 0.42) {
        ctx.fillStyle = grassPalette[Math.floor(rand() * grassPalette.length)];
        ctx.fillRect(x, y, 2, 2);
      } else if (r > 0.96) {
        ctx.fillStyle = '#365249';
        ctx.fillRect(x, y, 1, 2);
      }
    }
  }

  const toCanvasX = (wx) => Math.round((wx + worldW / 2) * pxPerUnit);
  const toCanvasY = (wz) => Math.round((wz + worldD / 2) * pxPerUnit);

  const drawPathRect = (wx1, wz1, wx2, wz2) => {
    const x = toCanvasX(Math.min(wx1, wx2));
    const y = toCanvasY(Math.min(wz1, wz2));
    const w = Math.abs(toCanvasX(wx2) - toCanvasX(wx1));
    const h = Math.abs(toCanvasY(wz2) - toCanvasY(wz1));

    // Tepi tanah gelap & batu pinggir.
    ctx.fillStyle = '#312a26';
    ctx.fillRect(x - 2, y - 2, w + 4, h + 4);

    // Permukaan jalan tanah hangat.
    ctx.fillStyle = '#52453a';
    ctx.fillRect(x, y, w, h);

    // Ubin batu setapak berpola longgar.
    const stoneColors = ['#695849', '#776452', '#473b32'];
    for (let py = y + 2; py < y + h - 2; py += 6) {
      for (let px = x + 2; px < x + w - 2; px += 6) {
        if (rand() < 0.74) {
          ctx.fillStyle = stoneColors[Math.floor(rand() * stoneColors.length)];
          const sw = 3 + Math.floor(rand() * 2);
          const sh = 3 + Math.floor(rand() * 2);
          const ox = Math.floor(rand() * 2);
          const oy = Math.floor(rand() * 2);
          ctx.fillRect(px + ox, py + oy, sw, sh);
        }
      }
    }
  };

  // Jalur utama selatan (gapura) menuju lapangan tengah-utara.
  drawPathRect(-2.2, -11, 2.2, 16.5);
  // Jalur barat daya ke rumah Raka dan Dito.
  drawPathRect(-14, 7.2, 1.5, 10.6);
  // Jalur barat laut ke warung dan Bu Sari.
  drawPathRect(-14.5, -8.5, 1.5, -5.2);
  // Jalur timur laut ke pos ronda Kakek Wiryo.
  drawPathRect(2, -9.2, 15.2, -6.2);
  // Area lapangan kampung di tengah-utara.
  drawPathRect(-5.8, -11.5, 5.8, -2.5);

  // Lingkaran kecil tengah lapangan sebagai penanda acara jam dua belas.
  const cx = toCanvasX(0);
  const cy = toCanvasY(-7);
  ctx.fillStyle = '#7e664f';
  ctx.beginPath();
  ctx.arc(cx, cy, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5c4d3e';
  ctx.beginPath();
  ctx.arc(cx, cy, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9c7c58';
  ctx.fillRect(cx - 2, cy - 2, 4, 4);

  // Bingkai batas kampung halus di pinggir peta.
  ctx.strokeStyle = '#121b1e';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, width - 4, height - 4);

  return finalizePixelTexture(canvas);
}

export function createLanternSpriteTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#2d1c16';
  ctx.fillRect(7, 1, 2, 2);
  ctx.fillRect(5, 3, 6, 1);

  ctx.fillStyle = '#d96b27';
  ctx.fillRect(4, 4, 8, 7);
  ctx.fillStyle = '#f5a642';
  ctx.fillRect(5, 5, 6, 5);

  ctx.fillStyle = '#fff3c4';
  ctx.fillRect(6, 6, 4, 3);

  ctx.fillStyle = '#b8501a';
  ctx.fillRect(4, 6, 1, 3);
  ctx.fillRect(11, 6, 1, 3);

  ctx.fillStyle = '#2d1c16';
  ctx.fillRect(5, 11, 6, 1);
  ctx.fillStyle = '#d96b27';
  ctx.fillRect(7, 12, 2, 2);
  ctx.fillStyle = '#f5a642';
  ctx.fillRect(7, 14, 2, 1);

  return finalizePixelTexture(canvas);
}

export function createGrassTuftTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, 16, 16);

  // Bilah rumput malam bertingkat dengan sedikit highlight di ujung atas.
  const drawBlade = (baseX, height, lean, colorDark, colorMid, colorTip) => {
    for (let i = 0; i < height; i++) {
      const t = i / height;
      const x = Math.round(baseX + lean * t * t);
      const y = 15 - i;
      ctx.fillStyle = t < 0.35 ? colorDark : t < 0.78 ? colorMid : colorTip;
      ctx.fillRect(x, y, 2 - (t > 0.65 ? 1 : 0), 1);
    }
  };

  drawBlade(2, 9, -2, '#1a2e2c', '#2b4d44', '#46735c');
  drawBlade(5, 12, -1, '#182b29', '#2f574b', '#548567');
  drawBlade(8, 13, 1, '#1b2f2c', '#325d4f', '#5f9472');
  drawBlade(11, 10, 2, '#182a28', '#294c42', '#47765e');
  drawBlade(6, 7, 0, '#1f3632', '#396857', '#679c78');

  // Sedikit ujung bunga liar hangat agar diorama terlihat hidup.
  ctx.fillStyle = '#e8c474';
  ctx.fillRect(9, 4, 1, 1);
  ctx.fillStyle = '#f5dea0';
  ctx.fillRect(3, 7, 1, 1);

  return finalizePixelTexture(canvas);
}

// Helper menggambar 1 frame sprite Raka (24x32) dengan detail 16-bit ekspresif.
function drawRakaFrame(ctx, ox, oy, dir, stepPhase) {
  const px = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(ox + x, oy + y, w, h);
  };

  // Warna palet Raka (mahasiswa rantau, hangat & kontras terhadap malam).
  const C = {
    outline: '#16141e',
    hairDark: '#23202d',
    hairLight: '#3c374b',
    skin: '#ebc09b',
    skinShade: '#d19b72',
    eye: '#1c1824',
    eyeShine: '#ffffff',
    scarf: '#f2e0be',
    scarfShade: '#cbb082',
    jacket: '#3a6a8c',
    jacketLight: '#548db3',
    jacketShade: '#264963',
    shirt: '#d9c9b2',
    pants: '#2b2d3c',
    pantsLight: '#3d4157',
    shoe: '#6e3f28',
    shoeShade: '#4a291a',
    bag: '#9e6234',
    bagLight: '#c27e46',
    bagShade: '#6e4220',
  };

  // Offset pantulan langkah.
  const bob = stepPhase === 1 || stepPhase === 3 ? -1 : 0;
  const legA = stepPhase === 1 ? -1 : stepPhase === 3 ? 1 : 0;
  const legB = -legA;

  const hy = bob; // offset kepala & badan

  if (dir === 'down') {
    // Sepatu & kaki.
    px(8, 28 + Math.max(0, legA), 3, 2, C.shoe);
    px(8, 30 + Math.max(0, legA), 3, 1, C.shoeShade);
    px(13, 28 + Math.max(0, legB), 3, 2, C.shoe);
    px(13, 30 + Math.max(0, legB), 3, 1, C.shoeShade);

    px(8, 23 + hy, 3, 6 + Math.min(0, legA), C.pants);
    px(13, 23 + hy, 3, 6 + Math.min(0, legB), C.pants);
    px(9, 24 + hy, 1, 3, C.pantsLight);
    px(14, 24 + hy, 1, 3, C.pantsLight);

    // Jaket & kaos dalam.
    px(6, 15 + hy, 12, 8, C.outline);
    px(7, 16 + hy, 10, 7, C.jacket);
    px(7, 16 + hy, 3, 6, C.jacketLight);
    px(14, 16 + hy, 3, 6, C.jacketShade);
    px(10, 16 + hy, 4, 6, C.shirt);
    // Tali tas ransel.
    px(8, 16 + hy, 1, 5, C.bagShade);
    px(15, 16 + hy, 1, 5, C.bagShade);

    // Lengan mengayun berlawanan kaki.
    px(5, 16 + hy + (legB < 0 ? -1 : 0), 2, 6, C.jacketShade);
    px(5, 22 + hy + (legB < 0 ? -1 : 0), 2, 2, C.skin);
    px(17, 16 + hy + (legA < 0 ? -1 : 0), 2, 6, C.jacketLight);
    px(17, 22 + hy + (legA < 0 ? -1 : 0), 2, 2, C.skin);

    // Syal krem hangat.
    px(7, 14 + hy, 10, 3, C.outline);
    px(8, 14 + hy, 8, 2, C.scarf);
    px(13, 16 + hy, 2, 4, C.scarf);
    px(14, 16 + hy, 1, 4, C.scarfShade);

    // Kepala & rambut ekspresif.
    px(6, 4 + hy, 12, 10, C.outline);
    px(7, 7 + hy, 10, 7, C.skin);
    px(7, 12 + hy, 10, 2, C.skinShade);

    // Mata dengan kilau.
    px(8, 9 + hy, 2, 3, C.eye);
    px(14, 9 + hy, 2, 3, C.eye);
    px(8, 9 + hy, 1, 1, C.eyeShine);
    px(14, 9 + hy, 1, 1, C.eyeShine);
    // Pipi hangat tipis.
    px(7, 11 + hy, 1, 1, '#e39b81');
    px(16, 11 + hy, 1, 1, '#e39b81');

    // Rambut berponi.
    px(6, 3 + hy, 12, 5, C.hairDark);
    px(5, 5 + hy, 2, 4, C.hairDark);
    px(17, 5 + hy, 2, 4, C.hairDark);
    px(7, 4 + hy, 7, 2, C.hairLight);
    px(8, 7 + hy, 2, 1, C.hairDark);
    px(12, 7 + hy, 3, 2, C.hairDark);
  } else if (dir === 'up') {
    // Sepatu & kaki tampak belakang.
    px(8, 28 + Math.max(0, legA), 3, 2, C.shoeShade);
    px(13, 28 + Math.max(0, legB), 3, 2, C.shoeShade);
    px(8, 23 + hy, 3, 6 + Math.min(0, legA), C.pants);
    px(13, 23 + hy, 3, 6 + Math.min(0, legB), C.pants);

    // Badan & jaket.
    px(6, 15 + hy, 12, 8, C.outline);
    px(7, 16 + hy, 10, 7, C.jacketShade);
    px(5, 16 + hy + (legB < 0 ? -1 : 0), 2, 6, C.jacket);
    px(17, 16 + hy + (legA < 0 ? -1 : 0), 2, 6, C.jacket);

    // Ransel besar cokelat khas mahasiswa rantau.
    px(7, 15 + hy, 10, 8, C.outline);
    px(8, 16 + hy, 8, 6, C.bag);
    px(8, 16 + hy, 8, 2, C.bagLight);
    px(9, 19 + hy, 6, 2, C.bagShade);
    px(11, 18 + hy, 2, 1, C.scarf);

    // Syal belakang.
    px(7, 14 + hy, 10, 2, C.scarfShade);
    px(8, 14 + hy, 8, 1, C.scarf);

    // Kepala tampak belakang.
    px(6, 3 + hy, 12, 11, C.outline);
    px(7, 4 + hy, 10, 10, C.hairDark);
    px(8, 5 + hy, 6, 3, C.hairLight);
    px(6, 9 + hy, 1, 2, C.skinShade);
    px(17, 9 + hy, 1, 2, C.skinShade);
  } else {
    // Profil kiri ('left') atau kanan ('right') via flip X di dalam frame.
    const isRight = dir === 'right';
    const fx = (x, w) => (isRight ? 24 - x - w : x);
    const fpx = (x, y, w, h, color) => {
      px(fx(x, w), y, w, h, color);
    };

    // Kaki belakang & depan.
    fpx(10 + legB * 2, 23 + hy, 4, 6, C.pants);
    fpx(10 + legB * 2, 28 + hy, 4, 2, C.shoeShade);
    fpx(10 + legA * 2, 23 + hy, 4, 6, C.pantsLight);
    fpx(9 + legA * 2, 28 + hy, 5, 2, C.shoe);

    // Tas ransel di punggung.
    fpx(14, 16 + hy, 5, 7, C.outline);
    fpx(15, 17 + hy, 3, 5, C.bag);
    fpx(15, 17 + hy, 3, 1, C.bagLight);

    // Jaket profil.
    fpx(8, 15 + hy, 7, 8, C.outline);
    fpx(9, 16 + hy, 5, 7, C.jacket);
    fpx(9, 16 + hy, 2, 6, C.jacketLight);

    // Lengan mengayun.
    const armShift = legB;
    fpx(10 + armShift, 17 + hy, 3, 5, C.jacketShade);
    fpx(10 + armShift, 22 + hy, 2, 2, C.skin);

    // Syal.
    fpx(8, 14 + hy, 7, 3, C.outline);
    fpx(9, 14 + hy, 5, 2, C.scarf);
    fpx(13, 16 + hy, 3, 2, C.scarfShade);

    // Kepala profil.
    fpx(7, 4 + hy, 10, 10, C.outline);
    fpx(7, 7 + hy, 8, 7, C.skin);
    fpx(8, 12 + hy, 6, 2, C.skinShade);

    // Mata ekspresif menghadap arah gerak.
    fpx(8, 9 + hy, 2, 3, C.eye);
    fpx(8, 9 + hy, 1, 1, C.eyeShine);

    // Rambut profil.
    fpx(7, 3 + hy, 10, 5, C.hairDark);
    fpx(13, 6 + hy, 4, 6, C.hairDark);
    fpx(9, 4 + hy, 6, 2, C.hairLight);
  }
}

export function createRakaSpriteSheet() {
  const frameW = 24;
  const frameH = 32;
  const cols = 4;
  const rows = 4;
  const dirs = ['down', 'up', 'left', 'right'];

  const canvas = document.createElement('canvas');
  canvas.width = frameW * cols;
  canvas.height = frameH * rows;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      drawRakaFrame(ctx, col * frameW, row * frameH, dirs[row], col);
    }
  }

  const texture = finalizePixelTexture(canvas);
  texture.repeat.set(1 / cols, 1 / rows);
  return { texture, cols, rows };
}

// --- Tekstur Pixel Art Bangunan & Lingkungan Diorama (Tahap 3) ---

export function createWallPlasterTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  const rand = createSeededRandom(4401);

  // Dinding plester krem hangat kampung.
  ctx.fillStyle = '#c8b496';
  ctx.fillRect(0, 0, 32, 32);

  for (let y = 0; y < 26; y += 2) {
    for (let x = 0; x < 32; x += 2) {
      const r = rand();
      if (r < 0.25) {
        ctx.fillStyle = '#bca788';
        ctx.fillRect(x, y, 2, 2);
      } else if (r > 0.82) {
        ctx.fillStyle = '#d4c2a6';
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }

  // Sedikit bayangan di bagian atas bawah atap.
  ctx.fillStyle = '#a48e70';
  ctx.fillRect(0, 0, 32, 2);

  // Lis dasar papan kayu/batu bawah.
  ctx.fillStyle = '#5c4636';
  ctx.fillRect(0, 26, 32, 1);
  ctx.fillStyle = '#735844';
  ctx.fillRect(0, 27, 32, 5);
  ctx.fillStyle = '#4f3c2e';
  for (let x = 0; x < 32; x += 8) {
    ctx.fillRect(x, 27, 1, 5);
  }

  return finalizePixelTexture(canvas, { repeatX: 2, repeatY: 1, wrap: true });
}

export function createWoodPlankTexture(baseColor = '#6e4930', darkColor = '#4c301e') {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  const rand = createSeededRandom(7712 + baseColor.charCodeAt(1) * 31);

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 32, 32);

  // Papan horizontal dengan serat halus dan celah antar papan.
  for (let y = 0; y < 32; y += 8) {
    ctx.fillStyle = darkColor;
    ctx.fillRect(0, y, 32, 1);

    for (let x = 0; x < 32; x += 2) {
      if (rand() < 0.35) {
        ctx.fillStyle = darkColor;
        ctx.fillRect(x, y + 1 + Math.floor(rand() * 6), 2, 1);
      } else if (rand() > 0.78) {
        ctx.fillStyle = 'rgba(255, 224, 182, 0.14)';
        ctx.fillRect(x, y + 2 + Math.floor(rand() * 4), 2, 1);
      }
    }

    // Sambungan paku vertikal bergantian.
    const seamX = y % 16 === 0 ? 10 : 22;
    ctx.fillStyle = darkColor;
    ctx.fillRect(seamX, y, 1, 8);
  }

  return finalizePixelTexture(canvas, { repeatX: 1, repeatY: 1, wrap: true });
}

export function createRoofTileTexture(baseColor = '#8f4431', shadeColor = '#5e291d') {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  const rand = createSeededRandom(8831 + baseColor.charCodeAt(1) * 19);

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 32, 32);

  // Susunan genteng bergelombang 4 baris x 4 kolom.
  for (let row = 0; row < 4; row++) {
    const y = row * 8;
    const offset = row % 2 === 0 ? 0 : 4;
    ctx.fillStyle = shadeColor;
    ctx.fillRect(0, y + 7, 32, 1);

    for (let x = -4; x < 36; x += 8) {
      const tx = x + offset;
      // Highlight atas genteng.
      ctx.fillStyle = 'rgba(255, 210, 175, 0.16)';
      ctx.fillRect(tx + 1, y + 1, 5, 2);
      // Celah antar genteng.
      ctx.fillStyle = shadeColor;
      ctx.fillRect(tx, y, 1, 8);
      if (rand() < 0.35) {
        ctx.fillStyle = 'rgba(30, 15, 10, 0.2)';
        ctx.fillRect(tx + 2, y + 3, 4, 3);
      }
    }
  }

  return finalizePixelTexture(canvas, { repeatX: 2, repeatY: 2, wrap: true });
}

export function createFoliageTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  const rand = createSeededRandom(9123);

  ctx.fillStyle = '#1f3a36';
  ctx.fillRect(0, 0, 32, 32);

  const palette = ['#172c2a', '#244740', '#2d574c', '#3b6b58', '#1c3531'];
  for (let i = 0; i < 120; i++) {
    const x = Math.floor(rand() * 30);
    const y = Math.floor(rand() * 30);
    ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
    ctx.fillRect(x, y, 2 + Math.floor(rand() * 2), 2 + Math.floor(rand() * 2));
  }

  // Sedikit kilau bulan lembut di tepi atas daun.
  for (let i = 0; i < 24; i++) {
    ctx.fillStyle = '#4f856f';
    ctx.fillRect(Math.floor(rand() * 31), Math.floor(rand() * 14), 2, 1);
  }

  return finalizePixelTexture(canvas, { repeatX: 1, repeatY: 1, wrap: true });
}

export function createGapuraSignTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');

  // Bingkai bambu/emas gelap.
  ctx.fillStyle = '#2d1c14';
  ctx.fillRect(0, 0, 160, 32);
  ctx.fillStyle = '#c89b4b';
  ctx.fillRect(2, 2, 156, 28);
  ctx.fillStyle = '#3c2419';
  ctx.fillRect(4, 4, 152, 24);

  // Teks jelas bergaya hangat.
  ctx.fillStyle = '#ffdf9a';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SELAMAT DATANG', 80, 17);

  // Hiasan sudut kecil.
  ctx.fillStyle = '#f2a447';
  ctx.fillRect(6, 6, 4, 4);
  ctx.fillRect(150, 6, 4, 4);
  ctx.fillRect(6, 22, 4, 4);
  ctx.fillRect(150, 22, 4, 4);

  return finalizePixelTexture(canvas);
}

export function createNoticeBoardTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 40;
  const ctx = canvas.getContext('2d');

  // Papan gabus kayu.
  ctx.fillStyle = '#4a3122';
  ctx.fillRect(0, 0, 64, 40);
  ctx.fillStyle = '#6c4930';
  ctx.fillRect(3, 3, 58, 34);

  // Kertas 1 (krem) — jadwal acara.
  ctx.fillStyle = '#f0e2c4';
  ctx.fillRect(7, 7, 22, 24);
  ctx.fillStyle = '#d9534f';
  ctx.fillRect(17, 5, 2, 3);
  ctx.fillStyle = '#5c4a3c';
  ctx.fillRect(10, 11, 16, 2);
  ctx.fillRect(10, 16, 14, 1);
  ctx.fillRect(10, 20, 16, 1);
  ctx.fillRect(10, 24, 12, 1);

  // Kertas 2 (kuning hangat) — catatan kecil.
  ctx.fillStyle = '#f7d983';
  ctx.fillRect(34, 8, 21, 16);
  ctx.fillStyle = '#3b6ea5';
  ctx.fillRect(43, 6, 2, 3);
  ctx.fillStyle = '#5c4a3c';
  ctx.fillRect(37, 13, 15, 1);
  ctx.fillRect(37, 17, 12, 1);
  ctx.fillRect(37, 20, 14, 1);

  // Kertas 3 (putih kecil).
  ctx.fillStyle = '#e8dfd1';
  ctx.fillRect(37, 26, 14, 9);
  ctx.fillStyle = '#c8803c';
  ctx.fillRect(43, 25, 2, 2);
  ctx.fillStyle = '#5c4a3c';
  ctx.fillRect(39, 29, 10, 1);
  ctx.fillRect(39, 32, 8, 1);

  return finalizePixelTexture(canvas);
}

export function createAwningStripeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 16;
  const ctx = canvas.getContext('2d');

  for (let x = 0; x < 32; x += 8) {
    ctx.fillStyle = x % 16 === 0 ? '#a83c32' : '#eadbc2';
    ctx.fillRect(x, 0, 8, 16);
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fillRect(x, 14, 8, 2);
  }

  return finalizePixelTexture(canvas, { repeatX: 2, repeatY: 1, wrap: true });
}

// --- Sprite Pixel 16-Bit untuk NPC Warga Kampung (Tahap 4) ---

const NPC_PALETTES = {
  ibu: {
    hairDark: '#2c2224',
    hairLight: '#4a3a3d',
    headWrap: '#c9785d',
    headWrapShade: '#96513b',
    skin: '#ebb894',
    skinShade: '#cc916b',
    top: '#8c4f5a',
    topLight: '#b06976',
    topShade: '#61343c',
    apron: '#efe1c6',
    skirt: '#3d3347',
    shoe: '#4f3224',
    hat: null,
    glasses: false,
  },
  pak_rt: {
    hairDark: '#292730',
    hairLight: '#4d4a57',
    skin: '#e0aa84',
    skinShade: '#bd845d',
    top: '#4b7a5e',
    topLight: '#669e7c',
    topShade: '#31543f',
    inner: '#eadec7',
    pants: '#2c3038',
    shoe: '#3d2a20',
    hat: 'peci',
    mustache: true,
    glasses: false,
  },
  bu_sari: {
    hairDark: '#2c2420',
    hairLight: '#4d3f38',
    headWrap: '#d99941',
    headWrapShade: '#a66f24',
    skin: '#e8b38e',
    skinShade: '#c78c65',
    top: '#b35c3e',
    topLight: '#d47957',
    topShade: '#7d3d27',
    apron: '#f2e6cf',
    skirt: '#47362e',
    shoe: '#4d3024',
    hat: null,
    glasses: false,
  },
  dito: {
    hairDark: '#1f1c29',
    hairLight: '#3c364d',
    skin: '#f0c3a0',
    skinShade: '#d49d76',
    top: '#e0ad3e',
    topLight: '#f5ca64',
    topShade: '#ad7d23',
    pants: '#355078',
    shoe: '#b84237',
    hat: 'cap',
    glasses: false,
  },
  kakek_wiryo: {
    hairDark: '#b8bac4',
    hairLight: '#dfe1e8',
    skin: '#dca882',
    skinShade: '#b8825d',
    top: '#6b7585',
    topLight: '#8995a8',
    topShade: '#4a5261',
    sarung: '#475978',
    sarungStripe: '#c4a97d',
    shoe: '#472e21',
    hat: 'peci_brown',
    mustache: true,
    glasses: true,
  },
};

export function createNpcSpriteTexture(preset = 'pak_rt') {
  const p = NPC_PALETTES[preset] || NPC_PALETTES.pak_rt;
  const canvas = document.createElement('canvas');
  canvas.width = 24;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 24, 32);

  const outline = '#16141e';
  const px = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };

  // Sepatu & bawahan.
  px(8, 29, 3, 2, p.shoe);
  px(13, 29, 3, 2, p.shoe);

  if (p.skirt) {
    px(7, 22, 10, 7, outline);
    px(8, 22, 8, 6, p.skirt);
    px(10, 22, 4, 6, p.topShade);
  } else if (p.sarung) {
    px(7, 21, 10, 8, outline);
    px(8, 22, 8, 6, p.sarung);
    px(8, 24, 8, 1, p.sarungStripe);
    px(8, 26, 8, 1, p.sarungStripe);
  } else {
    px(8, 23, 3, 6, p.pants);
    px(13, 23, 3, 6, p.pants);
  }

  // Badan / baju khas warga.
  px(6, 15, 12, 8, outline);
  px(7, 16, 10, 7, p.top);
  px(7, 16, 3, 6, p.topLight);
  px(14, 16, 3, 6, p.topShade);
  if (p.inner) {
    px(10, 16, 4, 6, p.inner);
  }
  if (p.apron) {
    px(9, 17, 6, 8, p.apron);
    px(10, 16, 4, 1, p.apron);
  }

  // Lengan.
  px(5, 16, 2, 6, p.topShade);
  px(5, 22, 2, 2, p.skin);
  px(17, 16, 2, 6, p.topLight);
  px(17, 22, 2, 2, p.skin);

  // Kepala.
  px(6, 4, 12, 11, outline);
  px(7, 7, 10, 7, p.skin);
  px(7, 12, 10, 2, p.skinShade);

  // Kerudung / rambut / topi.
  if (p.headWrap) {
    px(5, 4, 14, 11, outline);
    px(6, 5, 12, 3, p.headWrap);
    px(6, 8, 2, 7, p.headWrap);
    px(16, 8, 2, 7, p.headWrap);
    px(6, 13, 12, 3, p.headWrapShade);
    px(8, 7, 8, 7, p.skin);
    px(8, 12, 8, 2, p.skinShade);
  } else {
    px(6, 3, 12, 5, p.hairDark);
    px(7, 4, 7, 2, p.hairLight);
    px(5, 5, 2, 4, p.hairDark);
    px(17, 5, 2, 4, p.hairDark);
  }

  if (p.hat === 'peci') {
    px(6, 1, 12, 5, '#1d1c24');
    px(7, 2, 10, 1, '#393747');
  } else if (p.hat === 'peci_brown') {
    px(6, 1, 12, 5, '#473021');
    px(7, 2, 10, 1, '#6e4c36');
  } else if (p.hat === 'cap') {
    px(6, 2, 12, 4, '#b84237');
    px(5, 5, 14, 2, '#912f26');
    px(8, 3, 5, 1, '#e0675c');
  }

  // Mata ekspresif.
  px(8, 9, 2, 2, '#1c1824');
  px(14, 9, 2, 2, '#1c1824');
  px(8, 9, 1, 1, '#ffffff');
  px(14, 9, 1, 1, '#ffffff');

  if (p.glasses) {
    px(7, 9, 4, 1, '#2d2633');
    px(13, 9, 4, 1, '#2d2633');
    px(11, 10, 2, 1, '#2d2633');
  }

  if (p.mustache) {
    px(9, 12, 6, 1, p.hairDark);
  }

  // Pipi hangat tipis.
  px(7, 11, 1, 1, '#de947a');
  px(16, 11, 1, 1, '#de947a');

  return finalizePixelTexture(canvas);
}

// --- Tekstur Pixel Art Organik & Detail Arsitektur JRPG ---

export function createTreeCanopyTexture() {
  const size = 48;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);
  const rand = createSeededRandom(61231);

  // Bentuk rumpun dedaunan organik berlapis (bukan kotak).
  const puffs = [
    { x: 24, y: 15, r: 11 },
    { x: 15, y: 24, r: 11 },
    { x: 33, y: 24, r: 11 },
    { x: 24, y: 26, r: 12 },
    { x: 12, y: 31, r: 8 },
    { x: 36, y: 31, r: 8 },
    { x: 21, y: 33, r: 9 },
    { x: 29, y: 33, r: 9 },
  ];

  const fillCircle = (cx, cy, r, color) => {
    ctx.fillStyle = color;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if (x < 0 || y < 0 || x >= size || y >= size) continue;
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r + (rand() - 0.5) * 0.9) {
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  };

  // 1. Bayangan gelap dasar.
  for (const pf of puffs) fillCircle(pf.x, pf.y + 1, pf.r + 0.8, '#132422');
  // 2. Midtone gelap.
  for (const pf of puffs) fillCircle(pf.x, pf.y, pf.r - 0.6, '#1f3d37');
  // 3. Midtone hijau malam.
  for (const pf of puffs) fillCircle(pf.x - 1, pf.y - 2, pf.r * 0.78, '#2d574b');
  // 4. Highlight lembut cahaya bulan di bagian atas.
  for (let i = 0; i < 4; i++) {
    const pf = puffs[i];
    fillCircle(pf.x - 2, pf.y - 4, pf.r * 0.52, '#437862');
  }
  // Bintik daun individual halus.
  const leafColors = ['#5c9477', '#386957', '#18302c'];
  for (let i = 0; i < 85; i++) {
    const x = 6 + Math.floor(rand() * 36);
    const y = 6 + Math.floor(rand() * 32);
    const alpha = ctx.getImageData(x, y, 1, 1).data[3];
    if (alpha > 128) {
      ctx.fillStyle = y < 18 ? leafColors[0] : leafColors[Math.floor(rand() * 3)];
      ctx.fillRect(x, y, 2, 1);
    }
  }

  return finalizePixelTexture(canvas);
}

export function createWindowPaneTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');

  // Gradasi cahaya kaca hangat dari dalam rumah.
  const grad = ctx.createLinearGradient(0, 0, 0, 32);
  grad.addColorStop(0, '#ffd485');
  grad.addColorStop(0.55, '#ffbe61');
  grad.addColorStop(1, '#d98636');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 32);

  // Siluet tirai lembut di kiri & kanan.
  ctx.fillStyle = 'rgba(130, 62, 32, 0.28)';
  ctx.fillRect(2, 2, 5, 28);
  ctx.fillRect(25, 2, 5, 28);
  ctx.fillRect(2, 2, 28, 3);

  // Kilau diagonal halus.
  ctx.fillStyle = 'rgba(255, 250, 224, 0.55)';
  ctx.fillRect(8, 6, 4, 2);
  ctx.fillRect(10, 8, 3, 2);
  ctx.fillRect(18, 19, 4, 2);

  // Kusen & palang kayu '+'.
  ctx.fillStyle = '#472c1c';
  ctx.fillRect(0, 0, 32, 3);
  ctx.fillRect(0, 29, 32, 3);
  ctx.fillRect(0, 0, 3, 32);
  ctx.fillRect(29, 0, 3, 32);
  ctx.fillRect(15, 0, 2, 32);
  ctx.fillRect(0, 15, 32, 2);

  return finalizePixelTexture(canvas);
}

export function createDoorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 24;
  canvas.height = 40;
  const ctx = canvas.getContext('2d');

  // Kusen luar gelap.
  ctx.fillStyle = '#331f14';
  ctx.fillRect(0, 0, 24, 40);
  // Daun pintu kayu hangat.
  ctx.fillStyle = '#694028';
  ctx.fillRect(2, 2, 20, 38);

  // Panel atas & bawah berbingkai.
  ctx.fillStyle = '#4f2e1c';
  ctx.fillRect(5, 5, 14, 13);
  ctx.fillRect(5, 22, 14, 13);
  ctx.fillStyle = '#7d4e31';
  ctx.fillRect(6, 6, 12, 11);
  ctx.fillRect(6, 23, 12, 11);
  // Highlight tipis sisi kiri panel.
  ctx.fillStyle = '#996441';
  ctx.fillRect(6, 6, 2, 10);
  ctx.fillRect(6, 23, 2, 10);

  // Gagang pintu kuningan.
  ctx.fillStyle = '#f2c96b';
  ctx.fillRect(17, 20, 2, 3);
  ctx.fillStyle = '#a87d28';
  ctx.fillRect(17, 22, 2, 1);

  return finalizePixelTexture(canvas);
}

export function createWarungSignTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 24;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#2e1b12';
  ctx.fillRect(0, 0, 96, 24);
  ctx.fillStyle = '#a83c32';
  ctx.fillRect(2, 2, 92, 20);
  ctx.fillStyle = '#3b2418';
  ctx.fillRect(4, 4, 88, 16);

  ctx.fillStyle = '#ffe5a3';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WARUNG', 48, 12);

  return finalizePixelTexture(canvas);
}

// --- Ikon Penanda Tugas di Atas Kepala NPC (Tahap 7) ---

export function createMarkerTexture(type = 'available') {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 16, 16);

  if (type === 'arrow') {
    // Panah segitiga tegas mengarah ke bawah (biru-cyan) agar kontras dari lampu/lentera.
    const outline = '#0e1726';
    const body = '#4ad8f5';
    const shade = '#2498bd';
    const hi = '#bff4ff';

    const drawRow = (y, x0, x1, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(x0, y, x1 - x0 + 1, 1);
    };

    // Outline batang & kepala panah.
    ctx.fillStyle = outline;
    ctx.fillRect(5, 1, 6, 6);
    drawRow(6, 2, 13, outline);
    drawRow(7, 3, 12, outline);
    drawRow(8, 4, 11, outline);
    drawRow(9, 5, 10, outline);
    drawRow(10, 6, 9, outline);
    drawRow(11, 7, 8, outline);
    drawRow(12, 7, 8, outline);

    // Isi batang & kepala panah.
    ctx.fillStyle = body;
    ctx.fillRect(6, 2, 4, 5);
    drawRow(7, 4, 11, body);
    drawRow(8, 5, 10, body);
    drawRow(9, 6, 9, body);
    drawRow(10, 7, 8, shade);
    drawRow(11, 7, 8, shade);

    // Highlight atas tipis.
    ctx.fillStyle = hi;
    ctx.fillRect(6, 2, 2, 4);
    drawRow(7, 4, 7, hi);

    return finalizePixelTexture(canvas);
  }

  const isReady = type === 'ready';
  const fill = isReady ? '#7ae0a4' : '#f5b93d';
  const shade = isReady ? '#3d9964' : '#b87616';
  const ink = '#17131e';

  // Balon dialog bulat berbingkai gelap dengan simbol gelap pekat agar tidak meleleh di bloom.
  ctx.fillStyle = ink;
  ctx.fillRect(4, 1, 8, 12);
  ctx.fillRect(2, 3, 12, 8);
  ctx.fillRect(3, 2, 10, 10);
  ctx.fillRect(6, 13, 4, 2);

  ctx.fillStyle = shade;
  ctx.fillRect(3, 3, 10, 8);
  ctx.fillRect(4, 2, 8, 10);
  ctx.fillStyle = fill;
  ctx.fillRect(3, 3, 10, 6);
  ctx.fillRect(4, 2, 8, 8);

  // Simbol kontras gelap pekat.
  ctx.fillStyle = ink;
  if (isReady) {
    ctx.fillRect(7, 3, 2, 6);
    ctx.fillRect(5, 5, 6, 2);
    ctx.fillRect(6, 4, 4, 4);
  } else {
    ctx.fillRect(7, 3, 2, 4);
    ctx.fillRect(7, 8, 2, 2);
  }

  return finalizePixelTexture(canvas);
}

export function createItemSpriteTexture(preset = 'lampion') {
  if (preset === 'lampion') {
    return createLanternSpriteTexture();
  }

  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 16, 16);

  const px = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };

  if (preset === 'arang') {
    // Karung arang kecil terikat tali dengan sedikit debu hitam.
    px(4, 3, 8, 2, '#b0916d');
    px(6, 2, 4, 2, '#d4b894');
    px(5, 5, 6, 1, '#5e3c28');
    px(3, 6, 10, 7, '#1b1a20');
    px(4, 7, 8, 5, '#33313a');
    px(5, 8, 3, 2, '#4d4a57');
    px(9, 10, 2, 2, '#24222b');
    // Bongkahan arang mencuat di atas.
    px(5, 4, 2, 1, '#26242b');
    px(9, 4, 2, 1, '#45414d');
    // Label kertas koran kecil.
    px(6, 9, 4, 2, '#e3d5ba');
  } else if (preset === 'karton') {
    // Gulungan karton cokelat tebal diikat pita kuning.
    px(2, 6, 12, 6, '#5e3d24');
    px(3, 7, 10, 4, '#b8834d');
    px(3, 7, 10, 1, '#d9a46c');
    px(3, 10, 10, 1, '#8c5f34');
    // Ujung lubang gulungan.
    px(12, 7, 2, 4, '#5e3d24');
    px(13, 8, 1, 2, '#332013');
    // Pita pengikat.
    px(7, 6, 2, 6, '#f2ca64');
  } else if (preset === 'lem') {
    // Botol lem kertas putih dengan tutup oranye.
    px(6, 2, 4, 3, '#d96b27');
    px(7, 1, 2, 1, '#f5a642');
    px(5, 5, 6, 2, '#c8ced6');
    px(4, 7, 8, 7, '#2d3340');
    px(5, 8, 6, 5, '#f0f3f7');
    // Label biru-emas.
    px(5, 10, 6, 2, '#3a6a8c');
    px(6, 10, 4, 1, '#ffd966');
  }

  return finalizePixelTexture(canvas);
}
