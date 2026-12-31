// Data naskah layar judul, konfirmasi Kakek, Babak 3 (acara puncak), dan ending.

export const TITLE_DATA = {
  title: 'Sebelum Jam Dua Belas',
  subtitle: 'Malam 31 Desember • Pulang ke Kampung',
  tagline: 'Bantu warga menyiapkan malam tahun baru sebelum jarum jam menyentuh angka dua belas.',
  startLabel: 'Mulai',
};

export const CHARACTER_SELECT_DATA = {
  title: 'Pilih Karakter',
  subtitle: 'Tentukan siapa yang pulang ke kampung malam ini.',
  backLabel: 'Kembali',
  options: [
    {
      id: 'raka',
      name: 'Raka',
      role: 'Mahasiswa Rantau',
      accent: '#7dc0eb',
    },
    {
      id: 'violet',
      name: 'Violet',
      role: 'Mahasiswi Rantau',
      accent: '#c79bf2',
    },
  ],
};

export const KAKEK_CONFIRM_DATA = {
  speaker: 'Ibu',
  message:
    'Semua sudah siap, Nak! Eh, tapi Kakek Wiryo belum kelihatan di lapangan. Mau kita mulai sekarang, atau kamu ajak Kakek dulu di pos ronda?',
  laterLabel: 'Ajak Kakek dulu',
  nowLabel: 'Mulai sekarang',
};

export const CLIMAX_DIALOGUE = [
  {
    speaker: null,
    text: 'Lampu lapangan menyala hangat. Warga mulai berkumpul di sekeliling lingkaran tengah.',
  },
  {
    speaker: 'Ibu',
    text: 'Tahun ini berat?',
  },
  {
    speaker: 'Raka',
    text: 'Lumayan. Tapi sekarang rasanya ringan.',
  },
  {
    speaker: 'Ibu',
    text: 'Syukurlah. Di sini kamu nggak harus selalu kelihatan kuat, Nak.',
  },
  {
    speaker: 'Pak RT',
    text: 'Perhatian semuanya! Sebentar lagi jam dua belas! Kita hitung mundur bareng-bareng!',
  },
];

export const ENDING_LINES = [
  {
    speaker: 'Ibu',
    text: 'Selamat tahun baru, Raka. Kapan pun capek, pulang ya.',
  },
  {
    speaker: 'Pak RT',
    text: 'Tahun depan lampionnya Bapak ikat dua kali biar nggak kabur lagi!',
  },
  {
    speaker: 'Bu Sari',
    text: 'Jangan lupa bawa pulang jagung bakar, yang nggak gosong kok!',
  },
  {
    speaker: 'Dito',
    text: 'Preeet!! Selamat tahun baru, Kak Raka! Denger kan paling keras?!',
  },
];

export const ENDING_KAKEK_LINE = {
  speaker: 'Kakek Wiryo',
  text: 'Selamat tahun baru, Nak. Terima kasih sudah duduk di sebelah Kakek malam ini.',
};

export const ENDING_SCREEN_DATA = {
  title: 'Happy New Year All',
  subtitle: 'Sebelum Jam Dua Belas',
  kakekPresentNote: 'Kakek Wiryo ikut duduk bersama warga menyambut tahun baru.',
  kakekAbsentNote: 'Malam tahun baru berlalu hangat di tengah lapangan kampung.',
  replayLabel: 'Main Lagi',
};
