# Requirements

## Gaya visual — HD-2D Sinematik
- **Sprite 2D Pixel Ekspresif (16-bit):** Karakter utama & NPC berupa billboard sprite 2D beresolusi pixel (`24×32` px per frame) yang menghadap kamera secara presisi, kaki tepat menempel di lantai (`y = 0`), dan menerima pencahayaan serta membuang bayangan nyata sesuai siluet pixel (`alphaTest` + `customDepthMaterial`).
- **Lingkungan 3D Diorama Bertekstur Pixel:** Dunia 3D penuh (bangunan, lantai, tiang, prop) memakai tekstur pixel tajam (`NearestFilter`, `generateMipmaps: false`) agar menyatu harmonis dengan sprite 2D.
- **Fisika Alam Halus:** Rumput 3D bertekstur pixel yang bergoyang tertiup angin dan partikel kunang-kunang/angin malam.
- **Pencahayaan & Post-Processing Modern:** Render WebGL resolusi tinggi responsif (DPR dibatasi maks `1.5`), bayangan lembut real-time (`PCFSoftShadowMap`), pendar hangat selektif (`UnrealBloomPass`), serta efek **Diorama Tilt-Shift Depth of Field** (buram lembut di tepi atas & bawah layar) dengan vignette tipis.
- **Kamera:** Kamera miring mengikuti pemain dengan smooth damping, FOV `30` (rentang 25–35).
- **UI Resolusi Tinggi:** Seluruh elemen antarmuka (dialog, daftar tugas, kontrol sentuh, layar judul & ending) memakai DOM beresolusi tinggi yang tajam agar nyaman dibaca.

## Fungsional
- **F1** Layar judul dengan tombol **Mulai**.
- **F2** Gerak: WASD / tombol panah (desktop) dan **virtual joystick bulat sentuh 360°** di kiri bawah (HP).
- **F3** Tabrakan: pemain tidak menembus rumah, bangunan, tiang, NPC, pohon besar, atau batas peta (`48×40` unit).
- **F4** Interaksi: tombol `E` / `Space` (desktop) atau **tombol Aksi sentuh** di kanan bawah (HP) saat dekat objek/NPC. Tampilkan penanda interaksi (`[E]` / `!`) di atas NPC atau objek yang dapat diajak berinteraksi.
- **F5** Kotak dialog dengan nama pembicara dan tombol lanjut (klik / `E` / `Space` / Enter).
- **F6** Daftar tugas yang menunjukkan status (`Belum`, `Berjalan`, `Selesai`) beserta counter progres (contoh: `Lampion: 1/3`, `Bahan: 1/2`), dapat dibuka/ditutup lewat tombol di kanan atas atau tombol `Tab`.
- **F7** Alur pembuka menaruh tas di teras rumah, lalu empat tugas sesuai [STORY.md](STORY.md) dalam urutan bebas. Tugas Kakek Wiryo opsional.
  - Mini-game Bu Sari (mengipasi bara): **timing ritme kipas** — tekan aksi (`E` / `Space` / `Kibas Kipas!`) saat jarum berada di **zona emas** (`PAS BANGET!` `+28%`, `BAGUS!` `+16%`, meleset `-4%`); tanpa kondisi gagal; selesai saat panas bara mencapai `100%`.
- **F8** Acara puncak terbuka setelah tiga tugas wajib selesai (dipicu dengan bicara ke Ibu di lapangan; jika Kakek Wiryo belum diajak, muncul opsi konfirmasi ramah).
- **F9** Hitung mundur `5→1` (pemain menekan tombol aksi di angka terakhir, otomatis lanjut tanpa gagal jika telat), kembang api, ucapan warga satu per satu (Kakek ikut jika tugasnya selesai), ending `"Happy New Year All"`, dan tombol **Main Lagi**.
- **F10** Musik latar, efek suara, dan tombol bisu (`Mute`) di pojok kanan atas.

## Non-fungsional
- Durasi sekali main 12–18 menit.
- Jalan di Chrome desktop dan HP (responsif portrait maupun landscape), target 60 FPS di laptop, minimal 30 FPS di HP.
- Tanpa save game.
- Tanpa API berbayar: visual menggunakan procedural pixel art + geometri 3D + shader/post-processing Three.js; audio menggunakan Web Audio procedural dan/atau aset ElevenLabs yang sudah tersedia.

## Selesai jika
Game bisa dimainkan dari judul sampai ending tanpa error di console, di desktop dan HP.
