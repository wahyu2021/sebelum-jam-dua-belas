import * as THREE from 'three';
import {
  createWallPlasterTexture,
  createWoodPlankTexture,
  createRoofTileTexture,
  createFoliageTexture,
  createWindowPaneTexture,
  createDoorTexture,
  createWarungSignTexture,
  createGapuraSignTexture,
  createNoticeBoardTexture,
  createAwningStripeTexture,
  createLanternSpriteTexture,
  createMarkerTexture,
} from '../systems/PixelTexture.js';

// Builder 5 landmark kampung HD-2D diorama organik (bukan kubus kaku), pohon, pagar, dan collider AABB.

function enableShadows(mesh, cast = true, receive = true) {
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

function createGableRoof(width, depth, height, material) {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(0, height);
  shape.lineTo(width / 2, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -depth / 2);

  const uvAttr = geo.attributes.uv;
  for (let i = 0; i < uvAttr.count; i++) {
    uvAttr.setXY(i, uvAttr.getX(i) * 0.45, uvAttr.getY(i) * 0.45);
  }
  uvAttr.needsUpdate = true;

  const mesh = new THREE.Mesh(geo, material);
  enableShadows(mesh, true, true);
  return { mesh, geo };
}

function createPottedPlant(potMat, leafMat, track) {
  const pg = new THREE.Group();
  const potGeo = new THREE.CylinderGeometry(0.24, 0.16, 0.34, 8);
  const rimGeo = new THREE.CylinderGeometry(0.27, 0.25, 0.08, 8);
  const plantGeo = new THREE.DodecahedronGeometry(0.26, 0);
  const pot = enableShadows(new THREE.Mesh(potGeo, potMat));
  pot.position.y = 0.17;
  const rim = enableShadows(new THREE.Mesh(rimGeo, potMat));
  rim.position.y = 0.33;
  const bush = enableShadows(new THREE.Mesh(plantGeo, leafMat));
  bush.position.y = 0.52;
  bush.scale.set(1.0, 0.9, 1.0);
  pg.add(pot, rim, bush);
  track(potGeo, rimGeo, plantGeo);
  return pg;
}

export function buildVillageLandmarks({ isMobile = false } = {}) {
  const group = new THREE.Group();
  const obstacles = [];
  const footprints = [];
  const animators = [];
  const disposables = [];

  const track = (...items) => {
    for (const item of items) disposables.push(item);
  };

  // --- Material Bersama ---
  const wallTex = createWallPlasterTexture();
  const woodTex = createWoodPlankTexture('#6e4930', '#482d1c');
  const darkWoodTex = createWoodPlankTexture('#4c3120', '#2e1c12');
  const roofTerracottaTex = createRoofTileTexture('#924430', '#5b271a');
  const roofIjukTex = createRoofTileTexture('#443934', '#26201d');
  const foliageTex = createFoliageTexture();
  const windowTex = createWindowPaneTexture();
  const doorTex = createDoorTexture();
  const warungSignTex = createWarungSignTexture();
  const signTex = createGapuraSignTexture();
  const noticeTex = createNoticeBoardTexture();
  const awningTex = createAwningStripeTexture();

  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.92 });
  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.88 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ map: darkWoodTex, roughness: 0.92 });
  const roofMat = new THREE.MeshStandardMaterial({ map: roofTerracottaTex, roughness: 0.86 });
  const ijukRoofMat = new THREE.MeshStandardMaterial({ map: roofIjukTex, roughness: 0.94 });
  const foliageMat = new THREE.MeshStandardMaterial({
    map: foliageTex,
    roughness: 0.94,
    metalness: 0.0,
  });
  const potMat = new THREE.MeshStandardMaterial({ color: 0x9e5236, roughness: 0.88 });
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x2d5c48, roughness: 0.92 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x62616e, roughness: 0.94 });
  const brickMat = new THREE.MeshStandardMaterial({ color: 0x7d473a, roughness: 0.95 });
  const bambooMat = new THREE.MeshStandardMaterial({ color: 0x9c8249, roughness: 0.84 });
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0x3f2e20, roughness: 0.96 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x2c2e38, roughness: 0.55, metalness: 0.55 });
  const warmWindowMat = new THREE.MeshStandardMaterial({
    map: windowTex,
    emissive: 0xffb854,
    emissiveMap: windowTex,
    emissiveIntensity: 1.45,
    roughness: 0.3,
  });
  const doorMat = new THREE.MeshStandardMaterial({ map: doorTex, roughness: 0.85 });

  track(
    wallTex,
    woodTex,
    darkWoodTex,
    roofTerracottaTex,
    roofIjukTex,
    foliageTex,
    windowTex,
    doorTex,
    warungSignTex,
    signTex,
    noticeTex,
    awningTex,
    wallMat,
    woodMat,
    darkWoodMat,
    roofMat,
    ijukRoofMat,
    foliageMat,
    potMat,
    bushMat,
    stoneMat,
    brickMat,
    bambooMat,
    ropeMat,
    ironMat,
    warmWindowMat,
    doorMat
  );

  // --- 1. Gapura Kampung (x: 0, z: 15.2) ---
  {
    const g = new THREE.Group();
    g.position.set(0, 0, 15.2);

    const baseGeo = new THREE.CylinderGeometry(0.46, 0.56, 0.58, 8);
    const pillarGeo = new THREE.CylinderGeometry(0.24, 0.28, 3.2, 8);
    const ringGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.14, 8);
    const beamGeo = new THREE.BoxGeometry(6.6, 0.28, 0.44);
    const signGeo = new THREE.BoxGeometry(3.8, 0.78, 0.14);
    const bulbGeo = new THREE.SphereGeometry(0.1, 8, 8);
    track(baseGeo, pillarGeo, ringGeo, beamGeo, signGeo, bulbGeo);

    for (const side of [-2.6, 2.6]) {
      const base = enableShadows(new THREE.Mesh(baseGeo, stoneMat));
      base.position.set(side, 0.29, 0);
      g.add(base);

      const pillar = enableShadows(new THREE.Mesh(pillarGeo, bambooMat));
      pillar.position.set(side, 2.0, 0);
      g.add(pillar);

      for (const ry of [1.1, 2.2, 3.1]) {
        const ring = new THREE.Mesh(ringGeo, darkWoodMat);
        ring.position.set(side, ry, 0);
        g.add(ring);
      }

      const pot = createPottedPlant(potMat, bushMat, track);
      pot.position.set(side + (side < 0 ? -0.68 : 0.68), 0, 0.35);
      g.add(pot);

      obstacles.push({
        minX: side - 0.5,
        maxX: side + 0.5,
        minZ: 15.2 - 0.5,
        maxZ: 15.2 + 0.5,
      });
    }

    const beam = enableShadows(new THREE.Mesh(beamGeo, darkWoodMat));
    beam.position.set(0, 3.48, 0);
    g.add(beam);

    // Atap pelana lurus simetris agar rapi dan tidak menutupi tulisan papan.
    const gapuraRoof = createGableRoof(1.25, 7.0, 0.65, ijukRoofMat);
    gapuraRoof.mesh.rotation.y = Math.PI / 2;
    gapuraRoof.mesh.position.set(0, 3.62, 0);
    g.add(gapuraRoof.mesh);
    const gapuraRidgeGeo = new THREE.CylinderGeometry(0.1, 0.1, 7.1, 8);
    const gapuraRidge = enableShadows(new THREE.Mesh(gapuraRidgeGeo, darkWoodMat));
    gapuraRidge.rotation.z = Math.PI / 2;
    gapuraRidge.position.set(0, 4.26, 0);
    g.add(gapuraRidge);
    track(gapuraRoof.geo, gapuraRidgeGeo);

    const signSideMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.72 });
    const sign = enableShadows(
      new THREE.Mesh(signGeo, [
        darkWoodMat,
        darkWoodMat,
        darkWoodMat,
        darkWoodMat,
        signSideMat,
        signSideMat,
      ])
    );
    sign.position.set(0, 3.12, 0.22);
    g.add(sign);
    track(signSideMat);

    // Untaian 7 bola lampu hias hangat tersusun rapi (tanpa cone di bawahnya).
    const bulbColors = [0xffcf6e, 0xff9e75, 0x8fd8ff, 0xfff0c4];
    const gapuraBulbs = [];
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      const bx = -2.2 + t * 4.4;
      const by = 2.86 - Math.sin(t * Math.PI) * 0.2;
      const col = bulbColors[i % bulbColors.length];
      const bMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 1.75,
        roughness: 0.2,
      });
      const bulb = new THREE.Mesh(bulbGeo, bMat);
      bulb.position.set(bx, by, 0.34);
      g.add(bulb);
      track(bMat);
      gapuraBulbs.push({ mat: bMat, phase: i * 0.9 });
    }

    const gapuraLight = new THREE.PointLight(0xffbe66, 15, 14, 1.5);
    gapuraLight.position.set(0, 3.0, 0.8);
    g.add(gapuraLight);

    animators.push((elapsed) => {
      for (const b of gapuraBulbs) {
        b.mat.emissiveIntensity = 1.55 + Math.sin(elapsed * 2.6 + b.phase) * 0.42;
      }
      gapuraLight.intensity = 14.5 + Math.sin(elapsed * 1.9) * 1.0;
    });

    footprints.push({ minX: -3.2, maxX: 3.2, minZ: 14.6, maxZ: 15.8 });
    group.add(g);
  }

  // --- 2. Rumah Raka (x: -13.5, z: 3.8, menghadap selatan) ---
  {
    const g = new THREE.Group();
    g.position.set(-13.5, 0, 3.8);

    // Klon material khusus Rumah Raka agar atap & dinding bisa transparan saat Raka di belakangnya.
    const rakaWallMat = wallMat.clone();
    const rakaRoofMat = roofMat.clone();
    const rakaDarkWoodMat = darkWoodMat.clone();
    const rakaFadeMats = [rakaWallMat, rakaRoofMat, rakaDarkWoodMat];
    track(rakaWallMat, rakaRoofMat, rakaDarkWoodMat);

    const bodyGeo = new THREE.BoxGeometry(6.6, 3.1, 4.4);
    const body = enableShadows(new THREE.Mesh(bodyGeo, rakaWallMat));
    body.position.set(0, 1.55, 0);
    g.add(body);

    const roofObj = createGableRoof(7.5, 5.2, 2.0, rakaRoofMat);
    roofObj.mesh.rotation.y = Math.PI / 2;
    roofObj.mesh.position.set(0, 3.08, 0);
    g.add(roofObj.mesh);

    // Bubungan atap keramik di puncak.
    const ridgeGeo = new THREE.CylinderGeometry(0.16, 0.16, 5.35, 8);
    const ridge = enableShadows(new THREE.Mesh(ridgeGeo, rakaDarkWoodMat));
    ridge.rotation.z = Math.PI / 2;
    ridge.position.set(0, 5.05, 0);
    g.add(ridge);

    let houseFaded = false;
    group.userData.setRakaHouseFaded = (faded) => {
      const next = Boolean(faded);
      if (houseFaded === next) return;
      houseFaded = next;
      for (const m of rakaFadeMats) {
        m.transparent = next;
        m.opacity = next ? 0.18 : 1.0;
        m.depthWrite = !next;
        m.needsUpdate = true;
      }
    };

    // Pintu panel kayu dengan gagang kuningan.
    const doorGeo = new THREE.BoxGeometry(1.16, 2.05, 0.14);
    const door = enableShadows(new THREE.Mesh(doorGeo, doorMat));
    door.position.set(0, 1.02, 2.22);
    g.add(door);

    // Dua jendela hangat berpalang kusen.
    const winGeo = new THREE.BoxGeometry(1.18, 1.0, 0.12);
    const sillGeo = new THREE.BoxGeometry(1.36, 0.12, 0.28);
    track(bodyGeo, roofObj.geo, ridgeGeo, doorGeo, winGeo, sillGeo);
    for (const wx of [-2.05, 2.05]) {
      const win = new THREE.Mesh(winGeo, warmWindowMat);
      win.position.set(wx, 1.65, 2.22);
      g.add(win);

      const sill = enableShadows(new THREE.Mesh(sillGeo, darkWoodMat));
      sill.position.set(wx, 1.12, 2.28);
      g.add(sill);
    }

    // Lantai teras, anak tangga, atap teras, dan tiang bulat berumpak batu.
    const porchFloorGeo = new THREE.BoxGeometry(6.6, 0.24, 1.65);
    const porchFloor = enableShadows(new THREE.Mesh(porchFloorGeo, stoneMat), false, true);
    porchFloor.position.set(0, 0.12, 2.95);
    g.add(porchFloor);

    const stepGeo = new THREE.BoxGeometry(1.9, 0.14, 0.42);
    const step = enableShadows(new THREE.Mesh(stepGeo, stoneMat), false, true);
    step.position.set(0, 0.07, 3.92);
    g.add(step);

    const porchRoofGeo = new THREE.BoxGeometry(6.9, 0.16, 2.0);
    const porchRoof = enableShadows(new THREE.Mesh(porchRoofGeo, rakaRoofMat));
    porchRoof.position.set(0, 2.52, 3.05);
    porchRoof.rotation.x = 0.13;
    g.add(porchRoof);

    const postGeo = new THREE.CylinderGeometry(0.09, 0.1, 2.32, 8);
    const plinthGeo = new THREE.CylinderGeometry(0.16, 0.2, 0.26, 8);
    track(porchFloorGeo, stepGeo, porchRoofGeo, postGeo, plinthGeo);
    for (const px of [-3.0, 0.0, 3.0]) {
      if (px === 0) continue; // biarkan tengah tangga terbuka
      const plinth = enableShadows(new THREE.Mesh(plinthGeo, stoneMat));
      plinth.position.set(px, 0.34, 3.6);
      g.add(plinth);
      const post = enableShadows(new THREE.Mesh(postGeo, darkWoodMat));
      post.position.set(px, 1.5, 3.6);
      g.add(post);
    }

    // Pot tanaman kecil di sudut kanan teras.
    const porchPot = createPottedPlant(potMat, bushMat, track);
    porchPot.position.set(2.55, 0.24, 3.35);
    g.add(porchPot);

    // Bangku kayu teras dengan bilah dudukan & 4 kaki terpisah.
    const benchTopGeo = new THREE.BoxGeometry(1.9, 0.1, 0.62);
    const benchLegGeo = new THREE.BoxGeometry(0.12, 0.36, 0.52);
    const benchTop = enableShadows(new THREE.Mesh(benchTopGeo, woodMat));
    benchTop.position.set(-1.9, 0.62, 2.85);
    g.add(benchTop);
    for (const lx of [-2.68, -1.12]) {
      const leg = enableShadows(new THREE.Mesh(benchLegGeo, darkWoodMat));
      leg.position.set(lx, 0.4, 2.85);
      g.add(leg);
    }
    track(benchTopGeo, benchLegGeo);

    // Tas ransel cokelat Raka (muncul setelah tugas pembuka taruh_tas selesai).
    const bagGroup = new THREE.Group();
    bagGroup.position.set(-2.1, 0.94, 2.85);
    bagGroup.visible = false;
    const bagBodyGeo = new THREE.BoxGeometry(0.56, 0.58, 0.38);
    const bagMat = new THREE.MeshStandardMaterial({ color: 0x9e6234, roughness: 0.88 });
    const bagPocketGeo = new THREE.BoxGeometry(0.4, 0.24, 0.14);
    const bagStrapMat = new THREE.MeshStandardMaterial({ color: 0xf2e0be, roughness: 0.82 });
    const bagBody = enableShadows(new THREE.Mesh(bagBodyGeo, bagMat));
    const bagPocket = enableShadows(new THREE.Mesh(bagPocketGeo, bagStrapMat));
    bagPocket.position.set(0, -0.1, 0.22);
    bagGroup.add(bagBody, bagPocket);
    g.add(bagGroup);

    // Ikon panah biru-cyan menunjuk ke bangku teras sampai tas ditaruh.
    const bagMarkerTex = createMarkerTexture('arrow');
    const bagMarkerMat = new THREE.SpriteMaterial({
      map: bagMarkerTex,
      transparent: true,
      depthWrite: false,
    });
    const bagMarker = new THREE.Sprite(bagMarkerMat);
    bagMarker.scale.set(0.58, 0.58, 1);
    bagMarker.position.set(-1.9, 1.24, 2.85);
    bagMarker.visible = true;
    g.add(bagMarker);

    animators.push((elapsed) => {
      if (!bagMarker.visible) return;
      bagMarker.position.y = 1.24 + Math.sin(elapsed * 4.2) * 0.1;
    });

    track(bagBodyGeo, bagMat, bagPocketGeo, bagStrapMat, bagMarkerTex, bagMarkerMat);

    group.userData.setRakaBagPlaced = (placed) => {
      bagGroup.visible = Boolean(placed);
      bagMarker.visible = !placed;
    };

    // Lampu teras kanan yang suka kedip (sesuai dialog Ibu).
    const porchBulbGeo = new THREE.SphereGeometry(0.14, 8, 8);
    const porchBulbMat = new THREE.MeshStandardMaterial({
      color: 0xffdf9e,
      emissive: 0xffb85c,
      emissiveIntensity: 1.9,
      roughness: 0.2,
    });
    const porchBulb = new THREE.Mesh(porchBulbGeo, porchBulbMat);
    porchBulb.position.set(2.05, 2.28, 3.25);
    g.add(porchBulb);
    track(porchBulbGeo, porchBulbMat);

    const porchLight = new THREE.PointLight(0xffb85c, 15, 13, 1.5);
    porchLight.position.set(1.6, 2.1, 3.8);
    g.add(porchLight);

    animators.push((elapsed) => {
      const cycle = elapsed % 5.5;
      const dip = cycle > 4.65 && cycle < 4.9 ? 0.38 : 1.0;
      const wobble = 0.94 + Math.sin(elapsed * 6.3) * 0.06;
      porchBulbMat.emissiveIntensity = 1.9 * dip * wobble;
      porchLight.intensity = 15 * dip * wobble;
    });

    obstacles.push(
      { minX: -17.0, maxX: -10.0, minZ: 1.4, maxZ: 6.05 },
      { minX: -16.5, maxX: -14.3, minZ: 6.25, maxZ: 7.0 }
    );
    footprints.push({ minX: -17.4, maxX: -9.6, minZ: 1.0, maxZ: 7.6 });
    group.add(g);
  }

  // --- 3. Warung & Tungku Bara Bu Sari (x: -14.2, z: -11.2) ---
  {
    const g = new THREE.Group();
    g.position.set(-14.2, 0, -11.2);

    const bodyGeo = new THREE.BoxGeometry(5.6, 2.75, 3.8);
    const body = enableShadows(new THREE.Mesh(bodyGeo, woodMat));
    body.position.set(0, 1.375, 0);
    g.add(body);

    const roofObj = createGableRoof(6.4, 4.4, 1.55, ijukRoofMat);
    roofObj.mesh.rotation.y = Math.PI / 2;
    roofObj.mesh.position.set(0, 2.72, 0);
    g.add(roofObj.mesh);

    // Kanopi bergaris merah-krem & tiang silinder tipis.
    const awningMat = new THREE.MeshStandardMaterial({ map: awningTex, roughness: 0.9 });
    const awningGeo = new THREE.BoxGeometry(5.5, 0.12, 1.55);
    const awning = enableShadows(new THREE.Mesh(awningGeo, awningMat));
    awning.position.set(0, 2.26, 2.48);
    awning.rotation.x = 0.24;
    g.add(awning);

    const canPostGeo = new THREE.CylinderGeometry(0.06, 0.07, 2.08, 6);
    for (const cx of [-2.4, 2.4]) {
      const cp = enableShadows(new THREE.Mesh(canPostGeo, darkWoodMat));
      cp.position.set(cx, 1.04, 3.05);
      g.add(cp);
    }

    // Papan nama "WARUNG" di atas etalase.
    const wSignMat = new THREE.MeshStandardMaterial({ map: warungSignTex, roughness: 0.78 });
    const wSignGeo = new THREE.BoxGeometry(2.2, 0.52, 0.1);
    const wSign = enableShadows(new THREE.Mesh(wSignGeo, wSignMat));
    wSign.position.set(0, 2.52, 1.98);
    g.add(wSign);

    // Jendela etalase hangat berpalang.
    const counterWinGeo = new THREE.BoxGeometry(3.2, 1.0, 0.12);
    const counterWin = new THREE.Mesh(counterWinGeo, warmWindowMat);
    counterWin.position.set(0, 1.55, 1.92);
    g.add(counterWin);

    // Meja depan warung (sumber Arang) + 3 stoples jajanan berwarna.
    const tableGeo = new THREE.BoxGeometry(2.8, 0.12, 0.85);
    const tableLegGeo = new THREE.BoxGeometry(0.14, 0.66, 0.68);
    const table = enableShadows(new THREE.Mesh(tableGeo, darkWoodMat));
    table.position.set(-0.6, 0.72, 2.38);
    g.add(table);
    for (const lx of [-1.8, 0.6]) {
      const tl = enableShadows(new THREE.Mesh(tableLegGeo, darkWoodMat));
      tl.position.set(lx, 0.33, 2.38);
      g.add(tl);
    }

    const jarGeo = new THREE.CylinderGeometry(0.11, 0.12, 0.28, 8);
    const jarColors = [0xffcf70, 0xe87b64, 0x99d99c];
    for (let i = 0; i < 3; i++) {
      const jm = new THREE.MeshStandardMaterial({ color: jarColors[i], roughness: 0.35 });
      const jar = new THREE.Mesh(jarGeo, jm);
      jar.position.set(0.25 + i * 0.28, 0.92, 2.35);
      g.add(jar);
      track(jm);
    }

    // Rak kayu samping timur (sumber Lem).
    const shelfGeo = new THREE.BoxGeometry(0.65, 1.45, 1.55);
    const shelf = enableShadows(new THREE.Mesh(shelfGeo, darkWoodMat));
    shelf.position.set(3.15, 0.725, 0.65);
    g.add(shelf);

    track(
      bodyGeo,
      roofObj.geo,
      awningMat,
      awningGeo,
      canPostGeo,
      wSignMat,
      wSignGeo,
      counterWinGeo,
      tableGeo,
      tableLegGeo,
      jarGeo,
      shelfGeo
    );

    const warungLight = new THREE.PointLight(0xffbe6b, 16, 14, 1.5);
    warungLight.position.set(0.4, 2.0, 3.0);
    g.add(warungLight);

    obstacles.push(
      { minX: -17.15, maxX: -11.25, minZ: -13.25, maxZ: -9.15 },
      { minX: -16.25, maxX: -13.35, minZ: -9.2, maxZ: -8.35 },
      { minX: -11.4, maxX: -10.65, minZ: -11.35, maxZ: -9.75 }
    );
    footprints.push({ minX: -17.6, maxX: -10.4, minZ: -13.6, maxZ: -8.1 });
    group.add(g);

    // Tungku Bara Bu Sari (x: -7.8, z: -10.2) lengkap dengan kisi panggangan & 3 jagung bakar!
    const stoveGroup = new THREE.Group();
    stoveGroup.position.set(-7.8, 0, -10.2);

    const stoveBaseGeo = new THREE.BoxGeometry(1.38, 0.7, 0.96);
    const stoveBase = enableShadows(new THREE.Mesh(stoveBaseGeo, brickMat));
    stoveBase.position.y = 0.35;
    stoveGroup.add(stoveBase);

    const emberGeo = new THREE.BoxGeometry(0.98, 0.14, 0.64);
    const emberMat = new THREE.MeshStandardMaterial({
      color: 0xff7b36,
      emissive: 0xff4e17,
      emissiveIntensity: 1.8,
      roughness: 0.4,
    });
    const ember = new THREE.Mesh(emberGeo, emberMat);
    ember.position.y = 0.73;
    stoveGroup.add(ember);

    // Kisi panggangan besi tipis di atas bara.
    const grateBarGeo = new THREE.BoxGeometry(1.12, 0.03, 0.04);
    for (let i = -2; i <= 2; i++) {
      const bar = new THREE.Mesh(grateBarGeo, ironMat);
      bar.position.set(0, 0.85, i * 0.12);
      stoveGroup.add(bar);
    }

    // 3 tongkol jagung kuning di atas panggangan.
    const cornGeo = new THREE.CylinderGeometry(0.08, 0.09, 0.46, 8);
    const cornMat = new THREE.MeshStandardMaterial({ color: 0xf0bd3e, roughness: 0.7 });
    for (let i = -1; i <= 1; i++) {
      const corn = new THREE.Mesh(cornGeo, cornMat);
      corn.rotation.z = Math.PI / 2;
      corn.position.set(i * 0.08, 0.93, i * 0.22);
      stoveGroup.add(corn);
    }

    const emberLight = new THREE.PointLight(0xff7230, 11, 9, 1.6);
    emberLight.position.set(0, 1.15, 0);
    stoveGroup.add(emberLight);

    let emberBoosted = false;
    animators.push((elapsed) => {
      const pulse = 0.85 + Math.sin(elapsed * 5.2) * 0.18 + Math.sin(elapsed * 9.1) * 0.08;
      const mult = emberBoosted ? 1.65 : 1.0;
      emberMat.emissiveIntensity = 1.75 * pulse * mult;
      emberLight.intensity = 11 * pulse * mult;
    });

    group.userData.setEmberBoosted = (boosted) => {
      emberBoosted = Boolean(boosted);
    };

    track(stoveBaseGeo, emberGeo, emberMat, grateBarGeo, cornGeo, cornMat);
    obstacles.push({
      minX: -8.55,
      maxX: -7.05,
      minZ: -10.75,
      maxZ: -9.65,
    });
    footprints.push({ minX: -9.0, maxX: -6.6, minZ: -11.2, maxZ: -9.2 });
    group.add(stoveGroup);
  }

  // --- 4. Pos Ronda Kakek Wiryo (x: 15.2, z: -10.8) ---
  {
    const g = new THREE.Group();
    g.position.set(15.2, 0, -10.8);

    const deckGeo = new THREE.BoxGeometry(4.2, 0.44, 3.4);
    const deck = enableShadows(new THREE.Mesh(deckGeo, woodMat));
    deck.position.y = 0.22;
    g.add(deck);

    // 4 tiang bambu silinder + umpak batu kecil.
    const postGeo = new THREE.CylinderGeometry(0.11, 0.13, 2.65, 8);
    const corners = [
      [-1.85, -1.45],
      [1.85, -1.45],
      [-1.85, 1.45],
      [1.85, 1.45],
    ];
    for (const [cx, cz] of corners) {
      const post = enableShadows(new THREE.Mesh(postGeo, bambooMat));
      post.position.set(cx, 1.65, cz);
      g.add(post);
    }

    const railGeo = new THREE.BoxGeometry(3.7, 0.12, 0.12);
    const backRail = enableShadows(new THREE.Mesh(railGeo, darkWoodMat));
    backRail.position.set(0, 1.08, -1.45);
    g.add(backRail);

    const sideRailGeo = new THREE.BoxGeometry(0.12, 0.12, 2.9);
    for (const sx of [-1.85, 1.85]) {
      const sr = enableShadows(new THREE.Mesh(sideRailGeo, darkWoodMat));
      sr.position.set(sx, 1.08, 0);
      g.add(sr);
    }

    const roofObj = createGableRoof(5.0, 4.1, 1.5, ijukRoofMat);
    roofObj.mesh.rotation.y = Math.PI / 2;
    roofObj.mesh.position.set(0, 2.9, 0);
    g.add(roofObj.mesh);

    const ridgeGeo = new THREE.CylinderGeometry(0.14, 0.14, 4.2, 8);
    const ridge = enableShadows(new THREE.Mesh(ridgeGeo, darkWoodMat));
    ridge.rotation.z = Math.PI / 2;
    ridge.position.set(0, 4.38, 0);
    g.add(ridge);

    // Bangku panjang & meja kecil dengan teko kopi + 2 cangkir.
    const innerBenchGeo = new THREE.BoxGeometry(3.2, 0.36, 0.58);
    const innerBench = enableShadows(new THREE.Mesh(innerBenchGeo, darkWoodMat));
    innerBench.position.set(0, 0.62, -0.95);
    g.add(innerBench);

    const coffeeTableGeo = new THREE.BoxGeometry(1.1, 0.3, 0.6);
    const coffeeTable = enableShadows(new THREE.Mesh(coffeeTableGeo, woodMat));
    coffeeTable.position.set(0.3, 0.59, 0.35);
    g.add(coffeeTable);

    const cupGeo = new THREE.CylinderGeometry(0.07, 0.06, 0.12, 8);
    const cupMat = new THREE.MeshStandardMaterial({ color: 0xf0e4cf, roughness: 0.4 });
    const potBodyGeo = new THREE.CylinderGeometry(0.1, 0.13, 0.24, 8);
    const teapot = new THREE.Mesh(potBodyGeo, ironMat);
    teapot.position.set(0.15, 0.86, 0.35);
    g.add(teapot);
    for (const dx of [0.42, 0.62]) {
      const cup = new THREE.Mesh(cupGeo, cupMat);
      cup.position.set(dx, 0.8, 0.32 + (dx > 0.5 ? 0.12 : -0.08));
      g.add(cup);
    }

    // Kentongan bambu dengan celah resonansi gelap.
    const kentonganGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.72, 8);
    const kentongan = enableShadows(new THREE.Mesh(kentonganGeo, bambooMat));
    kentongan.position.set(-1.45, 1.85, 1.52);
    g.add(kentongan);
    const slitGeo = new THREE.BoxGeometry(0.04, 0.42, 0.04);
    const slit = new THREE.Mesh(slitGeo, ironMat);
    slit.position.set(-1.45, 1.85, 1.63);
    g.add(slit);

    const bulbGeo = new THREE.SphereGeometry(0.13, 8, 8);
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xffe4ad,
      emissive: 0xffba60,
      emissiveIntensity: 1.95,
      roughness: 0.2,
    });
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.set(0, 2.65, 0.2);
    g.add(bulb);

    const posLight = new THREE.PointLight(0xffb85c, 15, 14, 1.5);
    posLight.position.set(0, 2.45, 0.6);
    g.add(posLight);

    track(
      deckGeo,
      postGeo,
      railGeo,
      sideRailGeo,
      roofObj.geo,
      ridgeGeo,
      innerBenchGeo,
      coffeeTableGeo,
      cupGeo,
      cupMat,
      potBodyGeo,
      kentonganGeo,
      slitGeo,
      bulbGeo,
      bulbMat
    );
    obstacles.push({
      minX: 13.0,
      maxX: 17.4,
      minZ: -12.6,
      maxZ: -9.0,
    });
    footprints.push({ minX: 12.6, maxX: 17.8, minZ: -13.0, maxZ: -8.6 });
    group.add(g);
  }

  // --- 5. Lapangan Kampung (tiang tali lampion, bangku bersandaran, papan pengumuman) ---
  {
    const poleGeo = new THREE.CylinderGeometry(0.09, 0.12, 3.2, 8);
    const corners = [
      [-6.2, -11.8],
      [6.2, -11.8],
      [-6.2, -2.2],
      [6.2, -2.2],
    ];
    for (const [px, pz] of corners) {
      const pole = enableShadows(new THREE.Mesh(poleGeo, darkWoodMat));
      pole.position.set(px, 1.6, pz);
      group.add(pole);
      obstacles.push({
        minX: px - 0.28,
        maxX: px + 0.28,
        minZ: pz - 0.28,
        maxZ: pz + 0.28,
      });
    }

    const makeRope = (x1, z1, x2, z2) => {
      const len = Math.hypot(x2 - x1, z2 - z1);
      const geo = new THREE.CylinderGeometry(0.025, 0.025, len, 6);
      const mesh = new THREE.Mesh(geo, ropeMat);
      mesh.rotation.z = Math.PI / 2;
      mesh.position.set((x1 + x2) / 2, 3.05, (z1 + z2) / 2);
      mesh.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
      group.add(mesh);
      track(geo);
    };
    makeRope(-6.2, -11.8, 6.2, -11.8);
    makeRope(-6.2, -2.2, 6.2, -2.2);
    makeRope(-6.2, -11.8, 6.2, -2.2);
    makeRope(6.2, -11.8, -6.2, -2.2);
    track(poleGeo);

    // 3 lampion kertas yang menyala di atas lapangan setelah tugas Pak RT selesai.
    const plazaLanternGroup = new THREE.Group();
    plazaLanternGroup.visible = false;
    const lanternTex = createLanternSpriteTexture();
    const lanternMat = new THREE.SpriteMaterial({
      map: lanternTex,
      transparent: true,
      depthWrite: false,
    });
    const lanternCoreGeo = new THREE.SphereGeometry(0.16, 8, 8);
    const lanternCoreMat = new THREE.MeshStandardMaterial({
      color: 0xffe6ab,
      emissive: 0xffb854,
      emissiveIntensity: 2.3,
      roughness: 0.2,
    });
    const plazaSpots = [
      { x: -2.4, z: -8.9, phase: 0.2 },
      { x: 0.0, z: -7.0, phase: 1.5 },
      { x: 2.4, z: -5.1, phase: 2.8 },
    ];
    const plazaLanternSprites = [];
    for (const ps of plazaSpots) {
      const sprite = new THREE.Sprite(lanternMat);
      sprite.scale.set(1.1, 1.1, 1);
      sprite.position.set(ps.x, 2.65, ps.z);
      plazaLanternGroup.add(sprite);

      const core = new THREE.Mesh(lanternCoreGeo, lanternCoreMat);
      core.position.set(ps.x, 2.65, ps.z);
      plazaLanternGroup.add(core);
      plazaLanternSprites.push({ sprite, core, baseX: ps.x, baseY: 2.65, phase: ps.phase });
    }
    const plazaLight = new THREE.PointLight(0xffbe66, 24, 22, 1.4);
    plazaLight.position.set(0, 3.0, -7.0);
    plazaLanternGroup.add(plazaLight);
    group.add(plazaLanternGroup);
    track(lanternTex, lanternMat, lanternCoreGeo, lanternCoreMat);

    animators.push((elapsed) => {
      if (!plazaLanternGroup.visible) return;
      for (const l of plazaLanternSprites) {
        const swayX = Math.sin(elapsed * 2.2 + l.phase) * 0.05;
        const swayY = Math.cos(elapsed * 2.8 + l.phase) * 0.03;
        l.sprite.position.x = l.baseX + swayX;
        l.sprite.position.y = l.baseY + swayY;
        l.core.position.x = l.baseX + swayX;
        l.core.position.y = l.baseY + swayY;
      }
      plazaLight.intensity = 24 + Math.sin(elapsed * 3.1) * 1.6;
    });

    group.userData.setPlazaLanternsLit = (lit) => {
      plazaLanternGroup.visible = Boolean(lit);
    };

    // Dua bangku kayu bersandaran di sisi timur lapangan.
    const benchSeatGeo = new THREE.BoxGeometry(0.56, 0.09, 1.85);
    const benchBackGeo = new THREE.BoxGeometry(0.08, 0.42, 1.85);
    const benchLegGeo = new THREE.BoxGeometry(0.46, 0.38, 0.12);
    track(benchSeatGeo, benchBackGeo, benchLegGeo);
    for (const bz of [-5.8, -8.5]) {
      const bg = new THREE.Group();
      bg.position.set(6.9, 0, bz);
      const seat = enableShadows(new THREE.Mesh(benchSeatGeo, woodMat));
      seat.position.y = 0.42;
      bg.add(seat);
      const back = enableShadows(new THREE.Mesh(benchBackGeo, woodMat));
      back.position.set(0.24, 0.72, 0);
      back.rotation.z = -0.16;
      bg.add(back);
      for (const lz of [-0.72, 0.72]) {
        const leg = enableShadows(new THREE.Mesh(benchLegGeo, darkWoodMat));
        leg.position.set(0, 0.19, lz);
        bg.add(leg);
      }
      group.add(bg);
      obstacles.push({
        minX: 6.5,
        maxX: 7.3,
        minZ: bz - 0.98,
        maxZ: bz + 0.98,
      });
      footprints.push({ minX: 6.3, maxX: 7.5, minZ: bz - 1.15, maxZ: bz + 1.15 });
    }

    // Papan Pengumuman beratap miring di persimpangan tengah.
    const nb = new THREE.Group();
    nb.position.set(4.2, 0, 4.8);
    const nbPostGeo = new THREE.CylinderGeometry(0.08, 0.09, 2.05, 8);
    for (const nx of [-0.95, 0.95]) {
      const p = enableShadows(new THREE.Mesh(nbPostGeo, darkWoodMat));
      p.position.set(nx, 1.02, 0);
      nb.add(p);
    }
    const boardGeo = new THREE.BoxGeometry(2.1, 1.3, 0.14);
    const boardFaceMat = new THREE.MeshStandardMaterial({ map: noticeTex, roughness: 0.85 });
    const board = enableShadows(
      new THREE.Mesh(boardGeo, [
        darkWoodMat,
        darkWoodMat,
        darkWoodMat,
        darkWoodMat,
        boardFaceMat,
        boardFaceMat,
      ])
    );
    board.position.set(0, 1.48, 0);
    nb.add(board);

    // Atap pelana lurus simetris untuk papan pengumuman.
    const nbRoof = createGableRoof(0.95, 2.55, 0.4, ijukRoofMat);
    nbRoof.mesh.rotation.y = Math.PI / 2;
    nbRoof.mesh.position.set(0, 2.15, 0);
    nb.add(nbRoof.mesh);

    if (!isMobile) {
      const nbLight = new THREE.PointLight(0xffcb78, 5, 6.5, 1.6);
      nbLight.position.set(0, 1.9, 0.65);
      nb.add(nbLight);
    }

    track(nbPostGeo, boardGeo, boardFaceMat, nbRoof.geo);
    obstacles.push({
      minX: 3.1,
      maxX: 5.3,
      minZ: 4.45,
      maxZ: 5.15,
    });
    footprints.push({ minX: 2.9, maxX: 5.5, minZ: 4.2, maxZ: 5.4 });
    group.add(nb);
  }

  // --- 6. Pohon Kampung 3D Organik (5 Rumpun Dodecahedron + Cabang Kayu, Tanpa Kartu Silang) ---
  {
    const trunkGeo = new THREE.CylinderGeometry(0.18, 0.34, 2.3, 7);
    const rootGeo = new THREE.CylinderGeometry(0.32, 0.48, 0.42, 7);
    const branchGeo = new THREE.CylinderGeometry(0.08, 0.14, 1.0, 6);
    const puffGeo = new THREE.DodecahedronGeometry(1.0, 0);
    track(trunkGeo, rootGeo, branchGeo, puffGeo);

    const puffOffsets = [
      { x: 0.0, y: 0.3, z: 0.0, sx: 1.38, sy: 1.15, sz: 1.32 },
      { x: -0.78, y: -0.05, z: 0.25, sx: 0.92, sy: 0.82, sz: 0.88 },
      { x: 0.82, y: -0.08, z: -0.2, sx: 0.95, sy: 0.8, sz: 0.9 },
      { x: -0.18, y: 0.92, z: -0.22, sx: 0.92, sy: 0.82, sz: 0.86 },
      { x: 0.22, y: -0.05, z: 0.72, sx: 0.84, sy: 0.72, sz: 0.8 },
    ];

    const treeSpots = [
      { x: 11.5, z: 11.5, s: 1.05 },
      { x: 16.8, z: 12.6, s: 1.15 },
      { x: 18.6, z: 5.2, s: 1.0 },
      { x: 18.4, z: -2.0, s: 0.92 },
      { x: 10.6, z: -15.4, s: 1.05 },
      { x: 2.8, z: -16.4, s: 0.95 },
      { x: -6.4, z: -16.2, s: 1.05 },
      { x: -19.2, z: -15.2, s: 1.1 },
      { x: -19.8, z: -3.2, s: 1.0 },
      { x: -19.4, z: 11.8, s: 1.12 },
      { x: -9.8, z: 14.5, s: 0.95 },
      { x: 6.4, z: 14.2, s: 0.9 },
    ];

    const animatedCrowns = [];
    for (let idx = 0; idx < treeSpots.length; idx++) {
      const t = treeSpots[idx];
      const tg = new THREE.Group();
      tg.position.set(t.x, 0, t.z);
      tg.scale.setScalar(t.s);

      const root = enableShadows(new THREE.Mesh(rootGeo, darkWoodMat));
      root.position.y = 0.21;
      tg.add(root);

      const trunk = enableShadows(new THREE.Mesh(trunkGeo, darkWoodMat));
      trunk.position.y = 1.25;
      tg.add(trunk);

      const bLeft = enableShadows(new THREE.Mesh(branchGeo, darkWoodMat));
      bLeft.position.set(-0.36, 2.08, 0.08);
      bLeft.rotation.z = 0.62;
      tg.add(bLeft);

      const bRight = enableShadows(new THREE.Mesh(branchGeo, darkWoodMat));
      bRight.position.set(0.38, 2.04, -0.06);
      bRight.rotation.z = -0.58;
      tg.add(bRight);

      const crownGroup = new THREE.Group();
      crownGroup.position.y = 2.85;
      crownGroup.rotation.y = idx * 0.95;

      for (const po of puffOffsets) {
        const puff = enableShadows(new THREE.Mesh(puffGeo, foliageMat));
        puff.position.set(po.x, po.y, po.z);
        puff.scale.set(po.sx, po.sy, po.sz);
        puff.rotation.set(idx * 0.3, po.x * 0.6, po.z * 0.5);
        crownGroup.add(puff);
      }

      tg.add(crownGroup);
      animatedCrowns.push({ group: crownGroup, phase: idx * 0.8 });

      group.add(tg);
      const r = 0.42 * t.s;
      obstacles.push({
        minX: t.x - r,
        maxX: t.x + r,
        minZ: t.z - r,
        maxZ: t.z + r,
      });
      footprints.push({
        minX: t.x - 1.0 * t.s,
        maxX: t.x + 1.0 * t.s,
        minZ: t.z - 1.0 * t.s,
        maxZ: t.z + 1.0 * t.s,
      });
    }

    animators.push((elapsed) => {
      for (const c of animatedCrowns) {
        c.group.rotation.z = Math.sin(elapsed * 1.1 + c.phase) * 0.025;
      }
    });
  }

  // --- 7. Pagar Kayu Tepi Kampung (Tiang Silinder Berujung Bulat) ---
  {
    const fencePostGeo = new THREE.CylinderGeometry(0.1, 0.12, 1.05, 7);
    const fenceCapGeo = new THREE.SphereGeometry(0.1, 7, 6);
    const railHGeo = new THREE.BoxGeometry(3.2, 0.11, 0.08);
    const railVGeo = new THREE.BoxGeometry(0.08, 0.11, 3.2);
    track(fencePostGeo, fenceCapGeo, railHGeo, railVGeo);

    const placePost = (x, z) => {
      const post = enableShadows(new THREE.Mesh(fencePostGeo, darkWoodMat), false, true);
      post.position.set(x, 0.525, z);
      const cap = new THREE.Mesh(fenceCapGeo, darkWoodMat);
      cap.position.set(x, 1.05, z);
      group.add(post, cap);
    };

    const addHorizontalRun = (z, xStart, xEnd) => {
      for (let x = xStart; x < xEnd; x += 3.2) {
        const segEnd = Math.min(x + 3.2, xEnd);
        placePost(x, z);
        if (segEnd - x >= 2.2) {
          for (const ry of [0.35, 0.78]) {
            const rail = enableShadows(new THREE.Mesh(railHGeo, woodMat), false, true);
            rail.position.set(x + 1.6, ry, z);
            group.add(rail);
          }
        }
      }
      placePost(xEnd, z);
    };

    const addVerticalRun = (x, zStart, zEnd) => {
      for (let z = zStart; z < zEnd; z += 3.2) {
        const segEnd = Math.min(z + 3.2, zEnd);
        placePost(x, z);
        if (segEnd - z >= 2.2) {
          for (const ry of [0.35, 0.78]) {
            const rail = enableShadows(new THREE.Mesh(railVGeo, woodMat), false, true);
            rail.position.set(x, ry, z + 1.6);
            group.add(rail);
          }
        }
      }
      placePost(x, zEnd);
    };

    addHorizontalRun(-18.5, -22.4, 22.4);
    addHorizontalRun(18.2, -22.4, -3.0);
    addHorizontalRun(18.2, 3.0, 22.4);
    addVerticalRun(-22.5, -18.5, 18.2);
    addVerticalRun(22.5, -18.5, 18.2);
  }

  return {
    group,
    obstacles,
    footprints,
    animators,
    disposables,
    setPlazaLanternsLit: group.userData.setPlazaLanternsLit,
    setEmberBoosted: group.userData.setEmberBoosted,
    setRakaBagPlaced: group.userData.setRakaBagPlaced,
    setRakaHouseFaded: group.userData.setRakaHouseFaded,
  };
}
