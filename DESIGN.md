# Design Document — Sebelum Jam Dua Belas

## 1. Design Brief
- **Player promise:** Rasakan hangatnya pulang kampung di malam 31 Desember dengan membantu tetangga kecil-kecilan sebelum jam dua belas berdentang.
- **Target feeling:** Hangat, akrab, sedikit nostalgia, santai tanpa tekanan kalah.
- **Primary verb:** Berjalan dan berinteraksi (`E` / tombol sentuh) dengan warga serta benda di sekitar kampung.
- **Secondary verbs:** Mengumpulkan barang tugas, mengipasi bara (tekan berulang), memilih waktu memulai acara puncak, menekan tombol aksi di akhir hitung mundur.
- **Loop 5–30 detik:** Berjalan menuju landmark/NPC bercahaya → baca petunjuk/dialog singkat → ambil barang atau jalankan aksi → lihat progres tugas berubah.
- **Perubahan 1–5 menit:** Kampung perlahan terasa makin hidup — tas ditaruh, lampion lapangan menyala lebih terang, bara tungku Bu Sari menyala, terompet Dito jadi, Kakek Wiryo ikut pindah ke lapangan.
- **Risiko & gagal:** Tidak ada *game over* (sesuai genre *slice of life*). Mini-game bara menurunkan progres perlahan bila berhenti mengipasi, namun selalu bisa diselesaikan.
- **Komunikasi keputusan berikutnya:** Ikon penanda (`!`, `[E]`) di atas NPC/item, cahaya hangat di sekitar area aktif, dan daftar tugas dengan counter progres (`1/3`, `1/2`).
- **Non-goals:** Tidak ada save game, tidak ada sistem inventaris kompleks, tidak ada backend, tidak ada aset pihak ketiga berlisensi ketat.

## 2. Core Loop Contract
`Pemain berjalan & berinteraksi untuk menyelesaikan persiapan malam tahun baru (lampion, bara, terompet, dan opsional mengajak Kakek) sementara suasana malam kampung yang temaram memberi arah; keberhasilan menyalakan landmark kampung dan membuka acara puncak jam dua belas; tidak ada penalti gagal permanen dan Main Lagi mereset seluruh sesi secara instan.`

## 3. Tata Letak Peta Kampung (Seamless 1 Peta)
Ukuran peta: **`48 × 40` unit** (`x` dari `-24` ke `+24`, `z` dari `-20` ke `+20`).
- **Selatan (`x: 0, z: +14`):** Gapura Kampung — spawn awal Raka & Ibu (Babak 1).
- **Barat Daya (`x: -12, z: +8`):** Rumah Raka — titik `taruh_tas` & item **Karton** di teras.
- **Barat Daya Dalam (`x: -6, z: +10`):** Halaman depan rumah — NPC **Dito**.
- **Barat Laut (`x: -13, z: -6`):** Warung — item **Arang** (meja depan) & **Lem** (rak samping).
- **Barat Laut Tengah (`x: -6, z: -7`):** Halaman samping warung — NPC **Bu Sari** & tungku bara.
- **Tengah / Utara (`x: 0, z: -7`):** Lapangan Kampung — NPC **Pak RT**, **Ibu** (setelah `taruh_tas`), tiang lampion, bangku Kakek (jika diajak), dan area kembang api.
- **Timur Laut (`x: +14, z: -8`):** Pos Ronda — NPC **Kakek Wiryo**.
- **Lokasi 3 Lampion (Tugas Pak RT):**
  1. Dekat pohon timur gapura (`x: +11, z: +11`)
  2. Belakang warung (`x: -17, z: -12`)
  3. Tepi utara lapangan (`x: +4, z: -15`)
- **Papan Pengumuman:** Dekat persimpangan tengah (`x: +4, z: +5`).

```text
   z = -20  [================ Pagar Utara Kampung ================]
            [Lampion 2]
            [  Warung   ]   [Bu Sari]     [Lampion 3]
            [Arang & Lem]                 [Lapangan: Pak RT]    [Pos Ronda]
            (x=-13,z=-6)    (x=-6,z=-7)   [& Ibu (Babak 3) ]    [Kakek Wiryo]
                                          (x=0,z=-7)            (x=+14,z=-8)
                                                      [Papan]
            [Rumah Raka]                              (x=+4,z=+5)
            [Tas & Karton]  [Dito]
            (x=-12,z=+8)    (x=-6,z=+10)                        [Lampion 1]
                                          [Gapura / Spawn]      (x=+11,z=+11)
   z = +20                                (x=0,z=+14)
```

## 4. Rencana Aset Visual — HD-2D Sinematik (Procedural)
Semua tekstur menggunakan `THREE.CanvasTexture` dengan `NearestFilter` (`generateMipmaps: false`), dirender di atas pipeline WebGL resolusi tinggi (`EffectComposer` + `PCFSoftShadowMap` + `UnrealBloomPass` + Tilt-Shift Diorama Depth of Field) tanpa API gambar/3D berbayar:
- **Tahap 1:** Tekstur ubin lantai kampung (rumput malam + jalan setapak batu/tanah), tiang lampu sederhana, dan sprite billboard lampion hangat.
- **Tahap 2 (aktif):**
  - Pipeline post-processing HD-2D Sinematik (bayangan lembut real-time, bloom hangat, tilt-shift DOF diorama, vignette tipis).
  - Sprite sheet pixel Raka 4 arah (`24×32` px × 4 kolom × 4 baris) dengan ekspresi wajah, jaket hangat, syal krem, tas ransel, serta *shadow silhouette* nyata dan bayangan kontak.
  - Rumput 3D bertekstur pixel (`InstancedMesh` cross-quad dengan shader angin halus).
  - Partikel malam hangat (kunang-kunang) dan UI DOM resolusi tinggi (D-pad sentuh + petunjuk kontrol).
- **Tahap 3:** Geometri 3D diorama bertekstur pixel untuk gapura, rumah Raka, warung, pos ronda, lapangan, pohon, bangku, pagar.
- **Tahap 4–6:** Sprite NPC (Ibu, Pak RT, Bu Sari, Dito, Kakek Wiryo), item (lampion, arang, karton, lem), ikon interaksi, partikel kembang api 3D.

## 5. Rencana Audio (Tahap 7)
Memakai kombinasi Web Audio API prosedural (nol biaya) dan aset ElevenLabs opsional jika tersedia di workspace:
- **BGM Utama:** Musik akustik/lo-fi malam hangat yang tenang (loop).
- **BGM Ending:** Melodi hangat tahun baru yang lebih ceria.
- **Ambience:** Jangkrik & angin malam pelan.
- **SFX:** Langkah kaki di tanah/batu, bunyi ketikan dialog lembut, ambil item (chime pendek), kipas bara (desis angin + percikan), hitung mundur (tick lembut), letusan kembang api (pop & gemerlap), klik UI.
