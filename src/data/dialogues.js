// Seluruh data teks NPC, warna aksen pembicara, dan dialog lingkungan kampung.

export const SPEAKER_COLORS = {
  Raka: '#7dc0eb',
  Violet: '#c79bf2',
  Ibu: '#f5b971',
  'Pak RT': '#8ad1a8',
  'Bu Sari': '#ff9b71',
  Dito: '#ffd966',
  'Kakek Wiryo': '#b9d3f5',
};

export const NPCS = [
  {
    id: 'ibu',
    name: 'Ibu',
    preset: 'ibu',
    position: { x: -1.6, z: 13.4 },
    scale: 1.0,
    radius: 2.6,
    dialogue: [
      {
        speaker: 'Ibu',
        text: 'Akhirnya pulang juga. Taruh tasmu, lalu bantu warga, ya. Acaranya jam dua belas.',
      },
      {
        speaker: 'Raka',
        text: 'Iya, Bu. Kampung ternyata masih sama, ya.',
      },
      {
        speaker: 'Ibu',
        text: 'Sama kok. Cuma lampu teras sebelah kanan yang suka kedip. Rumah kita di kiri bawah sana, tinggal ikut jalan batu.',
      },
      {
        speaker: 'Ibu',
        text: 'Nanti coba keliling sapa Pak RT di lapangan, Bu Sari di samping warung, sama Dito di depan rumah.',
      },
    ],
  },
  {
    id: 'pak_rt',
    name: 'Pak RT',
    preset: 'pak_rt',
    position: { x: -1.8, z: -6.2 },
    scale: 1.0,
    radius: 2.6,
    dialogue: [
      {
        speaker: 'Pak RT',
        text: 'Eh, Raka! Kapan nyampe? Pas banget kamu pulang.',
      },
      {
        speaker: 'Raka',
        text: 'Baru aja, Pak. Ada yang bisa dibantu buat nanti malam?',
      },
      {
        speaker: 'Pak RT',
        text: 'Tadi angin sore kencang, tiga lampion kertas kita kabur entah ke mana.',
      },
      {
        speaker: 'Pak RT',
        text: 'Tanpa lampion, lapangan kita gelap seperti rapat yang tidak ada kopinya.',
      },
    ],
  },
  {
    id: 'bu_sari',
    name: 'Bu Sari',
    preset: 'bu_sari',
    position: { x: -6.0, z: -9.8 },
    scale: 1.0,
    radius: 2.6,
    dialogue: [
      {
        speaker: 'Bu Sari',
        text: 'Lho, Raka! Makin tinggi aja sekarang, tapi mukanya masih sama kayak waktu suka jajan es lilin.',
      },
      {
        speaker: 'Raka',
        text: 'Halo, Bu Sari. Aromanya sudah kecium dari rumah nih, bakar apa?',
      },
      {
        speaker: 'Bu Sari',
        text: 'Jagung sama sosis buat warga. Sebentar lagi arangnya kita siapin bareng ya.',
      },
      {
        speaker: 'Bu Sari',
        text: 'Dulu kamu kecil, yang gosong pun kamu habiskan.',
      },
    ],
  },
  {
    id: 'dito',
    name: 'Dito',
    preset: 'dito',
    position: { x: -8.4, z: 8.8 },
    scale: 0.82,
    radius: 2.5,
    dialogue: [
      {
        speaker: 'Dito',
        text: 'Kak Raka! Akhirnya pulang!',
      },
      {
        speaker: 'Raka',
        text: 'Hai, Dito. Wah, sibuk banget nih kayaknya?',
      },
      {
        speaker: 'Dito',
        text: 'Iya! Aku mau bikin terompet tahun baru paling besar se-kampung.',
      },
      {
        speaker: 'Dito',
        text: 'Kakak nanti pergi lagi, ya?',
      },
      {
        speaker: 'Raka',
        text: 'Iya. Tapi malam ini Kakak di sini.',
      },
    ],
  },
  {
    id: 'kakek_wiryo',
    name: 'Kakek Wiryo',
    preset: 'kakek_wiryo',
    position: { x: 15.2, z: -8.2 },
    scale: 0.96,
    radius: 2.7,
    dialogue: [
      {
        speaker: 'Kakek Wiryo',
        text: 'Oh, kamu toh, Raka. Kakek kira suara langkah siapa malam-malam begini.',
      },
      {
        speaker: 'Raka',
        text: 'Selamat malam, Kek. Kok sendirian di pos ronda? Yang lain di lapangan.',
      },
      {
        speaker: 'Kakek Wiryo',
        text: 'Kakek cuma jaga angin. Lagian lutut kalau jalan jauh suka minta istirahat.',
      },
      {
        speaker: 'Kakek Wiryo',
        text: 'Tahun baru itu bukan soal kembang apinya. Soal siapa yang duduk di sebelahmu.',
      },
    ],
  },
];

export const ENVIRONMENT_OBJECTS = [
  {
    id: 'gapura',
    label: 'Gapura Kampung',
    actionText: 'Lihat Gapura',
    position: { x: 0, z: 14.8 },
    indicatorY: 2.6,
    radius: 2.6,
    dialogue: [
      {
        speaker: null,
        text: "Lampu hias warna-warni melingkari gapura bambu. Tulisan 'Selamat Datang' sedikit miring, tapi tetap terasa hangat.",
      },
    ],
  },
  {
    id: 'papan_pengumuman',
    label: 'Papan Pengumuman',
    actionText: 'Baca Papan',
    position: { x: 4.2, z: 5.2 },
    indicatorY: 2.45,
    radius: 2.5,
    dialogue: [
      {
        speaker: null,
        text: 'Jadwal malam tahun baru: 20.00 Bakar jagung — 22.00 Ngobrol & kopi — 23.59 Hitung mundur bersama di lapangan!',
      },
    ],
  },
  {
    id: 'bangku_rumah',
    label: 'Bangku Teras',
    actionText: 'Lihat Bangku',
    position: { x: -15.4, z: 6.7 },
    indicatorY: 1.5,
    radius: 2.4,
    dialogue: [
      {
        speaker: null,
        text: 'Bangku kayu tempat Raka dulu sering duduk sambil menunggu hujan reda.',
      },
    ],
  },
  {
    id: 'warung',
    label: 'Warung Kampung',
    actionText: 'Lihat Warung',
    position: { x: -14.2, z: -8.2 },
    indicatorY: 2.2,
    radius: 2.6,
    dialogue: [
      {
        speaker: null,
        text: 'Aroma teh hangat dan mi rebus menempel di dinding kayu warung.',
      },
    ],
  },
  {
    id: 'pos_ronda',
    label: 'Pos Ronda',
    actionText: 'Lihat Pos Ronda',
    position: { x: 13.4, z: -9.2 },
    indicatorY: 2.2,
    radius: 2.4,
    dialogue: [
      {
        speaker: null,
        text: 'Kentongan bambu tergantung rapi di tiang pos. Di sudut meja ada cangkir kopi yang tinggal separuh.',
      },
    ],
  },
  {
    id: 'pohon_timur',
    label: 'Pohon Timur',
    actionText: 'Periksa Pohon',
    position: { x: 11.5, z: 11.5 },
    indicatorY: 2.4,
    radius: 2.4,
    dialogue: [
      {
        speaker: null,
        text: 'Angin malam berdesir pelan melewati dedaunan.',
      },
    ],
  },
];
