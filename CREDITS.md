# Credits & Lisensi Aset

Seluruh aset pada proyek **"Sebelum Jam Dua Belas"** adalah buatan sendiri (prosedural) atau berlisensi bebas. Tidak ada aset Final Fantasy atau aset berhak cipta pihak ketiga yang digunakan.

## Mesin & Pustaka
- **Three.js** — MIT License (https://threejs.org/)
  - Termasuk post-processing bawaan (`EffectComposer`, `RenderPass`, `UnrealBloomPass`, `ShaderPass`, `OutputPass`).
- **Vite** — MIT License (https://vitejs.dev/)

## Aset Visual (Prosedural)
- Tekstur lantai kampung (rumput malam & jalan setapak batu/tanah) — dibuat secara prosedural via Canvas 2D di `src/systems/PixelTexture.js`.
- Sprite billboard lampion hangat — dibuat secara prosedural via Canvas 2D di `src/systems/PixelTexture.js`.
- Sprite sheet pixel JRPG 16-bit Raka 4 arah (`32×48` px, 4 frame per arah, outline berwarna & shading 4 tingkat) — dibuat secara prosedural via Canvas 2D di `src/systems/CharacterSprites.js`.
- Sprite sheet pixel JRPG 16-bit Violet 4 arah (`32×48` px, 4 frame per arah, hoodie lavender & rambut sedada dicatok C-curl) serta potret bust close-up `64×64` px — dibuat secara prosedural via Canvas 2D di `src/systems/CharacterSprites.js`.
- Tekstur bilah rumput 3D pixel (`16×16` px) — dibuat secara prosedural via Canvas 2D di `src/systems/PixelTexture.js`.
- Shader Tilt-Shift Diorama Depth of Field & animasi angin rumput 3D — ditulis kustom di `src/systems/PixelRenderer.js` dan `src/scenes/VillageScene.js`.
- Partikel kunang-kunang malam — dibuat secara prosedural dengan `THREE.Points` di `src/scenes/VillageScene.js`.
- Tekstur pixel bangunan kampung (dinding plester, papan kayu, genteng terakota/ijuk, kanopi warung, papan gapura, papan pengumuman, dedaunan pohon) — dibuat secara prosedural via Canvas 2D di `src/systems/PixelTexture.js`.
- Geometri 3D diorama kampung (gapura, rumah Raka, warung & tungku bara, pos ronda, lapangan & tiang tali, bangku, papan pengumuman, pohon, pagar tepi) — dibuat secara prosedural di `src/scenes/VillageBuildings.js`.
- Sprite pixel JRPG 16-bit 5 NPC warga (Ibu, Pak RT, Bu Sari, Dito, Kakek Wiryo, `32×48` px, 2 frame kedip mata) — dibuat secara prosedural via Canvas 2D di `src/systems/CharacterSprites.js`.
- Sprite pixel 16×16 item collectible (lampion, arang, karton, lem) — dibuat secara prosedural via Canvas 2D di `src/systems/PixelTexture.js`.
- Sistem partikel kembang api 3D (`THREE.Points` aditif + kilat langit dinamis) — dibuat secara prosedural di `src/systems/FireworksSystem.js`.
- Ikon penanda tugas NPC (`!` & bintang) — dibuat secara prosedural via Canvas 2D di `src/systems/PixelTexture.js`.
- Model 3D tas ransel Raka di bangku teras — dibuat secara prosedural di `src/scenes/VillageBuildings.js`.
- Langit malam gradien (sky dome), bintang berkelip, bulan hangat dengan halo, dan siluet perbukitan jauh — dibuat secara prosedural di `src/scenes/VillageScene.js`.
- Sabuk hutan pohon 3D luar pagar (`InstancedMesh` silinder + tajuk organik `DodecahedronGeometry`) & hamparan tanah luar — dibuat secara prosedural di `src/scenes/VillageScene.js`.
- Tekstur pixel organik (tajuk dedaunan pohon 48×48, jendela berpalang kusen hangat, pintu panel kayu, papan `"WARUNG"`) — dibuat secara prosedural di `src/systems/PixelTexture.js`.

## Aset Audio
- **ElevenLabs Sound Effects (`eleven_text_to_sound_v3`):**
  - `public/assets/audio/ambience-night.mp3` (10s, loop) — *"peaceful tropical village night ambience, soft distant crickets, gentle warm evening breeze, seamless loop, cozy slice of life game"*
  - `public/assets/audio/bgm-village.mp3` (22s, loop, via `sfx --loop` karena Music API HTTP 402 pada paket gratis) — *"gentle warm acoustic guitar and soft electric piano chords, cozy nostalgic village night background music loop, calm 76 BPM, instrumental"*
  - `public/assets/audio/sfx-firework.mp3` (1.8s) — *"warm celebratory firework burst in night sky, deep soft boom followed by sparkling crackle tail, cozy festival game"*
  - `public/assets/audio/sfx-fan-ember.mp3` (0.8s) — *"bamboo hand fan whoosh over glowing charcoal embers with subtle warm spark crackle, short game sound effect"*
- **Web Audio API Prosedural** (`src/systems/AudioSystem.js`):
  - Komposisi musik berlapis 8-bar (64 langkah) dengan warm delay/reverb bus:
    - BGM Malam Kampung (F Mayor nostalgia: `Fmaj7 – Em7 – Dm9 – Cmaj7 – Bbmaj7 – Am7 – Gm9 – C9sus4`).
    - BGM Ending Tahun Baru (G Mayor hangat: `Gmaj7 – D/F# – Em7 – Bm7 – Cmaj7 – G/B – Am9 – D9sus4`).
  - Voice instrumen: Rhodes electric piano pad, arpeggio gitar akustik/kalimba, dual-oscillator lead lembut, dan soft bass.
  - SFX langkah kaki, ketikan dialog per pembicara, chime ambil item, fanfare tugas selesai, tick hitung mundur, klik UI, serta fallback prosedural untuk ambience, kipas bara, dan kembang api.
