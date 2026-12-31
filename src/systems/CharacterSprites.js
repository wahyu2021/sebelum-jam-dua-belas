import * as THREE from 'three';

// Generator sprite pixel art JRPG 16-bit (32x48 px per frame) dengan siluet organik,
// outline berwarna (hue-shifted), shading 4 tingkat, dan animasi syal/kedip mata.

const FRAME_W = 32;
const FRAME_H = 48;

function finalizeSpriteTexture(canvas, cols, rows) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.repeat.set(1 / cols, 1 / rows);
  texture.needsUpdate = true;
  return texture;
}

// Helper kanvas piksel per frame dengan dukungan cermin horizontal otomatis.
function createFramePainter(ctx, ox, oy, flipX = false) {
  const px = (x, y, color) => {
    if (!color) return;
    const rx = flipX ? FRAME_W - 1 - x : x;
    ctx.fillStyle = color;
    ctx.fillRect(ox + rx, oy + y, 1, 1);
  };

  const rect = (x, y, w, h, color) => {
    if (!color || w <= 0 || h <= 0) return;
    const rx = flipX ? FRAME_W - x - w : x;
    ctx.fillStyle = color;
    ctx.fillRect(ox + rx, oy + y, w, h);
  };

  // Menggambar baris horizontal (span) untuk membentuk kontur organik melengkung.
  const rows = (startY, spans, color) => {
    for (let i = 0; i < spans.length; i++) {
      const span = spans[i];
      if (!span) continue;
      rect(span[0], startY + i, span[1] - span[0] + 1, 1, color);
    }
  };

  // Menggambar kontur elips berisi warna dengan tepi lembut piksel demi piksel.
  const ellipse = (cx, cy, rx, ry, color) => {
    const x0 = Math.floor(cx - rx);
    const x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry);
    const y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) {
          px(x, y, color);
        }
      }
    }
  };

  // Menambahkan outline tipis otomatis di sekitar siluet berwarna pada area frame.
  const autoOutline = (outlineColor) => {
    const img = ctx.getImageData(ox, oy, FRAME_W, FRAME_H);
    const data = img.data;
    const isSolid = (x, y) => {
      if (x < 0 || y < 0 || x >= FRAME_W || y >= FRAME_H) return false;
      return data[(y * FRAME_W + x) * 4 + 3] > 20;
    };

    const hex = outlineColor.replace('#', '');
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);

    const out = new Uint8ClampedArray(data);
    for (let y = 0; y < FRAME_H; y++) {
      for (let x = 0; x < FRAME_W; x++) {
        const idx = (y * FRAME_W + x) * 4;
        if (data[idx + 3] > 20) continue;
        if (isSolid(x - 1, y) || isSolid(x + 1, y) || isSolid(x, y - 1) || isSolid(x, y + 1)) {
          out[idx] = r;
          out[idx + 1] = g;
          out[idx + 2] = b;
          out[idx + 3] = 255;
        }
      }
    }
    img.data.set(out);
    ctx.putImageData(img, ox, oy);
  };

  return { px, rect, rows, ellipse, autoOutline };
}

// --- Karakter Utama: Raka (4 arah x 4 frame, 32x48 px) ---

const RAKA = {
  outline: '#1f1928',
  hairHi: '#5a5070',
  hairMid: '#373047',
  hairDark: '#231e30',
  skinHi: '#f8d7b8',
  skinMid: '#eec09a',
  skinShade: '#d0946d',
  blush: '#e39682',
  eyeDark: '#1b1829',
  eyeIris: '#3e5e80',
  eyeShine: '#ffffff',
  scarfHi: '#fff3d6',
  scarfMid: '#edd4a6',
  scarfShade: '#bf9c68',
  jacketHi: '#6ca4cc',
  jacketMid: '#437399',
  jacketShade: '#2b4d6b',
  shirtHi: '#f2e8d8',
  shirtShade: '#c9b9a3',
  pantsHi: '#4a4d66',
  pantsMid: '#323447',
  pantsDark: '#212230',
  bootHi: '#9e5c3b',
  bootMid: '#6e3b24',
  bootDark: '#472415',
  bagHi: '#d48d4e',
  bagMid: '#a3612f',
  bagDark: '#693c1b',
  brass: '#f2c96b',
};

function drawRakaFrontBack(p, isBack, stepPhase, withBag = true) {
  const bob = stepPhase === 1 || stepPhase === 3 ? -1 : 0;
  const strideL = stepPhase === 1 ? -2 : stepPhase === 3 ? 1 : 0;
  const strideR = stepPhase === 1 ? 1 : stepPhase === 3 ? -2 : 0;
  const sway = stepPhase === 1 ? -1 : stepPhase === 3 ? 1 : 0;

  // --- Kaki & Sepatu Boot ---
  const drawLeg = (cx, stride, isLeft) => {
    const legTop = 33 + bob;
    const footY = 43 + stride + (bob === -1 ? 1 : 0);
    const legH = Math.max(7, footY - legTop);
    p.rect(cx - 2, legTop, 4, legH, RAKA.pantsMid);
    p.rect(cx + (isLeft ? -2 : 1), legTop, 1, legH, RAKA.pantsDark);
    p.rect(cx + (isLeft ? 0 : -1), legTop + 1, 1, legH - 2, RAKA.pantsHi);

    // Lipatan lutut halus.
    p.rect(cx - 2, legTop + 5, 4, 1, RAKA.pantsDark);

    // Sepatu boot melengkung.
    p.rect(cx - 2, footY - 1, 4, 3, RAKA.bootMid);
    p.rect(cx - 3 + (isLeft ? 0 : 1), footY + 1, 5, 2, RAKA.bootDark);
    p.rect(cx - 1, footY - 1, 2, 1, RAKA.bootHi);
    p.rect(cx - 2, footY + 3, 4, 1, RAKA.bootDark);
  };
  drawLeg(12, strideL, true);
  drawLeg(19, strideR, false);

  // --- Lengan dengan sedikit lekukan organik ---
  const armSwingL = strideR < 0 ? -1 : strideR > 0 ? 1 : 0;
  const armSwingR = strideL < 0 ? -1 : strideL > 0 ? 1 : 0;

  const drawArm = (side, swing) => {
    const dir = side === 'left' ? -1 : 1;
    const sx = side === 'left' ? 8 : 21;
    const sy = 23 + bob + (swing < 0 ? -1 : 0);
    const colOuter = side === 'left' ? RAKA.jacketHi : RAKA.jacketShade;
    const colInner = side === 'left' ? RAKA.jacketMid : RAKA.jacketMid;
    // Bahu melengkung + lengan bawah agak keluar.
    p.rect(sx + (dir < 0 ? 1 : 0), sy, 2, 3, colOuter);
    p.rect(sx, sy + 2, 3, 6, colOuter);
    p.rect(sx + (dir < 0 ? 2 : 0), sy + 2, 1, 6, colInner);
    // Manset jaket.
    p.rect(sx, sy + 7, 3, 1, RAKA.scarfShade);
    // Tangan.
    p.rect(sx + (dir < 0 ? 0 : 1), sy + 8, 2, 2, RAKA.skinMid);
    p.px(sx + (dir < 0 ? 0 : 2), sy + 8, RAKA.skinHi);
  };
  drawArm('left', armSwingL);
  drawArm('right', armSwingR);

  // --- Torso: Jaket Mahasiswa Rantau Berkerah & Pinggang Ramping ---
  const ty = 22 + bob;
  p.rows(
    ty,
    [
      [11, 20], // bahu atas
      [9, 22],  // bahu melandai
      [9, 22],
      [9, 22],
      [10, 21], // pinggang sedikit ramping
      [10, 21],
      [10, 21],
      [9, 22],  // keliman jaket melebar
      [9, 22],
      [9, 22],
      [10, 21],
      [10, 21],
    ],
    RAKA.jacketMid
  );

  // Highlight bahu kiri & bayangan kanan.
  p.rect(10, ty + 1, 2, 9, RAKA.jacketHi);
  p.rect(20, ty + 1, 2, 9, RAKA.jacketShade);
  p.rect(10, ty + 10, 12, 1, RAKA.jacketShade);

  if (!isBack) {
    // Kaos dalam krem terbuka di tengah jaket.
    p.rect(14, ty + 1, 4, 10, RAKA.shirtHi);
    p.rect(17, ty + 1, 1, 10, RAKA.shirtShade);
    // Saku jaket & kancing kuningan kecil.
    p.rect(10, ty + 6, 3, 2, RAKA.jacketShade);
    p.px(11, ty + 6, RAKA.jacketHi);
    p.rect(19, ty + 6, 2, 2, RAKA.jacketShade);
    // Tali tas ransel (hanya saat masih membawa tas).
    if (withBag) {
      p.rect(12, ty + 1, 1, 6, RAKA.bagDark);
      p.rect(19, ty + 1, 1, 6, RAKA.bagDark);
      p.px(12, ty + 4, RAKA.brass);
      p.px(19, ty + 4, RAKA.brass);
    }
    // Sabuk celana.
    p.rect(10, ty + 11, 12, 1, RAKA.bootDark);
    p.rect(15, ty + 11, 2, 1, RAKA.brass);
  } else if (withBag) {
    // Tas ransel kulit melengkung dengan gesper kuningan.
    p.ellipse(15.5, ty + 6.5, 5.4, 5.0, RAKA.bagMid);
    p.rect(11, ty + 3, 9, 3, RAKA.bagHi);
    p.rect(11, ty + 8, 9, 3, RAKA.bagDark);
    p.rect(12, ty + 6, 8, 1, RAKA.bagDark);
    p.rect(13, ty + 5, 2, 2, RAKA.brass);
    p.rect(17, ty + 5, 2, 2, RAKA.brass);
    // Saku depan tas.
    p.rect(13, ty + 8, 6, 3, RAKA.bagMid);
    p.rect(13, ty + 8, 6, 1, RAKA.bagHi);
    // Gulungan matras/syal di atas tas.
    p.rect(12, ty + 1, 8, 2, RAKA.scarfShade);
    p.rect(12, ty + 1, 7, 1, RAKA.scarfMid);
  } else {
    // Punggung jaket biru-abu rapi saat tas sudah ditaruh di teras.
    p.rect(11, ty + 2, 10, 8, RAKA.jacketMid);
    p.rect(15, ty + 2, 1, 8, RAKA.jacketShade);
    p.rect(11, ty + 1, 10, 1, RAKA.jacketHi);
    p.rect(10, ty + 10, 12, 1, RAKA.jacketShade);
    p.rect(11, ty + 11, 10, 1, RAKA.bootDark);
  }

  // --- Syal Krem Hangat (ujung berkibar mengikuti langkah) ---
  const sy = 20 + bob;
  p.ellipse(15.5, sy + 1.5, 6.2, 2.1, RAKA.scarfMid);
  p.rect(11, sy, 8, 1, RAKA.scarfHi);
  p.rect(11, sy + 3, 10, 1, RAKA.scarfShade);
  if (!isBack) {
    // Ekor syal jatuh & berkibar lembut ke kanan.
    const tailX = 18 + sway;
    p.rect(18, sy + 3, 3, 3, RAKA.scarfMid);
    p.rect(tailX, sy + 5, 3, 4, RAKA.scarfMid);
    p.px(tailX + 2, sy + 5, RAKA.scarfHi);
    p.rect(tailX, sy + 8, 3, 1, RAKA.scarfShade);
  }

  // --- Kepala Oval Proporsional JRPG ---
  const hy = bob;
  p.ellipse(15.5, 13.5 + hy, 6.8, 6.4, RAKA.skinMid);
  if (!isBack) {
    // Dagu lembut meruncing.
    p.rect(13, 19 + hy, 6, 1, RAKA.skinShade);
    p.rect(11, 18 + hy, 10, 1, RAKA.skinShade);
    // Highlight pipi & dahi.
    p.rect(11, 12 + hy, 2, 4, RAKA.skinHi);
    p.px(15, 14 + hy, RAKA.skinShade); // hidung kecil lembut
    p.px(15, 17 + hy, '#c47b68'); // senyum hangat tipis
    p.px(16, 17 + hy, '#c47b68');
    // Pipi merona hangat.
    p.px(10, 15 + hy, RAKA.blush);
    p.px(21, 15 + hy, RAKA.blush);

    // Mata JRPG vertikal ekspresif dengan kilau ganda.
    const drawEye = (ex) => {
      p.rect(ex, 12 + hy, 2, 4, RAKA.eyeDark);
      p.rect(ex, 14 + hy, 2, 2, RAKA.eyeIris);
      p.px(ex, 12 + hy, RAKA.eyeShine);
      p.px(ex + 1, 15 + hy, '#8cc5e8');
      // Alis tipis.
      p.rect(ex, 10 + hy, 2, 1, RAKA.hairDark);
    };
    drawEye(11);
    drawEye(18);
  }

  // --- Rambut Berhelai Bergelombang dengan Highlight Bulan ---
  p.ellipse(15.5, 8.2 + hy, 7.6, 5.4, RAKA.hairMid);
  // Highlight mahkota rambut.
  p.rows(
    4 + hy,
    [
      [12, 19],
      [10, 21],
      [9, 17],
    ],
    RAKA.hairHi
  );
  // Sisi rambut memeluk pipi.
  p.rect(8, 8 + hy, 2, 6, RAKA.hairMid);
  p.rect(22, 8 + hy, 2, 6, RAKA.hairMid);
  p.px(8, 13 + hy, RAKA.hairDark);
  p.px(23, 13 + hy, RAKA.hairDark);
  // Poni runcing berlapis.
  if (!isBack) {
    p.rows(
      8 + hy,
      [
        [9, 22],
        [9, 13],
        [10, 12],
      ],
      RAKA.hairMid
    );
    p.rect(14, 8 + hy, 3, 3, RAKA.hairDark);
    p.px(15, 11 + hy, RAKA.hairDark);
    p.rect(18, 8 + hy, 4, 2, RAKA.hairMid);
    p.px(21, 10 + hy, RAKA.hairDark);
    // Helai rambut kecil melayang di atas kepala (ahoge).
    p.px(16, 2 + hy, RAKA.hairHi);
    p.px(17, 2 + hy, RAKA.hairMid);
    p.px(15, 3 + hy, RAKA.hairHi);
  } else {
    p.ellipse(15.5, 12.5 + hy, 7.2, 6.2, RAKA.hairMid);
    p.rect(9, 12 + hy, 14, 5, RAKA.hairDark);
    p.rect(11, 17 + hy, 10, 2, RAKA.hairDark);
    p.rect(10, 6 + hy, 9, 2, RAKA.hairHi);
    p.px(15, 2 + hy, RAKA.hairHi);
    p.px(16, 2 + hy, RAKA.hairMid);
  }

  p.autoOutline(RAKA.outline);
}

function drawRakaSide(p, stepPhase, withBag = true) {
  const bob = stepPhase === 1 || stepPhase === 3 ? -1 : 0;
  const legA = stepPhase === 1 ? -3 : stepPhase === 3 ? 3 : 0;
  const legB = -legA;
  const scarfFlutter = stepPhase === 1 ? 2 : stepPhase === 3 ? 1 : 0;

  // --- Kaki belakang ---
  const drawSideLeg = (shift, isFront) => {
    const legCol = isFront ? RAKA.pantsMid : RAKA.pantsDark;
    const bootCol = isFront ? RAKA.bootMid : RAKA.bootDark;
    const top = 33 + bob;
    const fx = 14 + shift;
    p.rect(fx, top, 4, 10, legCol);
    if (isFront) p.rect(fx, top + 1, 1, 8, RAKA.pantsHi);
    // Boot profil menghadap kiri.
    p.rect(fx - 1, 42 + bob, 5, 3, bootCol);
    p.rect(fx - 2, 44 + bob, 6, 1, RAKA.bootDark);
    if (isFront) p.rect(fx, 42 + bob, 2, 1, RAKA.bootHi);
  };
  drawSideLeg(legB, false);

  // --- Tas ransel besar melengkung di punggung (hilang setelah ditaruh di teras) ---
  const ty = 22 + bob;
  if (withBag) {
    p.ellipse(20.5, ty + 6.5, 3.8, 5.2, RAKA.bagMid);
    p.rect(19, ty + 2, 4, 2, RAKA.bagHi);
    p.rect(20, ty + 8, 4, 3, RAKA.bagDark);
    p.px(22, ty + 5, RAKA.brass);
  }

  // --- Kaki depan ---
  drawSideLeg(legA, true);

  // --- Torso Jaket Profil ---
  p.rows(
    ty,
    [
      [13, 19],
      [12, 19],
      [12, 19],
      [12, 19],
      [13, 19],
      [13, 19],
      [13, 19],
      [12, 19],
      [12, 20],
      [12, 20],
      [13, 19],
      [13, 19],
    ],
    RAKA.jacketMid
  );
  p.rect(12, ty + 1, 2, 9, RAKA.jacketHi);
  p.rect(18, ty + 1, 2, 9, RAKA.jacketShade);
  p.rect(12, ty + 11, 7, 1, RAKA.bootDark);

  // Lengan profil mengayun.
  const armX = 14 - Math.round(legA * 0.5);
  p.rect(armX, ty + 2, 3, 7, RAKA.jacketShade);
  p.rect(armX, ty + 2, 1, 6, RAKA.jacketHi);
  p.rect(armX, ty + 9, 2, 2, RAKA.skinMid);

  // --- Syal dengan ekor berkibar ke belakang saat berjalan ---
  const sy = 20 + bob;
  p.ellipse(15.5, sy + 1.5, 5.2, 2.0, RAKA.scarfMid);
  p.rect(12, sy, 6, 1, RAKA.scarfHi);
  p.rect(18, sy + 2, 5 + scarfFlutter, 2, RAKA.scarfMid);
  p.rect(19, sy + 3, 4 + scarfFlutter, 1, RAKA.scarfShade);

  // --- Kepala Profil ---
  const hy = bob;
  p.ellipse(14.5, 13.5 + hy, 6.2, 6.4, RAKA.skinMid);
  p.rect(10, 12 + hy, 2, 5, RAKA.skinHi);
  p.px(8, 14 + hy, RAKA.skinMid); // hidung profil lembut
  p.px(9, 17 + hy, '#c47b68');
  p.px(11, 15 + hy, RAKA.blush);

  // Mata profil besar ekspresif.
  p.rect(10, 12 + hy, 2, 4, RAKA.eyeDark);
  p.rect(10, 14 + hy, 2, 2, RAKA.eyeIris);
  p.px(10, 12 + hy, RAKA.eyeShine);
  p.rect(10, 10 + hy, 3, 1, RAKA.hairDark);

  // Rambut profil bervolume ke belakang.
  p.ellipse(15.5, 8.2 + hy, 7.2, 5.4, RAKA.hairMid);
  p.ellipse(19.0, 12.0 + hy, 3.8, 5.2, RAKA.hairDark);
  p.rect(11, 4 + hy, 8, 2, RAKA.hairHi);
  p.rect(9, 7 + hy, 4, 3, RAKA.hairMid);
  p.px(9, 10 + hy, RAKA.hairDark);
  p.px(15, 2 + hy, RAKA.hairHi);
  p.px(16, 2 + hy, RAKA.hairMid);

  p.autoOutline(RAKA.outline);
}

export function createRakaSpriteSheet({ withBag = true } = {}) {
  const cols = 4;
  const rows = 4;
  const canvas = document.createElement('canvas');
  canvas.width = FRAME_W * cols;
  canvas.height = FRAME_H * rows;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let col = 0; col < cols; col++) {
    // Baris 0: down
    drawRakaFrontBack(createFramePainter(ctx, col * FRAME_W, 0 * FRAME_H, false), false, col, withBag);
    // Baris 1: up
    drawRakaFrontBack(createFramePainter(ctx, col * FRAME_W, 1 * FRAME_H, false), true, col, withBag);
    // Baris 2: left
    drawRakaSide(createFramePainter(ctx, col * FRAME_W, 2 * FRAME_H, false), col, withBag);
    // Baris 3: right (cermin presisi dari profil kiri)
    drawRakaSide(createFramePainter(ctx, col * FRAME_W, 3 * FRAME_H, true), col, withBag);
  }

  return { texture: finalizeSpriteTexture(canvas, cols, rows), cols, rows };
}

// --- Karakter Utama 2: Violet (hoodie pastel kupluk turun & rambut hitam-cokelat sedada belah samping) ---

const VIOLET = {
  outline: '#1d1414',
  hairHi: '#5c453e',
  hairGloss: '#8c6e63',
  hairMid: '#302321',
  hairDark: '#1c1414',
  skinHi: '#fde5d4',
  skinMid: '#f1cbb3',
  skinShade: '#d4a287',
  blush: '#eb99a6',
  lip: '#d9848f',
  eyeDark: '#171010',
  eyeDeep: '#1f1513',
  eyeIris: '#4a3129',
  eyeLight: '#8c6454',
  eyeShine: '#ffffff',
  gold: '#e6c280',
  hoodieHi: '#c4a6eb',
  hoodieMid: '#9270bf',
  hoodieShade: '#62448a',
  stringHi: '#fff9f0',
  stringMid: '#e8dac6',
  skirtHi: '#4f4a6b',
  skirtMid: '#332f4a',
  skirtDark: '#1f1c2e',
  legHi: '#f8dac6',
  legShade: '#d9a98e',
  sockHi: '#f8f2ff',
  sockShade: '#c9badb',
  shoeHi: '#efe6fa',
  shoeMid: '#a084c0',
  shoeDark: '#453559',
  bagHi: '#d48d4e',
  bagMid: '#a3612f',
  bagDark: '#693c1b',
  brass: '#f2c96b',
};

function drawVioletFrontBack(p, isBack, stepPhase, withBag = true) {
  const bob = stepPhase === 1 || stepPhase === 3 ? -1 : 0;
  const strideL = stepPhase === 1 ? -2 : stepPhase === 3 ? 1 : 0;
  const strideR = stepPhase === 1 ? 1 : stepPhase === 3 ? -2 : 0;
  const hairSway = stepPhase === 1 ? -1 : stepPhase === 3 ? 1 : 0;

  // --- Kaki, Kaus Kaki & Sneaker ---
  const drawLeg = (cx, stride, isLeft) => {
    const legTop = 34 + bob;
    const footY = 43 + stride + (bob === -1 ? 1 : 0);
    const legH = Math.max(6, footY - legTop);
    // Kaki dengan sedikit highlight lembut.
    p.rect(cx - 2, legTop, 4, legH, VIOLET.legHi);
    p.rect(cx + (isLeft ? -2 : 1), legTop, 1, legH, VIOLET.legShade);
    // Kaus kaki krem-lavender pendek.
    p.rect(cx - 2, footY - 2, 4, 2, VIOLET.sockHi);
    p.rect(cx - 2, footY - 1, 4, 1, VIOLET.sockShade);
    // Sneaker kasual.
    p.rect(cx - 2, footY, 4, 2, VIOLET.shoeMid);
    p.rect(cx - 3 + (isLeft ? 0 : 1), footY + 1, 5, 2, VIOLET.shoeDark);
    p.rect(cx - 1, footY, 2, 1, VIOLET.shoeHi);
    p.rect(cx - 2, footY + 3, 4, 1, VIOLET.sockHi);
  };
  drawLeg(12, strideL, true);
  drawLeg(19, strideR, false);

  // --- Rok Lipit Gelap (di atas lutut) ---
  const sky = 32 + bob;
  p.rows(
    sky,
    [
      [10, 21],
      [9, 22],
      [9, 22],
      [8, 23],
      [8, 23],
    ],
    VIOLET.skirtMid
  );
  p.rect(9, sky + 1, 2, 4, VIOLET.skirtHi);
  p.rect(21, sky + 1, 2, 4, VIOLET.skirtDark);
  // Garis lipit halus.
  p.rect(12, sky + 1, 1, 4, VIOLET.skirtDark);
  p.rect(16, sky + 1, 1, 4, VIOLET.skirtDark);
  p.rect(19, sky + 1, 1, 4, VIOLET.skirtDark);

  // --- Lengan Hoodie Sedikit Longgar (cozy) ---
  const armSwingL = strideR < 0 ? -1 : strideR > 0 ? 1 : 0;
  const armSwingR = strideL < 0 ? -1 : strideL > 0 ? 1 : 0;

  const drawArm = (side, swing) => {
    const dir = side === 'left' ? -1 : 1;
    const sx = side === 'left' ? 8 : 21;
    const sy = 23 + bob + (swing < 0 ? -1 : 0);
    const colOuter = side === 'left' ? VIOLET.hoodieHi : VIOLET.hoodieShade;
    p.rect(sx + (dir < 0 ? 1 : 0), sy, 2, 3, colOuter);
    p.rect(sx, sy + 2, 3, 6, colOuter);
    p.rect(sx + (dir < 0 ? 2 : 0), sy + 2, 1, 6, VIOLET.hoodieMid);
    // Manset hoodie sedikit menggelembung.
    p.rect(sx, sy + 7, 3, 1, VIOLET.hoodieShade);
    // Tangan kecil.
    p.rect(sx + (dir < 0 ? 0 : 1), sy + 8, 2, 2, VIOLET.skinMid);
    p.px(sx + (dir < 0 ? 0 : 2), sy + 8, VIOLET.skinHi);
  };
  drawArm('left', armSwingL);
  drawArm('right', armSwingR);

  // --- Torso: Hoodie Lavender Kasual Hangat ---
  const ty = 22 + bob;
  p.rows(
    ty,
    [
      [11, 20],
      [9, 22],
      [9, 22],
      [9, 22],
      [9, 22],
      [9, 22],
      [9, 22],
      [9, 22],
      [9, 22],
      [10, 21],
      [10, 21],
    ],
    VIOLET.hoodieMid
  );
  p.rect(10, ty + 1, 2, 8, VIOLET.hoodieHi);
  p.rect(20, ty + 1, 2, 8, VIOLET.hoodieShade);
  // Keliman rib bawah hoodie.
  p.rect(10, ty + 9, 12, 2, VIOLET.hoodieShade);
  p.rect(11, ty + 9, 10, 1, VIOLET.hoodieMid);

  if (!isBack) {
    // Saku kanguru di depan hoodie.
    p.rect(12, ty + 6, 8, 3, VIOLET.hoodieShade);
    p.rect(13, ty + 6, 6, 2, VIOLET.hoodieMid);
    p.px(13, ty + 6, VIOLET.hoodieHi);
    p.px(18, ty + 6, VIOLET.hoodieHi);
    // Dua tali hoodie krem menjuntai simetris.
    p.rect(13, ty + 1, 1, 5, VIOLET.stringMid);
    p.px(13, ty + 1, VIOLET.stringHi);
    p.px(13, ty + 5, VIOLET.stringHi);
    p.rect(18, ty + 1, 1, 4, VIOLET.stringMid);
    p.px(18, ty + 1, VIOLET.stringHi);
    p.px(18, ty + 4, VIOLET.stringHi);

    // Tali tas ransel saat masih membawa tas.
    if (withBag) {
      p.rect(11, ty + 1, 1, 6, VIOLET.bagDark);
      p.rect(20, ty + 1, 1, 6, VIOLET.bagDark);
      p.px(11, ty + 4, VIOLET.brass);
      p.px(20, ty + 4, VIOLET.brass);
    }
  } else if (withBag) {
    // Tas ransel kulit di punggung.
    p.ellipse(15.5, ty + 6.5, 5.2, 4.8, VIOLET.bagMid);
    p.rect(11, ty + 3, 9, 3, VIOLET.bagHi);
    p.rect(11, ty + 8, 9, 3, VIOLET.bagDark);
    p.rect(12, ty + 6, 8, 1, VIOLET.bagDark);
    p.rect(13, ty + 5, 2, 2, VIOLET.brass);
    p.rect(17, ty + 5, 2, 2, VIOLET.brass);
    p.rect(13, ty + 8, 6, 2, VIOLET.bagMid);
    p.rect(13, ty + 8, 6, 1, VIOLET.bagHi);
  } else {
    // Lipatan kupluk (hood) terlihat rapi di punggung saat tas sudah ditaruh.
    p.ellipse(15.5, ty + 2.2, 5.6, 2.8, VIOLET.hoodieShade);
    p.ellipse(15.5, ty + 1.6, 4.6, 2.2, VIOLET.hoodieHi);
    p.rect(13, ty + 3, 5, 1, VIOLET.hoodieShade);
  }

  // Kerah hoodie santai (kupluk turun di belakang punggung/leher, kepala terbuka).
  const sy = 21 + bob;
  p.rect(11, sy, 10, 2, VIOLET.hoodieShade);
  p.rect(12, sy, 8, 1, VIOLET.hoodieHi);
  if (!isBack) {
    p.rect(13, sy, 6, 2, VIOLET.skinMid);
    p.rect(14, sy + 1, 4, 1, VIOLET.stringHi);
  }

  // --- Rambut Belakang Sedada dengan Ujung Dicatok Melengkung ke Dalam (C-curl) ---
  const hy = bob;
  if (!isBack) {
    // Helai rambut belakang terlihat turun di samping bahu hingga sedada.
    p.rect(7, 13 + hy, 3, 12, VIOLET.hairDark);
    p.rect(22, 13 + hy, 3, 12, VIOLET.hairDark);
    // Ujung rambut kiri & kanan melengkung manis ke dalam (C-curl).
    p.rect(8 + hairSway, 24 + hy, 4, 3, VIOLET.hairMid);
    p.rect(10 + hairSway, 25 + hy, 3, 2, VIOLET.hairDark);
    p.px(9 + hairSway, 24 + hy, VIOLET.hairHi);
    p.rect(20 + hairSway, 24 + hy, 4, 3, VIOLET.hairMid);
    p.rect(19 + hairSway, 25 + hy, 3, 2, VIOLET.hairDark);
    p.px(22 + hairSway, 24 + hy, VIOLET.hairHi);
  }

  // --- Mahkota Rambut Hitam-Cokelat Silky, Belah Samping (Dahi Terbuka) & Sedada C-curl ---
  if (!isBack) {
    // Isi dasar rambut di belakang pipi agar tidak ada celah piksel hitam di tepi wajah.
    p.rect(8, 12 + hy, 16, 11, VIOLET.hairDark);
    p.ellipse(15.5, 13.0 + hy, 6.2, 5.8, VIOLET.skinMid);
    // Dagu tirus simetris halus tanpa piksel nyasar.
    p.rows(
      17 + hy,
      [
        [10, 21],
        [11, 20],
        [13, 18],
      ],
      VIOLET.skinMid
    );
    p.rect(13, 19 + hy, 6, 1, VIOLET.skinShade);
    p.px(11, 18 + hy, VIOLET.skinShade);
    p.px(12, 18 + hy, VIOLET.skinShade);
    p.px(19, 18 + hy, VIOLET.skinShade);
    p.px(20, 18 + hy, VIOLET.skinShade);
    p.rect(11, 11 + hy, 2, 4, VIOLET.skinHi);
    p.rect(19, 11 + hy, 2, 3, VIOLET.skinHi);
    // Hidung mungil lembut & bibir rosy manis.
    p.px(15, 15 + hy, VIOLET.skinShade);
    p.px(15, 17 + hy, VIOLET.lip);
    p.px(16, 17 + hy, '#c46c78');
    // Rona pipi peach-pink lembut tepat di bawah mata.
    p.rect(10, 15 + hy, 2, 1, VIOLET.blush);
    p.rect(20, 15 + hy, 2, 1, VIOLET.blush);

    // Mata cokelat gelap almond lembut (2x3 px) dengan bulu mata lentik & alis rapi.
    const drawEye = (ex, isLeft) => {
      p.rect(ex, 10 + hy, 2, 1, VIOLET.hairMid);
      p.px(isLeft ? ex + 2 : ex - 1, 10 + hy, VIOLET.hairDark);
      p.rect(ex, 12 + hy, 2, 1, VIOLET.eyeDark);
      p.px(isLeft ? ex - 1 : ex + 2, 12 + hy, VIOLET.eyeDark);
      p.rect(ex, 13 + hy, 2, 2, VIOLET.eyeDeep);
      p.px(ex, 14 + hy, VIOLET.eyeIris);
      p.px(ex + 1, 14 + hy, VIOLET.eyeLight);
      p.px(isLeft ? ex : ex + 1, 13 + hy, VIOLET.eyeShine);
    };
    drawEye(12, true);
    drawEye(18, false);

    // Mahkota rambut atas melengkung halus (tanpa blok highlight datar seperti topi).
    p.ellipse(15.5, 6.2 + hy, 7.2, 3.5, VIOLET.hairMid);
    p.rows(
      4 + hy,
      [
        [12, 19],
        [11, 16],
      ],
      VIOLET.hairHi
    );
    p.rect(11, 6 + hy, 3, 1, VIOLET.hairGloss);
    p.rect(17, 5 + hy, 3, 1, VIOLET.hairHi);

    // Sapuan rambut belah samping menyapu rapi ke kiri & kanan (dahi & alis terbuka bersih).
    p.rows(
      6 + hy,
      [
        [8, 12],
        [8, 11],
        [8, 10],
        [8, 9],
      ],
      VIOLET.hairMid
    );
    p.rows(
      6 + hy,
      [
        [15, 23],
        [17, 23],
        [20, 23],
        [21, 23],
      ],
      VIOLET.hairMid
    );
    p.px(13, 5 + hy, VIOLET.hairDark);
    p.px(14, 6 + hy, VIOLET.hairDark);

    // Untaian rambut panjang di kiri & kanan wajah hingga dada, berlayer.
    p.rect(7, 8 + hy, 3, 15, VIOLET.hairMid);
    p.rect(8, 11 + hy, 1, 11, VIOLET.hairHi);
    p.px(8, 15 + hy, VIOLET.hairGloss);
    p.rect(22, 8 + hy, 3, 15, VIOLET.hairMid);
    p.rect(23, 11 + hy, 1, 11, VIOLET.hairHi);
    p.px(23, 15 + hy, VIOLET.hairGloss);
    // Ujung bawah melengkung halus ke dalam (dicatok C-curl) di atas dada hoodie.
    p.rows(
      23 + hy,
      [
        [7, 10],
        [8, 12],
        [9, 13],
        [11, 13],
      ],
      VIOLET.hairMid
    );
    p.rows(
      23 + hy,
      [
        [21, 24],
        [19, 23],
        [18, 22],
        [18, 20],
      ],
      VIOLET.hairMid
    );
    p.rect(9, 24 + hy, 2, 1, VIOLET.hairHi);
    p.rect(21, 24 + hy, 2, 1, VIOLET.hairHi);
    p.rect(10, 26 + hy, 3, 1, VIOLET.hairDark);
    p.rect(19, 26 + hy, 3, 1, VIOLET.hairDark);
  } else {
    // Satu siluet rambut belakang utuh mulus (tanpa lekukan roti/kacang) jatuh sedada.
    p.rows(
      3 + hy,
      [
        [13, 18],
        [11, 20],
        [10, 21],
        [9, 22],
        [8, 23],
        [8, 23],
        [8, 23],
        [8, 23],
        [8, 23],
        [8, 23],
        [8, 23],
        [8, 23],
        [8, 23],
        [8, 23],
        [8, 23],
        [8, 23],
        [8, 23],
        [8, 23],
        [8, 23],
        [8, 23],
        [8, 23],
        [9, 22],
        [10, 21],
        [11, 20],
      ],
      VIOLET.hairMid
    );
    // Satu pita highlight melengkung lembut di belakang kepala.
    p.rows(
      8 + hy,
      [
        [10, 21],
        [12, 19],
      ],
      VIOLET.hairHi
    );
    p.rect(12, 8 + hy, 8, 1, VIOLET.hairGloss);
    // Bayangan lekuk masuk halus di ujung bawah (C-curl).
    p.rect(10, 24 + hy, 12, 2, VIOLET.hairDark);
    p.rect(11, 25 + hy, 10, 2, VIOLET.hairDark);
    p.rect(9 + hairSway, 23 + hy, 1, 2, VIOLET.hairDark);
    p.rect(22 + hairSway, 23 + hy, 1, 2, VIOLET.hairDark);
  }

  p.autoOutline(VIOLET.outline);
}

function drawVioletSide(p, stepPhase, withBag = true) {
  const bob = stepPhase === 1 || stepPhase === 3 ? -1 : 0;
  const legA = stepPhase === 1 ? -3 : stepPhase === 3 ? 3 : 0;
  const legB = -legA;
  const hairBounce = stepPhase === 1 ? 1 : stepPhase === 3 ? 0 : 0;

  // --- Kaki profil ---
  const drawSideLeg = (shift, isFront) => {
    const legCol = isFront ? VIOLET.legHi : VIOLET.legShade;
    const shoeCol = isFront ? VIOLET.shoeMid : VIOLET.shoeDark;
    const top = 34 + bob;
    const fx = 14 + shift;
    p.rect(fx, top, 4, 9, legCol);
    p.rect(fx, 41 + bob, 4, 2, isFront ? VIOLET.sockHi : VIOLET.sockShade);
    p.rect(fx - 1, 42 + bob, 5, 3, shoeCol);
    p.rect(fx - 2, 44 + bob, 6, 1, VIOLET.sockHi);
  };
  drawSideLeg(legB, false);

  const ty = 22 + bob;
  if (withBag) {
    p.ellipse(20.5, ty + 6.5, 3.8, 5.0, VIOLET.bagMid);
    p.rect(19, ty + 2, 4, 2, VIOLET.bagHi);
    p.rect(20, ty + 8, 4, 3, VIOLET.bagDark);
    p.px(22, ty + 5, VIOLET.brass);
  }

  drawSideLeg(legA, true);

  // Rok lipit profil.
  p.rows(
    32 + bob,
    [
      [12, 19],
      [12, 20],
      [11, 20],
      [11, 21],
    ],
    VIOLET.skirtMid
  );
  p.rect(11, 33 + bob, 1, 3, VIOLET.skirtHi);
  p.rect(20, 33 + bob, 1, 3, VIOLET.skirtDark);

  // --- Torso Hoodie Profil ---
  p.rows(
    ty,
    [
      [13, 19],
      [12, 19],
      [12, 19],
      [12, 20],
      [12, 20],
      [12, 20],
      [12, 20],
      [11, 20],
      [12, 20],
      [12, 19],
      [12, 19],
    ],
    VIOLET.hoodieMid
  );
  p.rect(12, ty + 1, 2, 8, VIOLET.hoodieHi);
  p.rect(18, ty + 1, 2, 8, VIOLET.hoodieShade);
  // Tonjolan saku kanguru lembut & tali depan hoodie.
  p.px(11, ty + 7, VIOLET.hoodieHi);
  p.rect(13, ty + 2, 1, 4, VIOLET.stringHi);
  // Keliman rib bawah.
  p.rect(12, ty + 9, 8, 2, VIOLET.hoodieShade);
  // Lipatan hood di tengkuk.
  p.ellipse(19.5, ty + 1.5, 2.8, 2.4, VIOLET.hoodieShade);
  p.px(19, ty + 1, VIOLET.hoodieHi);

  // Lengan hoodie profil.
  const armX = 14 - Math.round(legA * 0.5);
  p.rect(armX, ty + 2, 3, 7, VIOLET.hoodieShade);
  p.rect(armX, ty + 2, 1, 6, VIOLET.hoodieHi);
  p.rect(armX, ty + 9, 2, 2, VIOLET.skinMid);

  // --- Kepala Profil (siluet dahi-hidung-dagu halus tanpa lekuk cekung) ---
  const hy = bob;
  p.rows(
    8 + hy,
    [
      [10, 16], // dahi rata halus
      [10, 16],
      [10, 16],
      [10, 16],
      [10, 16],
      [10, 16],
      [9, 16],  // hidung mungil lembut (1px maju)
      [10, 16], // pipi halus
      [10, 16],
      [10, 16], // bibir rata kontur
      [11, 16], // dagu lembut
      [12, 16], // rahang halus
    ],
    VIOLET.skinMid
  );
  // Highlight pipi depan & dahi.
  p.rect(10, 11 + hy, 1, 5, VIOLET.skinHi);
  p.px(10, 17 + hy, VIOLET.lip);
  p.rect(12, 15 + hy, 2, 1, VIOLET.blush);

  // Mata profil cokelat gelap almond rapi (sedikit masuk agar tidak mepet tepi dahi).
  p.rect(11, 10 + hy, 2, 1, VIOLET.hairMid);
  p.px(13, 10 + hy, VIOLET.hairDark);
  p.rect(11, 12 + hy, 2, 1, VIOLET.eyeDark);
  p.px(13, 12 + hy, VIOLET.eyeDark);
  p.rect(11, 13 + hy, 2, 2, VIOLET.eyeDeep);
  p.px(12, 14 + hy, VIOLET.eyeLight);
  p.px(11, 13 + hy, VIOLET.eyeShine);

  // --- Rambut Profil Utuh Mulus (sejajar dahi x=10, tanpa topi/visor menjorok & tanpa celah) ---
  p.rows(
    3 + hy,
    [
      [13, 19],
      [11, 21],
      [10, 22],
      [10, 22],
      [10, 22], // sejajar dahi x=10 (tidak menjorok)
      [13, 23],
      [14, 23],
      [15, 23],
      [15, 23],
      [16, 23],
      [16, 23],
      [16, 23],
      [16, 23],
      [16, 23],
      [16, 23],
      [16, 23],
      [16, 23],
      [16 + hairBounce, 23 + hairBounce],
      [16 + hairBounce, 22 + hairBounce],
      [15 + hairBounce, 22 + hairBounce],
      [15 + hairBounce, 21 + hairBounce],
      [14 + hairBounce, 20 + hairBounce],
      [14 + hairBounce, 18 + hairBounce],
    ],
    VIOLET.hairMid
  );
  // Highlight mahkota & rambut jatuh silky + bayangan lembut ujung C-curl.
  p.rect(12, 4 + hy, 6, 1, VIOLET.hairHi);
  p.rect(13, 5 + hy, 5, 1, VIOLET.hairGloss);
  p.rect(19, 12 + hy, 1, 8, VIOLET.hairHi);
  p.rect(15 + hairBounce, 23 + hy, 5, 2, VIOLET.hairDark);

  p.autoOutline(VIOLET.outline);
}

export function createVioletSpriteSheet({ withBag = true } = {}) {
  const cols = 4;
  const rows = 4;
  const canvas = document.createElement('canvas');
  canvas.width = FRAME_W * cols;
  canvas.height = FRAME_H * rows;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let col = 0; col < cols; col++) {
    drawVioletFrontBack(createFramePainter(ctx, col * FRAME_W, 0 * FRAME_H, false), false, col, withBag);
    drawVioletFrontBack(createFramePainter(ctx, col * FRAME_W, 1 * FRAME_H, false), true, col, withBag);
    drawVioletSide(createFramePainter(ctx, col * FRAME_W, 2 * FRAME_H, false), col, withBag);
    drawVioletSide(createFramePainter(ctx, col * FRAME_W, 3 * FRAME_H, true), col, withBag);
  }

  return { texture: finalizeSpriteTexture(canvas, cols, rows), cols, rows };
}

export function createPlayerSpriteSheet(characterId = 'raka', options = {}) {
  if (characterId === 'violet') {
    return createVioletSpriteSheet(options);
  }
  return createRakaSpriteSheet(options);
}

// --- Sprite NPC Warga Kampung Bergaya JRPG 16-Bit (2 frame kedip mata, 32x48 px) ---

const NPC_STYLES = {
  ibu: {
    outline: '#24181e',
    hairHi: '#594246',
    hairMid: '#36272a',
    hairDark: '#21181a',
    skinHi: '#f7d1b2',
    skinMid: '#e8b38c',
    skinShade: '#c78a65',
    hijabHi: '#e89d7d',
    hijabMid: '#c47254',
    hijabShade: '#8c4b36',
    topHi: '#b56978',
    topMid: '#8a4654',
    topShade: '#5c2c36',
    bottomMid: '#4f3b32',
    bottomDark: '#33251f',
    pattern: '#b88c5c',
    shoe: '#452b20',
    prop: 'selendang',
  },
  pak_rt: {
    outline: '#181e1c',
    hairHi: '#5c5869',
    hairMid: '#363440',
    hairDark: '#1f1d26',
    skinHi: '#f0c3a0',
    skinMid: '#dea57d',
    skinShade: '#b87d56',
    topHi: '#74ad8a',
    topMid: '#4b7d5e',
    topShade: '#2e523c',
    inner: '#f2e6cf',
    bottomMid: '#343947',
    bottomDark: '#1f222b',
    pattern: '#e0bf72',
    shoe: '#362319',
    hat: 'peci',
    mustache: true,
  },
  bu_sari: {
    outline: '#241b16',
    hairHi: '#59483b',
    hairMid: '#362b23',
    hairDark: '#211a15',
    skinHi: '#f5ccb0',
    skinMid: '#e5b08a',
    skinShade: '#c48962',
    hijabHi: '#f7cc6f',
    hijabMid: '#d99e3b',
    hijabShade: '#9e6b21',
    topHi: '#d98462',
    topMid: '#b05a3c',
    topShade: '#7a3a24',
    apronHi: '#fff7e8',
    apronMid: '#ebe0cb',
    bottomMid: '#4f3a32',
    bottomDark: '#33251f',
    shoe: '#45291e',
    prop: 'kipas',
  },
  dito: {
    outline: '#1c1826',
    hairHi: '#4e4666',
    hairMid: '#2b263d',
    hairDark: '#191624',
    skinHi: '#fae0c5',
    skinMid: '#f0c29e',
    skinShade: '#d19871',
    topHi: '#ffd978',
    topMid: '#e6ad3c',
    topShade: '#ab7a20',
    bottomMid: '#466fa3',
    bottomDark: '#2d4a70',
    shoe: '#c44536',
    hat: 'cap',
    kid: true,
  },
  kakek_wiryo: {
    outline: '#1c1c24',
    hairHi: '#f0f2f7',
    hairMid: '#c4c7d1',
    hairDark: '#8c909c',
    skinHi: '#ebc09b',
    skinMid: '#d9a47e',
    skinShade: '#b37e58',
    topHi: '#95a3b8',
    topMid: '#687487',
    topShade: '#434c5c',
    bottomMid: '#4a5f82',
    bottomDark: '#2e3c54',
    pattern: '#d4b885',
    shoe: '#3d261a',
    hat: 'peci_brown',
    mustache: true,
    glasses: true,
    prop: 'tongkat',
  },
};

function drawNpcFrame(p, s, blinking) {
  const drop = s.kid ? 4 : 0;

  // --- Kaki / Rok Panjang / Sarung ---
  if (s.hijabMid || s.prop === 'tongkat') {
    // Sepatu mengintip di bawah rok batik / sarung.
    p.rect(11, 44, 4, 2, s.shoe);
    p.rect(17, 44, 4, 2, s.shoe);
    p.rows(
      32 + drop,
      [
        [10, 21],
        [10, 21],
        [9, 22],
        [9, 22],
        [9, 22],
        [9, 22],
        [8, 23],
        [8, 23],
        [8, 23],
        [8, 23],
        [8, 23],
        [9, 22],
      ],
      s.bottomMid
    );
    p.rect(8, 36 + drop, 2, 7, s.bottomDark);
    p.rect(22, 36 + drop, 2, 7, s.bottomDark);
    // Motif batik / kotak sarung halus.
    if (s.pattern) {
      for (let y = 34 + drop; y < 43; y += 3) {
        p.rect(9, y, 14, 1, s.pattern);
      }
      for (let x = 11; x <= 20; x += 3) {
        p.rect(x, 33 + drop, 1, 10 - drop, s.bottomDark);
      }
    }
  } else {
    // Celana & sepatu.
    const legTop = 33 + drop;
    p.rect(10, legTop, 4, 10 - drop, s.bottomMid);
    p.rect(17, legTop, 4, 10 - drop, s.bottomMid);
    p.rect(10, legTop, 1, 10 - drop, s.bottomDark);
    p.rect(20, legTop, 1, 10 - drop, s.bottomDark);
    p.rect(9, 43, 5, 3, s.shoe);
    p.rect(17, 43, 5, 3, s.shoe);
    if (s.kid) {
      // Kaus kaki putih anak.
      p.rect(10, 41, 4, 2, '#f5efe4');
      p.rect(17, 41, 4, 2, '#f5efe4');
      // Lutut terlihat (celana pendek).
      p.rect(10, 38, 4, 3, s.skinMid);
      p.rect(17, 38, 4, 3, s.skinMid);
    }
  }

  // --- Lengan ---
  const ty = 22 + drop;
  p.rect(7, ty + 2, 3, 7, s.topHi);
  p.rect(22, ty + 2, 3, 7, s.topShade);
  p.rect(7, ty + 9, 2, 2, s.skinMid);
  p.rect(23, ty + 9, 2, 2, s.skinMid);

  // --- Torso Berkontur Organik ---
  p.rows(
    ty,
    [
      [11, 20],
      [9, 22],
      [9, 22],
      [9, 22],
      [10, 21],
      [10, 21],
      [10, 21],
      [9, 22],
      [9, 22],
      [9, 22],
      [9, 22],
      [10, 21],
    ],
    s.topMid
  );
  p.rect(10, ty + 1, 2, 9, s.topHi);
  p.rect(20, ty + 1, 2, 9, s.topShade);

  if (s.inner) {
    p.rect(14, ty + 1, 4, 8, s.inner);
    p.rect(15, ty + 2, 2, 1, s.pattern);
    p.rect(15, ty + 5, 2, 1, s.pattern);
  }
  if (s.apronMid) {
    p.rect(12, ty + 3, 8, 9, s.apronMid);
    p.rect(13, ty + 3, 6, 2, s.apronHi);
    p.rect(11, ty + 5, 10, 1, s.apronHi);
    // Kantong celemek.
    p.rect(13, ty + 8, 6, 3, s.apronHi);
    p.rect(13, ty + 8, 6, 1, s.topShade);
  }
  if (s.prop === 'selendang') {
    p.rect(18, ty + 1, 3, 12, s.hijabMid);
    p.rect(18, ty + 1, 1, 12, s.hijabHi);
  }
  if (s.prop === 'kipas') {
    // Kipas bambu di tangan kanan Bu Sari.
    p.rect(23, ty + 7, 5, 4, '#d9b56c');
    p.rect(24, ty + 8, 3, 2, '#f0d492');
    p.rect(22, ty + 10, 2, 4, '#6e4929');
  }
  if (s.prop === 'tongkat') {
    // Tongkat kayu hangat Kakek Wiryo.
    p.rect(25, ty + 6, 2, 18, '#6e472b');
    p.rect(25, ty + 6, 1, 18, '#966642');
    p.rect(23, ty + 5, 4, 2, '#966642');
  }

  // --- Kepala Oval ---
  const hy = drop;
  if (s.hijabMid) {
    // Kerudung melengkung jatuh lembut menutupi bahu.
    p.ellipse(15.5, 13.5 + hy, 7.8, 7.6, s.hijabMid);
    p.rect(9, 17 + hy, 14, 6, s.hijabMid);
    p.rect(10, 6 + hy, 7, 2, s.hijabHi);
    p.rect(8, 12 + hy, 2, 8, s.hijabHi);
    p.rect(21, 12 + hy, 3, 9, s.hijabShade);
  }
  p.ellipse(15.5, 13.5 + hy, 6.2, 6.0, s.skinMid);
  p.rect(11, 11 + hy, 2, 4, s.skinHi);
  p.rect(12, 18 + hy, 8, 1, s.skinShade);

  // Rambut (jika tidak berkerudung).
  if (!s.hijabMid) {
    p.ellipse(15.5, 8.2 + hy, 7.4, 5.2, s.hairMid);
    p.rect(10, 4 + hy, 8, 2, s.hairHi);
    p.rect(8, 8 + hy, 2, 5, s.hairMid);
    p.rect(22, 8 + hy, 2, 5, s.hairMid);
  }

  // Topi khas warga.
  if (s.hat === 'peci') {
    p.rows(
      3 + hy,
      [
        [10, 21],
        [9, 22],
        [9, 22],
        [9, 22],
        [9, 22],
      ],
      '#1e1d26'
    );
    p.rect(10, 4 + hy, 9, 1, '#434154');
  } else if (s.hat === 'peci_brown') {
    p.rows(
      3 + hy,
      [
        [10, 21],
        [9, 22],
        [9, 22],
        [9, 22],
        [9, 22],
      ],
      '#543927'
    );
    p.rect(10, 4 + hy, 9, 1, '#825b40');
  } else if (s.hat === 'cap') {
    p.ellipse(15.5, 7.0 + hy, 7.8, 3.8, '#bf4136');
    p.rect(10, 4 + hy, 7, 2, '#e36d62');
    p.rect(7, 8 + hy, 18, 2, '#8f2c23');
    p.px(15, 7 + hy, '#fff0c4');
  }

  // Mata JRPG ekspresif atau berkedip halus.
  if (blinking) {
    p.rect(11, 14 + hy, 2, 1, '#261e29');
    p.rect(18, 14 + hy, 2, 1, '#261e29');
  } else {
    const eyeCol = '#1c1826';
    p.rect(11, 12 + hy, 2, 3, eyeCol);
    p.rect(18, 12 + hy, 2, 3, eyeCol);
    p.px(11, 12 + hy, '#ffffff');
    p.px(18, 12 + hy, '#ffffff');
  }

  if (s.glasses) {
    p.rect(10, 12 + hy, 4, 1, '#362e3d');
    p.rect(17, 12 + hy, 4, 1, '#362e3d');
    p.rect(14, 13 + hy, 3, 1, '#362e3d');
    p.px(10, 13 + hy, '#362e3d');
    p.px(13, 13 + hy, '#362e3d');
    p.px(17, 13 + hy, '#362e3d');
    p.px(20, 13 + hy, '#362e3d');
  }

  if (s.mustache) {
    p.rect(13, 16 + hy, 6, 1, s.hairMid);
    p.px(12, 17 + hy, s.hairDark);
    p.px(19, 17 + hy, s.hairDark);
  } else {
    p.px(15, 17 + hy, '#c47b68');
    p.px(16, 17 + hy, '#c47b68');
  }

  p.px(10, 15 + hy, '#e39982');
  p.px(21, 15 + hy, '#e39982');

  p.autoOutline(s.outline);
}

export function createNpcSpriteSheet(preset = 'pak_rt') {
  const style = NPC_STYLES[preset] || NPC_STYLES.pak_rt;
  const cols = 2;
  const rows = 1;
  const canvas = document.createElement('canvas');
  canvas.width = FRAME_W * cols;
  canvas.height = FRAME_H * rows;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawNpcFrame(createFramePainter(ctx, 0, 0, false), style, false);
  drawNpcFrame(createFramePainter(ctx, FRAME_W, 0, false), style, true);

  return { texture: finalizeSpriteTexture(canvas, cols, rows), cols, rows };
}

// --- Generator & Cache Potret Bust Close-Up (64x64) Gaya Persona ---

const PORTRAIT_SIZE = 64;

const PORTRAIT_STYLES = {
  Raka: {
    outline: '#1a1624',
    skinHi: '#fae0c5',
    skinMid: '#eec09a',
    skinShade: '#cf936b',
    hairHi: '#62567a',
    hairMid: '#373047',
    hairDark: '#211c2e',
    eyeIris: '#4f80b0',
    eyeLight: '#9fd0f5',
    topHi: '#6ba3cc',
    topMid: '#3f6e94',
    topShade: '#264661',
    inner: '#f2e8d8',
    scarfHi: '#fff3d6',
    scarfMid: '#e8cfa0',
    scarfShade: '#b89460',
    ahoge: true,
    smile: 'calm',
  },
  Violet: {
    outline: '#1d1414',
    skinHi: '#fde5d4',
    skinMid: '#f1cbb3',
    skinShade: '#d4a287',
    blush: '#eb99a6',
    blushHi: '#f7bcc5',
    lip: '#d46674',
    lipHi: '#f7a6b2',
    hairGloss: '#8c6e63',
    hairHi: '#5c453e',
    hairMid: '#302321',
    hairDark: '#1c1414',
    brow: '#291e1c',
    eyeDeep: '#1f1513',
    eyeIris: '#4a3129',
    eyeLight: '#8c6454',
    gold: '#e6c280',
    pearl: '#fff9f2',
    topHi: '#c4a6eb',
    topMid: '#9270bf',
    topShade: '#62448a',
    inner: '#fff9f2',
    stringHi: '#fffaf2',
    stringMid: '#e8dac6',
    customPortrait: 'violet',
  },
  Ibu: {
    outline: '#24181e',
    skinHi: '#f7d5ba',
    skinMid: '#e8b38c',
    skinShade: '#c48660',
    hijabHi: '#eb9f81',
    hijabMid: '#c46f52',
    hijabShade: '#8a4833',
    eyeIris: '#6e493c',
    eyeLight: '#b5846e',
    topHi: '#ba6c7b',
    topMid: '#8a4654',
    topShade: '#592933',
    inner: '#f5e8d0',
    smile: 'warm',
  },
  'Pak RT': {
    outline: '#181e1c',
    skinHi: '#f0c4a1',
    skinMid: '#dba27b',
    skinShade: '#b57b54',
    hairHi: '#635f70',
    hairMid: '#363440',
    hairDark: '#1f1d26',
    eyeIris: '#453e38',
    eyeLight: '#8c8073',
    topHi: '#74ad8a',
    topMid: '#4b7d5e',
    topShade: '#2d523c',
    inner: '#f2e6cf',
    accent: '#e0bf72',
    hat: 'peci',
    mustache: true,
    smile: 'wide',
  },
  'Bu Sari': {
    outline: '#241b16',
    skinHi: '#f7d0b2',
    skinMid: '#e5b08a',
    skinShade: '#c2865f',
    hijabHi: '#f7cc6f',
    hijabMid: '#d99c38',
    hijabShade: '#99671e',
    eyeIris: '#694635',
    eyeLight: '#ad7d63',
    topHi: '#db8663',
    topMid: '#b05a3c',
    topShade: '#7a3a24',
    inner: '#fff5e3',
    smile: 'wide',
  },
  Dito: {
    outline: '#1c1826',
    skinHi: '#fce3c8',
    skinMid: '#f0c29e',
    skinShade: '#cf966e',
    hairHi: '#52496b',
    hairMid: '#2b263d',
    hairDark: '#191624',
    eyeIris: '#3c6e94',
    eyeLight: '#8ac7ed',
    topHi: '#ffdb7d',
    topMid: '#e6ad3c',
    topShade: '#a8781f',
    inner: '#fff8e8',
    hat: 'cap',
    kid: true,
    smile: 'grin',
  },
  'Kakek Wiryo': {
    outline: '#1c1c24',
    skinHi: '#edc39e',
    skinMid: '#d9a47e',
    skinShade: '#b07b55',
    hairHi: '#f2f4f8',
    hairMid: '#c4c7d1',
    hairDark: '#8a8e9c',
    eyeIris: '#4e5563',
    eyeLight: '#9aa3b5',
    topHi: '#96a5ba',
    topMid: '#687487',
    topShade: '#424b5c',
    inner: '#e3dcd0',
    hat: 'peci_brown',
    mustache: true,
    glasses: true,
    smile: 'warm',
  },
};

function createPortraitPainter(ctx) {
  const px = (x, y, color) => {
    if (!color) return;
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  };
  const rect = (x, y, w, h, color) => {
    if (!color || w <= 0 || h <= 0) return;
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const rows = (startY, spans, color) => {
    for (let i = 0; i < spans.length; i++) {
      const span = spans[i];
      if (!span) continue;
      rect(span[0], startY + i, span[1] - span[0] + 1, 1, color);
    }
  };
  const ellipse = (cx, cy, rx, ry, color) => {
    const x0 = Math.floor(cx - rx);
    const x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry);
    const y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(x, y, color);
      }
    }
  };
  const autoOutline = (outlineColor) => {
    const img = ctx.getImageData(0, 0, PORTRAIT_SIZE, PORTRAIT_SIZE);
    const data = img.data;
    const isSolid = (x, y) => {
      if (x < 0 || y < 0 || x >= PORTRAIT_SIZE || y >= PORTRAIT_SIZE) return false;
      return data[(y * PORTRAIT_SIZE + x) * 4 + 3] > 20;
    };
    const hex = outlineColor.replace('#', '');
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    const out = new Uint8ClampedArray(data);
    for (let y = 0; y < PORTRAIT_SIZE; y++) {
      for (let x = 0; x < PORTRAIT_SIZE; x++) {
        const idx = (y * PORTRAIT_SIZE + x) * 4;
        if (data[idx + 3] > 20) continue;
        if (isSolid(x - 1, y) || isSolid(x + 1, y) || isSolid(x, y - 1) || isSolid(x, y + 1)) {
          out[idx] = r;
          out[idx + 1] = g;
          out[idx + 2] = b;
          out[idx + 3] = 255;
        }
      }
    }
    img.data.set(out);
    ctx.putImageData(img, 0, 0);
  };
  return { px, rect, rows, ellipse, autoOutline };
}

// Painter potret khusus Violet mengikuti referensi foto:
// rambut hitam-cokelat silky lurus ramping sedada (tidak mengembang), dahi terbuka belah samping,
// alis natural melengkung, senyum tipis manis, anting & kalung tipis, hoodie dengan kupluk turun.
function drawVioletBustPortrait(p, s) {
  // 1. Lapisan belakang rambut ramping lurus jatuh melewati bahu hingga ke dada (y=63).
  p.ellipse(32, 19, 18.2, 13.5, s.hairDark);
  p.rect(13, 18, 38, 46, s.hairDark);
  // Sedikit kilau halus pada sisi rambut belakang di bawah telinga.
  p.rect(14, 24, 5, 34, s.hairMid);
  p.rect(45, 24, 5, 34, s.hairMid);

  // 2. Bahu ramping & hoodie pastel dengan kupluk (hood) turun santai di pangkal leher.
  p.rows(
    51,
    [
      [16, 47], [14, 49], [12, 51], [11, 52], [10, 53],
      [10, 53], [9, 54], [9, 54], [9, 54], [9, 54],
      [9, 54], [9, 54], [9, 54],
    ],
    s.topMid
  );
  p.rect(11, 53, 9, 11, s.topHi);
  p.rect(44, 53, 9, 11, s.topShade);
  // Kerah kupluk turun rendah di belakang leher (tidak menutupi kepala).
  p.rect(20, 49, 24, 3, s.topShade);
  p.rect(21, 50, 22, 2, s.topHi);
  // Area dada atas/tulang selangka terbuka rapi di dalam kerah hoodie.
  p.rows(
    47,
    [
      [26, 37], [25, 38], [25, 38], [25, 38],
      [26, 37], [27, 36], [28, 35], [29, 34], [30, 33],
    ],
    s.skinMid
  );
  p.rect(28, 49, 7, 4, s.skinHi);
  // Garis leher hoodie berbentuk V lembut & dua tali krem rapi.
  p.rows(
    51,
    [
      [24, 26], [25, 27], [26, 28], [27, 29], [28, 30], [29, 34],
    ],
    s.topShade
  );
  p.rows(
    51,
    [
      [37, 39], [36, 38], [35, 37], [34, 36], [33, 35],
    ],
    s.topShade
  );
  p.rect(24, 53, 2, 10, s.stringMid);
  p.rect(24, 53, 1, 9, s.stringHi);
  p.rect(38, 53, 2, 9, s.stringMid);
  p.rect(38, 53, 1, 8, s.stringHi);

  // 3. Leher ramping + bayangan tipis dagu + kalung emas mungil.
  p.rect(28, 40, 8, 9, s.skinMid);
  p.rect(28, 40, 8, 2, s.skinShade);
  p.rect(29, 42, 2, 7, s.skinHi);
  p.px(27, 46, s.gold);
  p.px(28, 47, s.gold);
  p.px(29, 48, s.gold);
  p.rect(30, 49, 4, 1, s.gold);
  p.px(35, 48, s.gold);
  p.px(36, 47, s.gold);
  p.px(37, 46, s.gold);
  p.px(31, 50, s.pearl);
  p.px(32, 50, s.gold);

  // 4. Wajah oval V-line lembut & kulit mulus tanpa bintik nyasar.
  p.rows(
    14,
    [
      [25, 38], [22, 41], [20, 43], [19, 44], [19, 44],
      [18, 45], [18, 45], [18, 45], [18, 45], [18, 45],
      [18, 45], [18, 45], [18, 45], [18, 45], [18, 45],
      [18, 45], [19, 44], [19, 44], [19, 44], [20, 43],
      [20, 43], [21, 42], [22, 41], [23, 40], [24, 39],
      [25, 38], [27, 36], [29, 34], [30, 33],
    ],
    s.skinMid
  );
  // Highlight dahi, batang hidung & pipi cerah natural.
  p.rect(24, 16, 15, 5, s.skinHi);
  p.rect(21, 27, 4, 6, s.skinHi);
  p.rect(39, 27, 4, 6, s.skinHi);
  p.rect(31, 26, 2, 7, s.skinHi);
  // Bayangan dagu bawah sangat lembut & simetris.
  p.rect(29, 41, 6, 1, s.skinShade);

  // 5. Anting gantung tipis manis di sisi telinga kanan.
  p.px(45, 33, s.gold);
  p.px(46, 34, s.pearl);
  p.px(46, 35, s.gold);
  p.px(46, 36, s.pearl);

  // 6. Mata almond cokelat gelap ekspresif & alis melengkung natural (tidak sedih/turun).
  const drawNaturalEye = (ex, isLeft) => {
    const ey = 26;
    // Alis natural rapi: sedikit naik di lengkungan tengah, ujung rapi sejajar.
    p.rows(
      ey - 5,
      isLeft
        ? [[ex + 2, ex + 5], [ex, ex + 2]]
        : [[ex + 1, ex + 4], [ex + 4, ex + 6]],
      s.brow
    );
    // Kelopak & bulu mata atas melengkung manis (winged halus).
    p.rect(ex, ey - 1, 7, 2, s.outline);
    p.px(isLeft ? ex - 1 : ex + 7, ey - 1, s.outline);
    p.px(isLeft ? ex - 2 : ex + 8, ey - 2, s.outline);
    p.px(isLeft ? ex : ex + 6, ey, s.outline);

    // Sklera putih lembut.
    p.rect(ex, ey + 1, 7, 5, '#fdfaf7');
    p.rect(ex, ey + 1, 7, 1, '#e6dcd5');

    // Iris almond cokelat gelap hangat.
    const ix = ex + 1;
    p.rect(ix, ey + 1, 5, 5, s.eyeIris);
    p.rect(ix, ey + 1, 5, 2, s.eyeDeep);
    p.rect(ix + 1, ey + 4, 3, 2, s.eyeLight);
    p.rect(ix + 1, ey + 2, 3, 2, '#140c0b');
    // Kilau mata tajam natural.
    p.rect(ix, ey + 1, 2, 2, '#ffffff');
    p.px(ix + 4, ey + 4, '#fff7f0');
    // Garis bawah mata sangat halus.
    p.rect(isLeft ? ex + 2 : ex + 3, ey + 6, 2, 1, s.skinShade);
  };
  drawNaturalEye(21, true);
  drawNaturalEye(36, false);

  // 7. Rona pipi rosy-pink lembut tepat di bawah mata + hidung ramping natural.
  p.rect(20, 32, 5, 2, s.blush);
  p.rect(21, 32, 2, 1, s.blushHi);
  p.rect(39, 32, 5, 2, s.blush);
  p.rect(41, 32, 2, 1, s.blushHi);
  p.px(32, 33, s.skinHi);
  p.rect(31, 34, 2, 1, s.skinShade);

  // 8. Senyum tipis 1px manis & lembut (tanpa blok menggantung seperti lidah).
  p.rect(30, 38, 4, 1, '#c96e7a');
  p.px(29, 37, '#c96e7a');
  p.px(34, 37, '#c96e7a');
  p.px(31, 38, s.lipHi);
  p.px(32, 38, s.lipHi);

  // 9. Rambut hitam-cokelat silky lurus ramping, dahi terbuka belah samping, jatuh sedada (y=63).
  p.ellipse(32, 10.5, 16.5, 5.6, s.hairMid);
  // Highlight lengkung atas halus ("angel ring").
  p.rows(
    6,
    [
      [25, 39], [21, 43],
    ],
    s.hairHi
  );
  p.rect(22, 8, 8, 1, s.hairGloss);
  p.rect(35, 8, 7, 1, s.hairGloss);
  // Garis belahan rambut agak menyamping di atas kiri-tengah dahi.
  p.rect(26, 6, 1, 4, s.hairDark);
  // Sapuan belah samping diagonal tipis: dahi tengah (y=14..20) bersih terbuka!
  p.rows(
    10,
    [
      [17, 25], [16, 23], [15, 21], [15, 20], [14, 19],
      [14, 19], [14, 19],
    ],
    s.hairMid
  );
  p.rows(
    10,
    [
      [28, 44], [32, 46], [36, 47], [39, 48], [41, 49],
      [43, 49], [44, 50],
    ],
    s.hairMid
  );
  p.rect(33, 11, 5, 1, s.hairHi);
  p.rect(18, 11, 3, 1, s.hairHi);

  // Tirai rambut panjang ramping lurus sedada di depan bahu hoodie (x=13..20 & x=43..50, turun s/d y=63!).
  p.rect(13, 17, 6, 31, s.hairMid);
  p.rect(45, 17, 6, 31, s.hairMid);
  // Helai jatuh mulus melewati bahu sampai dada (y=48..63) dengan ujung melengkung lembut ke dalam.
  p.rows(
    48,
    [
      [13, 20], [13, 20], [13, 20], [13, 20], [14, 21],
      [14, 21], [14, 22], [15, 22], [15, 22], [15, 23],
      [16, 23], [16, 23], [17, 23], [17, 23], [18, 22],
      [19, 22],
    ],
    s.hairMid
  );
  p.rows(
    48,
    [
      [43, 50], [43, 50], [43, 50], [43, 50], [42, 49],
      [42, 49], [41, 49], [41, 48], [41, 48], [40, 48],
      [40, 47], [40, 47], [40, 46], [40, 46], [41, 45],
      [41, 44],
    ],
    s.hairMid
  );
  // Helai halus pembingkai pipi ramping agar transisi ke wajah tetap lembut.
  p.rows(
    26,
    [
      [17, 19], [17, 19], [17, 19], [18, 19], [18, 19],
      [18, 19], [19, 20], [19, 20], [20, 21],
    ],
    s.hairMid
  );
  p.rows(
    26,
    [
      [44, 46], [44, 46], [44, 46], [44, 45], [44, 45],
      [44, 45], [43, 44], [43, 44], [42, 43],
    ],
    s.hairMid
  );
  // Kilau vertikal ramping seperti rambut lurus sehat dicatok.
  p.rect(15, 21, 2, 26, s.hairHi);
  p.px(15, 31, s.hairGloss);
  p.rect(47, 21, 2, 26, s.hairHi);
  p.px(48, 31, s.hairGloss);
  // Kilau lembut & bayangan di lekuk bawah ujung sedada.
  p.rect(16, 51, 2, 7, s.hairHi);
  p.rect(45, 51, 2, 7, s.hairHi);
  p.rect(18, 60, 4, 2, s.hairDark);
  p.rect(41, 60, 4, 2, s.hairDark);

  p.autoOutline(s.outline);
}

function drawBustPortrait(ctx, s) {
  const p = createPortraitPainter(ctx);
  if (s.customPortrait === 'violet') {
    drawVioletBustPortrait(p, s);
    return;
  }
  const headY = s.kid ? 32 : 29;

  // --- Rambut belakang sedada dicatok (C-curl) digambar di belakang bahu/hoodie ---
  if (s.hairStyle === 'chest_ccurl') {
    p.ellipse(32, 34, 21.5, 19.5, s.hairDark);
    // Tirai rambut panjang kanan-kiri turun hingga ke dada.
    p.rect(11, 28, 12, 26, s.hairMid);
    p.rect(41, 28, 12, 26, s.hairDark);
    // Lengkungan ujung bawah ke dalam (C-curl).
    p.ellipse(16, 53, 6.5, 5.2, s.hairDark);
    p.ellipse(48, 53, 6.5, 5.2, s.hairDark);
  }

  // --- Bahu & Dada penuh sampai tepi bawah (y=63) ---
  p.ellipse(32, 62, s.kid ? 21 : 24, 16, s.topMid);
  p.rect(s.kid ? 11 : 8, 56, s.kid ? 42 : 48, 8, s.topMid);
  // Highlight bahu kiri & bayangan bahu kanan.
  p.rect(12, 49, 10, 15, s.topHi);
  p.rect(44, 49, 10, 15, s.topShade);

  if (s.outfit === 'hoodie') {
    // Kerah kupluk (hood) empuk melingkari leher & bahu.
    p.ellipse(32, 49.5, 16.5, 6.5, s.topShade);
    p.ellipse(32, 48.0, 14.5, 5.0, s.topHi);
    // Garis bukaan leher hoodie berbentuk V lembut.
    p.rect(26, 47, 12, 8, s.topShade);
    p.rect(28, 46, 8, 5, s.inner);
    // Dua tali hoodie krem menjuntai rapi di dada.
    p.rect(25, 51, 2, 11, s.stringMid);
    p.rect(25, 51, 1, 10, s.stringHi);
    p.rect(24, 60, 4, 2, s.stringHi);
    p.rect(37, 51, 2, 10, s.stringMid);
    p.rect(37, 51, 1, 9, s.stringHi);
    p.rect(36, 59, 4, 2, s.stringHi);
  } else {
    // Baju dalam di tengah dada.
    p.rect(25, 48, 14, 16, s.inner);
    p.rect(36, 48, 3, 16, s.topShade);
    if (s.accent) {
      p.rect(30, 52, 4, 2, s.accent);
      p.rect(30, 57, 4, 2, s.accent);
    }
  }

  // Syal hangat khusus Raka.
  if (s.scarfMid) {
    p.ellipse(32, 48.5, 14, 5.5, s.scarfMid);
    p.rect(21, 44, 20, 3, s.scarfHi);
    p.rect(20, 51, 24, 2, s.scarfShade);
    p.rect(36, 51, 8, 13, s.scarfMid);
    p.rect(36, 51, 3, 13, s.scarfHi);
    p.rect(42, 51, 2, 13, s.scarfShade);
  }

  // --- Leher ---
  p.rect(27, 41, 10, 8, s.skinShade);
  p.rect(28, 42, 6, 6, s.skinMid);

  // --- Kerudung belakang (Ibu & Bu Sari) ---
  if (s.hijabMid) {
    p.ellipse(32, headY + 2, 19, 19, s.hijabMid);
    p.ellipse(32, 49, 18, 11, s.hijabMid);
    p.rect(16, 48, 32, 10, s.hijabMid);
    p.rect(17, 14, 15, 4, s.hijabHi);
    p.rect(43, 24, 6, 26, s.hijabShade);
  }

  // --- Kepala Oval Besar & Ekspresif ---
  p.ellipse(32, headY, 15.2, 14.8, s.skinMid);
  p.rect(23, headY + 12, 18, 3, s.skinShade);
  p.rect(21, headY - 6, 5, 11, s.skinHi);

  // Telinga (kalau tidak tertutup kerudung).
  if (!s.hijabMid) {
    p.ellipse(16.5, headY + 1, 2.5, 3.8, s.skinMid);
    p.ellipse(47.5, headY + 1, 2.5, 3.8, s.skinShade);
  }

  // --- Rambut / Poni / Topi ---
  if (s.hairStyle === 'chest_ccurl') {
    // Mahkota rambut mengilap.
    p.ellipse(32, headY - 10, 17.5, 11.2, s.hairMid);
    // Pita kilau halus ("angel ring") ala rambut dicatok sehat.
    p.rect(19, headY - 18, 22, 4, s.hairHi);
    p.rect(22, headY - 16, 16, 2, '#b99ce0');
    // Untaian panjang kanan-kiri jatuh membingkai wajah sampai dada.
    p.rect(12, headY - 8, 6, 30, s.hairMid);
    p.rect(13, headY - 2, 2, 22, s.hairHi);
    p.rect(46, headY - 8, 6, 30, s.hairMid);
    p.rect(49, headY - 2, 2, 22, s.hairHi);
    // Ujung rambut melengkung halus ke dalam (dicatok C-curl) di atas hoodie.
    p.ellipse(17.5, headY + 24, 6.2, 4.4, s.hairMid);
    p.ellipse(20.5, headY + 26.5, 5.2, 3.0, s.hairDark);
    p.rect(14, headY + 22, 4, 2, s.hairHi);
    p.ellipse(46.5, headY + 24, 6.2, 4.4, s.hairMid);
    p.ellipse(43.5, headY + 26.5, 5.2, 3.0, s.hairDark);
    p.rect(46, headY + 22, 4, 2, s.hairHi);
    // Poni berlapis lembut dengan belahan manis di tengah agak ke kiri.
    p.rect(17, headY - 10, 12, 5, s.hairMid);
    p.rect(18, headY - 5, 6, 3, s.hairDark);
    p.rect(31, headY - 10, 14, 5, s.hairMid);
    p.rect(36, headY - 5, 7, 3, s.hairDark);
    p.px(29, headY - 8, s.skinMid);
    p.px(30, headY - 7, s.skinMid);
  } else if (!s.hijabMid) {
    p.ellipse(32, headY - 10, 17, 10.5, s.hairMid);
    p.rect(15, headY - 10, 4, 14, s.hairMid);
    p.rect(45, headY - 10, 4, 14, s.hairDark);
    p.rect(20, headY - 18, 18, 4, s.hairHi);
    // Poni berlapis.
    p.rect(18, headY - 10, 9, 5, s.hairMid);
    p.rect(20, headY - 5, 5, 3, s.hairDark);
    p.rect(29, headY - 10, 6, 6, s.hairDark);
    p.px(31, headY - 4, s.hairDark);
    p.rect(36, headY - 10, 9, 5, s.hairMid);
    p.rect(39, headY - 5, 4, 2, s.hairDark);
    if (s.ahoge) {
      p.rect(31, headY - 22, 4, 2, s.hairHi);
      p.rect(35, headY - 21, 2, 2, s.hairMid);
    }
  }

  if (s.hat === 'peci' || s.hat === 'peci_brown') {
    const body = s.hat === 'peci' ? '#1e1d26' : '#543927';
    const hi = s.hat === 'peci' ? '#454357' : '#855f44';
    p.rect(16, headY - 22, 32, 12, body);
    p.rect(18, headY - 20, 22, 2, hi);
    p.rect(16, headY - 11, 32, 2, s.outline);
  } else if (s.hat === 'cap') {
    p.ellipse(32, headY - 14, 17, 8, '#bf4136');
    p.rect(18, headY - 19, 18, 4, '#e67267');
    p.rect(12, headY - 10, 40, 4, '#8c2b22');
    p.rect(29, headY - 15, 6, 4, '#fff0c4');
  }

  // --- Mata JRPG/Persona Besar & Ekspresif ---
  const eyeY = headY - 2;
  const drawEye = (ex, isLeft) => {
    // Bulu mata atas tebal.
    p.rect(ex - 1, eyeY - 1, 7, 2, s.outline);
    if (s.lashes) {
      // Ujung bulu mata lentik halus untuk karakter perempuan.
      p.px(isLeft ? ex - 2 : ex + 6, eyeY - 2, s.outline);
      p.px(isLeft ? ex - 2 : ex + 6, eyeY - 1, s.outline);
    }
    // Sklera putih bersih.
    p.rect(ex, eyeY + 1, 5, 6, '#f8f6f2');
    // Iris besar dengan gradasi.
    p.rect(ex + 1, eyeY + 1, 4, 6, s.eyeIris);
    p.rect(ex + 1, eyeY + 5, 4, 2, s.eyeLight);
    // Pupil & kilau ganda.
    p.rect(ex + 2, eyeY + 2, 2, 3, '#171522');
    p.rect(ex + 1, eyeY + 1, 2, 2, '#ffffff');
    p.px(ex + 4, eyeY + 5, '#ffffff');
    // Alis tipis.
    p.rect(ex - 1, eyeY - 4, 7, 1, s.hairDark || s.hijabShade);
  };
  drawEye(22, true);
  drawEye(37, false);

  if (s.glasses) {
    p.rect(20, eyeY - 1, 9, 1, '#2d2636');
    p.rect(20, eyeY + 7, 9, 1, '#2d2636');
    p.rect(20, eyeY, 1, 7, '#2d2636');
    p.rect(28, eyeY, 1, 7, '#2d2636');
    p.rect(35, eyeY - 1, 9, 1, '#2d2636');
    p.rect(35, eyeY + 7, 9, 1, '#2d2636');
    p.rect(35, eyeY, 1, 7, '#2d2636');
    p.rect(43, eyeY, 1, 7, '#2d2636');
    p.rect(29, eyeY + 2, 6, 1, '#2d2636');
  }

  // Rona pipi hangat.
  p.rect(20, headY + 6, 4, 2, '#e89d8a');
  p.rect(40, headY + 6, 4, 2, '#e89d8a');
  // Hidung kecil lembut.
  p.rect(31, headY + 4, 2, 2, s.skinShade);

  // Kumis & mulut ekspresif.
  if (s.mustache) {
    p.rect(25, headY + 8, 14, 2, s.hairMid);
    p.rect(23, headY + 9, 3, 2, s.hairDark);
    p.rect(38, headY + 9, 3, 2, s.hairDark);
  }
  if (s.smile === 'grin') {
    p.rect(28, headY + 9, 8, 3, '#b85c54');
    p.rect(29, headY + 9, 6, 1, '#fff7ed');
  } else if (s.smile === 'wide') {
    p.rect(28, headY + 10, 8, 2, '#b8685c');
    p.px(27, headY + 9, '#b8685c');
    p.px(36, headY + 9, '#b8685c');
  } else {
    p.rect(29, headY + 10, 6, 1, '#b8685c');
    p.px(35, headY + 9, '#b8685c');
  }

  p.autoOutline(s.outline);
}

const portraitCache = new Map();

export function getCharacterPortraitUrl(speakerName) {
  if (!speakerName) return null;
  if (portraitCache.has(speakerName)) {
    return portraitCache.get(speakerName);
  }
  const style = PORTRAIT_STYLES[speakerName];
  if (!style) return null;

  const canvas = document.createElement('canvas');
  canvas.width = PORTRAIT_SIZE;
  canvas.height = PORTRAIT_SIZE;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, PORTRAIT_SIZE, PORTRAIT_SIZE);

  drawBustPortrait(ctx, style);

  const dataUrl = canvas.toDataURL('image/png');
  portraitCache.set(speakerName, dataUrl);
  return dataUrl;
}
