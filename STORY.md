# Sebelum Jam Dua Belas

Raka, mahasiswa rantau, pulang kampung sore 31 Desember dan merasa canggung. Di akhir ia merasa benar-benar pulang.

---

## Babak 1: Pulang (±2 menit) — Gapura & Rumah Raka

### Scene 1.1: Tiba di Gapura (Wajib, Pembuka)
Raka muncul di bawah gapura kampung sambil menenteng tas ransel. Ibu berdiri di depan gapura menyambutnya.

- **Ibu:** "Akhirnya pulang juga. Taruh tasmu, lalu bantu warga, ya. Acaranya jam dua belas."
- **Raka:** "Iya, Bu. Kampung ternyata masih sama, ya."
- **Ibu:** "Sama kok. Cuma lampu teras sebelah kanan yang suka kedip. Rumah kita di kiri bawah sana, tinggal ikut jalan batu."
- **Ibu:** "Nanti kalau tas sudah ditaruh, coba keliling sapa Pak RT di lapangan, Bu Sari di samping warung, sama Dito di depan rumah. Katanya mereka butuh bantuan."

### State Tugas Pembuka: `taruh_tas` (Wajib sebelum Babak 2 terbuka)
- **Ibu (`sedang_berjalan`):** "Tasnya ditaruh dulu di teras rumah, Nak. Biar pundakmu nggak pegal."
- **Pintu/Teras Rumah Raka (`sedang_berjalan`):**
  - *Narasi:* "Raka meletakkan ransel besarnya di bangku teras. Suara koper berderit pelan, lalu suasana terasa sedikit lebih ringan."
  - **Raka:** "Oke, tas sudah aman. Saatnya keliling sebelum makin malam."
- **Ibu (`selesai`):** "Nah, begitu kelihatan lebih santai. Ibu mau siap-siap di lapangan dulu ya. Kalau semua sudah beres, samperin Ibu di sana."

*(Setelah `taruh_tas` selesai, Ibu berpindah ke Lapangan Kampung, dan keempat tugas warga di Babak 2 terbuka secara bebas.)*

---

## Babak 2: Bantu Warga (±10 menit) — Urutan Bebas

### 1. Pak RT (Wajib) — Tiga Lampion di Lapangan
Lokasi NPC: Lapangan Kampung (tengah utara).
Item yang dicari: **3 Lampion** (dekat pohon timur gapura, belakang warung, tepi utara lapangan).

- **`belum_diambil`:**
  - **Pak RT:** "Eh, Raka! Kapan nyampe? Pas banget kamu pulang."
  - **Raka:** "Baru aja, Pak. Ada yang bisa dibantu buat nanti malam?"
  - **Pak RT:** "Banyak, tapi yang paling darurat ini. Tadi angin sore lumayan kencang, tiga lampion kertas kita kabur entah ke mana."
  - **Pak RT:** "Tanpa lampion, lapangan kita gelap seperti rapat yang tidak ada kopinya."
  - **Raka:** "Haha, iya juga sih. Kelihatan ke mana aja tadi?"
  - **Pak RT:** "Kayaknya satu ke arah pohon dekat gapura timur, satu di belakang warung, satu lagi di tepi utara lapangan. Tolong ambilin ya, Nak."
- **`sedang_berjalan` (0–2 lampion):**
  - **Pak RT:** "Gimana, sudah ketemu berapa? Baru `{count}/3` nih. Cari pelan-pelan aja, cahayanya masih nyala redup kok."
- **Saat mengambil masing-masing lampion:**
  - *Lampion 1 (dekat pohon timur gapura):* "Lampion kuning tersangkut di ranting rendah. Masih utuh! (1/3)"
  - *Lampion 2 (belakang warung):* "Lampion merah nyelip di balik peti kayu belakang warung. Untung nggak robek. (2/3)"
  - *Lampion 3 (tepi utara lapangan):* "Lampion oranye tergeletak dekat pagar utara lapangan. Lengkap sudah! (3/3)"
- **`sedang_berjalan` (3/3 lampion, kembali ke Pak RT):**
  - **Raka:** "Pak, ini tiga lampionnya ketemu semua."
  - **Pak RT:** "Wah, mantap! Sini Bapak gantungin langsung."
  - *(Tiga lampion menyala di tiang lapangan, cahaya lapangan jadi lebih hangat.)*
  - **Pak RT:** "Nah, begini baru kelihatan mau tahun baruan. Terima kasih ya, Raka. Nggak percuma kamu kuliah jauh-jauh, matamu masih jeli!"
- **`selesai`:**
  - **Pak RT:** "Lapangan sudah terang. Tinggal nunggu bara Bu Sari sama terompetnya Dito nih."

---

### 2. Bu Sari (Wajib) — Arang & Kipas Bara
Lokasi NPC: Halaman samping Warung (barat laut).
Item yang dicari: **1 Karung Arang** di meja/depan Warung.
Mini-game: **Mengipasi Bara** (timing ritme kipas: kibas saat jarum tepat di zona emas sampai panas bara 100%; tanpa kondisi kalah).

- **`belum_diambil`:**
  - **Bu Sari:** "Lho, Raka! Makin tinggi aja sekarang, tapi mukanya masih sama kayak waktu suka jajan es lilin."
  - **Raka:** "Halo, Bu Sari. Aromanya sudah kecium dari rumah nih, bakar apa?"
  - **Bu Sari:** "Jagung sama sosis buat warga. Tapi arang cadangan Ibu belum diambil dari meja warung depan. Tolong ambilin ya, Nak?"
  - **Bu Sari:** "Kalau arangnya sudah sampai sini, sekalian bantu Ibu kipasin baranya biar cepat nyala merah."
- **`sedang_berjalan` (belum ambil arang):**
  - **Bu Sari:** "Arangnya masih di meja depan warung tuh, Nak. Dekat rak kayu sebelah kiri."
- **Saat mengambil Arang di Warung:**
  - *Narasi:* "Raka mengangkat karung arang kecil yang dibungkus koran bekas. Tangannya sedikit kotor oleh debu hitam."
  - **Raka:** "Lumayan berat juga ternyata. Langsung bawa ke Bu Sari."
- **`sedang_berjalan` (sudah bawa arang, masuk mini-game):**
  - **Raka:** "Ini arangnya, Bu."
  - **Bu Sari:** "Sip, langsung masukin ke tungku. Nah, sekarang bagianmu nih—kipas terus sampai baranya merah merata!"
  - *(Mini-game dimulai: "Tekan E / Spasi / Tombol Aksi berulang untuk mengipasi bara!")*
- **Setelah mini-game selesai (bar 100%):**
  - *Narasi:* "Percikan api kecil naik ke udara malam. Aroma asap hangat langsung mengisi halaman warung."
  - **Bu Sari:** "Pas! Pinter juga masih ingat caranya."
  - **Bu Sari:** "Dulu kamu kecil, yang gosong pun kamu habiskan."
  - **Raka:** "Hahaha, soalnya waktu itu takut nggak kebagian lagi, Bu."
  - **Bu Sari:** "Malam ini nggak bakal kehabisan. Nanti mampir lagi pas jagungnya matang, ya."
- **`selesai`:**
  - **Bu Sari:** "Baranya sudah mantap. Tinggal tunggu jam dua belas sambil bakar jagung."

---

### 3. Dito (Wajib) — Karton & Lem untuk Terompet
Lokasi NPC: Halaman depan Rumah Raka (barat daya).
Item yang dicari: **1 Gulungan Karton** (teras rumah Raka) dan **1 Botol Lem** (rak samping warung).

- **`belum_diambil`:**
  - **Dito:** "Kak Raka! Akhirnya pulang!"
  - **Raka:** "Hai, Dito. Wah, sibuk banget nih kayaknya?"
  - **Dito:** "Iya! Aku mau bikin terompet tahun baru paling besar se-kampung, tapi bahannya belum lengkap."
  - **Dito:** "Aku butuh karton bekas sama lem. Katanya di teras rumah Kakak ada karton, terus lemnya ada di rak warung. Boleh tolong ambilin, Kak?"
  - **Raka:** "Boleh banget. Tunggu sebentar ya."
- **`sedang_berjalan` (belum lengkap):**
  - **Dito:** "Kartonnya ada di teras rumah Kakak, lemnya di rak warung. Sekarang baru ada `{count}/2`."
- **Saat mengambil Karton (teras rumah Raka):**
  - *Narasi:* "Raka menemukan gulungan karton tebal di samping bangku teras. Cukup kaku untuk dibentuk terompet."
- **Saat mengambil Lem (rak samping warung):**
  - *Narasi:* "Sebotol lem kertas putih tergeletak rapi di rak kayu warung. Masih penuh."
- **`sedang_berjalan` (2/2 lengkap, kembali ke Dito):**
  - **Raka:** "Nih, karton sama lemnya sudah lengkap."
  - **Dito:** "Yeay! Makasih, Kak Raka!"
  - *(Dito duduk diam sebentar sambil memegang karton.)*
  - **Dito:** "Kakak nanti pergi lagi, ya?"
  - **Raka:** "Iya. Tapi malam ini Kakak di sini."
  - **Dito:** "Oke deh... berarti nanti tiup terompetnya harus yang paling keras, biar Kakak ingat terus pas balik ke kota!"
  - **Raka:** "Janji. Kakak bakal dengerin dari sebelahmu."
- **`selesai`:**
  - **Dito:** "Terompetnya hampir jadi! Tunggu di lapangan nanti ya, Kak!"

---

### 4. Kakek Wiryo (Opsional) — Teman Ngobrol di Pos Ronda
Lokasi NPC: Pos Ronda (timur laut).
Mekanik: Ngobrol 3 tahap (bisa langsung dilanjutkan dalam satu interaksi atau bertahap) lalu ajak Kakek ke lapangan.

- **`belum_diambil` (Obrolan 1–3):**
  - **Kakek Wiryo:** "Oh, kamu toh, Raka. Kakek kira suara langkah siapa malam-malam begini."
  - **Raka:** "Selamat malam, Kek. Kok sendirian di pos ronda? Yang lain di lapangan."
  - **Kakek Wiryo:** "Kakek cuma jaga angin. Lagian lutut kalau jalan jauh suka minta istirahat."
  - **Raka:** "Boleh aku duduk bentar di sini, Kek?"
  - **Kakek Wiryo:** "Silakan. Gimana di kota? Sibuk?"
  - **Raka:** "Lumayan, Kek. Kadang rasanya semua orang buru-buru, sampai nggak sadar tahunnya sudah mau ganti aja."
  - **Kakek Wiryo:** "Hehe. Di sini juga waktu jalan terus, cuma lebih pelan kedengarannya."
  - **Kakek Wiryo:** "Tahun baru itu bukan soal kembang apinya. Soal siapa yang duduk di sebelahmu."
  - **Raka:** "Kalau gitu... Kakek mau nggak ke lapangan bareng? Aku bantu jalan pelan-pelan."
  - **Kakek Wiryo:** "Wah, ada yang nawarin gandeng? Ya mau dong. Masa Kakek kalah semangat sama anak muda."
- **`selesai` (Kakek pindah ke Lapangan):**
  - *Narasi:* "Kakek Wiryo tersenyum lebar dan bersiap berjalan menuju lapangan bersama Raka."
  - *(Kakek Wiryo muncul duduk di bangku sisi timur Lapangan Kampung.)*
  - **Kakek Wiryo (di lapangan):** "Ternyata ramai juga dari sini. Makasih sudah ngajak, Nak."

---

### Dialog Singkat Objek Lingkungan (Slice of Life)
- **Gapura Kampung:** "Lampu hias warna-warni melingkari gapura bambu. Tulisan 'Selamat Datang' sedikit miring, tapi tetap terasa hangat."
- **Papan Pengumuman:** "Jadwal malam tahun baru: 20.00 Bakar jagung — 22.00 Ngobrol & kopi — 23.59 Hitung mundur bersama di lapangan!"
- **Bangku Rumah Raka:** "Bangku kayu tempat Raka dulu sering duduk sambil menunggu hujan reda."
- **Warung (non-item):** "Aroma teh hangat dan mi rebus menempel di dinding kayu warung."
- **Pos Ronda:** "Kentongan bambu tergantung rapi di tiang pos. Di sudut meja ada cangkir kopi yang tinggal separuh."
- **Tumpukan Kayu / Pohon Timur:** "Angin malam berdesir pelan melewati dedaunan."

---

## Babak 3: Jam Dua Belas (±3 menit) — Lapangan Kampung

### Pemicu Acara Puncak
Setelah 3 tugas wajib selesai (`lampion`, `bara`, `terompet`), pemain bicara ke **Ibu** di Lapangan Kampung.
- Jika **Kakek Wiryo belum diajak:**
  - **Ibu:** "Semua sudah siap, Nak! Eh, tapi Kakek Wiryo belum kelihatan di lapangan. Mau kita mulai sekarang, atau kamu ajak Kakek dulu di pos ronda?"
  - *(Pilihan: "Ajak Kakek dulu" / "Mulai sekarang")*
- Jika **Kakek Wiryo sudah hadir** (atau pemain memilih "Mulai sekarang"):
  - Acara puncak dimulai.

### Dialog Ibu & Raka
- *Narasi:* "Lampu lapangan menyala hangat. Warga mulai berkumpul di sekeliling lingkaran tengah."
- **Ibu:** "Tahun ini berat?"
- **Raka:** "Lumayan. Tapi sekarang rasanya ringan."
- **Ibu:** "Syukurlah. Di sini kamu nggak harus selalu kelihatan kuat, Nak."
- **Pak RT:** "Perhatian semuanya! Sebentar lagi jam dua belas! Kita hitung mundur bareng-bareng!"

### Hitung Mundur & Kembang Api
- Hitung mundur berjalan dari **5 → 4 → 3 → 2 → 1**.
- Pada angka terakhir (**1**), muncul petunjuk tombol aksi (`E` / `Spasi` / tombol sentuh): **"TEKAN!"**
- Jika pemain menekan tepat waktu, kembang api pertama meletus lebih besar dengan efek kilat hangat; jika telat melewati 3 detik, kembang api tetap menyala otomatis tanpa hukuman gagal agar suasana tetap hangat.
- Kembang api warna-warni (emas, koral, biru langit, krem hangat) meletus bergantian di langit malam lapangan selama ±15 detik.
- *(Jika tugas Kakek Wiryo selesai, Kakek terlihat berdiri/duduk di barisan warga sebelah kanan bersama Ibu dan Pak RT.)*

---

## Ending

Warga tampil satu per satu dengan ucapan singkat di bawah langit kembang api:
1. **Ibu:** "Selamat tahun baru, Raka. Kapan pun capek, pulang ya."
2. **Pak RT:** "Tahun depan lampionnya Bapak ikat dua kali biar nggak kabur lagi!"
3. **Bu Sari:** "Jangan lupa bawa pulang jagung bakar, yang nggak gosong kok!"
4. **Dito:** "Preeet!! Selamat tahun baru, Kak Raka! Denger kan paling keras?!"
5. **Kakek Wiryo *(hanya jika tugasnya selesai)*:** "Selamat tahun baru, Nak. Terima kasih sudah duduk di sebelah Kakek malam ini."

Layar ditutup dengan judul besar:
# **Happy New Year All**
Subteks: *Sebelum Jam Dua Belas*
Tombol: **Main Lagi** (mereset seluruh status game kembali ke layar judul / awal tanpa save game).
