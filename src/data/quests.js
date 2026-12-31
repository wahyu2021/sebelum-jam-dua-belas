// Seluruh definisi tugas, item collectible, dan dialog per state tugas (Bahasa Indonesia).

export const QUEST_DEFS = [
  {
    id: 'taruh_tas',
    title: 'Taruh Tas di Rumah',
    optional: false,
    isOpening: true,
    target: 1,
    unit: 'Tas',
    hint: 'Letakkan tas di bangku teras rumah Raka (barat daya).',
  },
  {
    id: 'lampion',
    title: 'Tiga Lampion Pak RT',
    optional: false,
    isOpening: false,
    target: 3,
    unit: 'Lampion',
    hint: 'Cari 3 lampion yang tertiup angin lalu berikan ke Pak RT di lapangan.',
  },
  {
    id: 'bara',
    title: 'Arang & Bara Bu Sari',
    optional: false,
    isOpening: false,
    target: 2,
    unit: 'Tahap',
    hint: 'Ambil arang di meja depan warung, lalu bantu Bu Sari mengipasi bara.',
  },
  {
    id: 'terompet',
    title: 'Terompet Tahun Baru Dito',
    optional: false,
    isOpening: false,
    target: 2,
    unit: 'Bahan',
    hint: 'Cari karton di teras rumah dan lem di rak samping warung untuk Dito.',
  },
  {
    id: 'kakek',
    title: 'Temani Kakek Wiryo',
    optional: true,
    isOpening: false,
    target: 1,
    unit: 'Ajakan',
    hint: 'Ngobrol dengan Kakek Wiryo di pos ronda (timur laut) dan ajak ke lapangan.',
  },
];

export const QUEST_ITEMS = [
  {
    id: 'lampion_1',
    questId: 'lampion',
    preset: 'lampion',
    label: 'Ambil Lampion',
    position: { x: 10.6, z: 10.6 },
    pickupDialogue: [
      {
        speaker: null,
        text: 'Lampion kuning tersangkut di ranting rendah dekat pohon timur gapura. Masih utuh!',
      },
    ],
  },
  {
    id: 'lampion_2',
    questId: 'lampion',
    preset: 'lampion',
    label: 'Ambil Lampion',
    position: { x: -15.0, z: -14.8 },
    pickupDialogue: [
      {
        speaker: null,
        text: 'Lampion merah nyelip di belakang warung. Untung nggak robek.',
      },
    ],
  },
  {
    id: 'lampion_3',
    questId: 'lampion',
    preset: 'lampion',
    label: 'Ambil Lampion',
    position: { x: 3.2, z: -14.2 },
    pickupDialogue: [
      {
        speaker: null,
        text: 'Lampion oranye tergeletak dekat tepi utara lapangan. Lengkap sudah!',
      },
    ],
  },
  {
    id: 'arang',
    questId: 'bara',
    preset: 'arang',
    label: 'Ambil Arang',
    position: { x: -14.8, z: -7.6 },
    pickupDialogue: [
      {
        speaker: null,
        text: 'Raka mengangkat karung arang kecil yang dibungkus koran bekas. Tangannya sedikit kotor oleh debu hitam.',
      },
      {
        speaker: 'Raka',
        text: 'Lumayan berat juga ternyata. Langsung bawa ke Bu Sari.',
      },
    ],
  },
  {
    id: 'karton',
    questId: 'terompet',
    preset: 'karton',
    label: 'Ambil Karton',
    position: { x: -11.6, z: 6.7 },
    pickupDialogue: [
      {
        speaker: null,
        text: 'Raka menemukan gulungan karton tebal di teras rumah. Cukup kaku untuk dibentuk terompet.',
      },
    ],
  },
  {
    id: 'lem',
    questId: 'terompet',
    preset: 'lem',
    label: 'Ambil Lem',
    position: { x: -10.1, z: -10.4 },
    pickupDialogue: [
      {
        speaker: null,
        text: 'Sebotol lem kertas putih tergeletak rapi di rak kayu samping warung. Masih penuh.',
      },
    ],
  },
];

export const QUEST_DIALOGUES = {
  ibu: {
    pembuka: [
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
        text: 'Nanti kalau tas sudah ditaruh, coba keliling sapa Pak RT di lapangan, Bu Sari di samping warung, sama Dito di depan rumah. Katanya mereka butuh bantuan.',
      },
    ],
    pengingat_tas: [
      {
        speaker: 'Ibu',
        text: 'Tasnya ditaruh dulu di teras rumah, Nak. Biar pundakmu nggak pegal.',
      },
    ],
    di_lapangan: [
      {
        speaker: 'Ibu',
        text: 'Nah, begitu kelihatan lebih santai. Kalau semua bantuan sudah beres, samperin Ibu lagi di sini ya.',
      },
    ],
    siap_dengan_kakek: [
      {
        speaker: 'Ibu',
        text: 'Wah, tiga persiapan sudah beres semua, dan Kakek Wiryo juga sudah duduk nyaman di sana!',
      },
      {
        speaker: 'Ibu',
        text: 'Sebentar lagi jam dua belas. Siap-siap acara puncak di tahap berikutnya ya, Nak.',
      },
    ],
    siap_tanpa_kakek: [
      {
        speaker: 'Ibu',
        text: 'Semua sudah siap, Nak! Eh, tapi Kakek Wiryo belum kelihatan di lapangan. Kalau sempat, coba mampir ke pos ronda di timur laut buat ajak beliau.',
      },
    ],
  },
  bangku_taruh_tas: [
    {
      speaker: null,
      text: 'Raka meletakkan ransel besarnya di bangku teras. Suara resleting berderit pelan, lalu suasana terasa sedikit lebih ringan.',
    },
    {
      speaker: 'Raka',
      text: 'Oke, tas sudah aman. Saatnya keliling bantu warga sebelum makin malam.',
    },
  ],
  pak_rt: {
    sebelum_taruh_tas: [
      {
        speaker: 'Pak RT',
        text: 'Eh, Raka! Taruh dulu ranselmu di bangku teras rumahmu sana, Nak. Nanti balik lagi ke sini, Bapak butuh bantuan.',
      },
    ],
    belum_diambil: [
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
        text: 'Banyak, tapi yang paling darurat ini. Tadi angin sore lumayan kencang, tiga lampion kertas kita kabur entah ke mana.',
      },
      {
        speaker: 'Pak RT',
        text: 'Tanpa lampion, lapangan kita gelap seperti rapat yang tidak ada kopinya.',
      },
      {
        speaker: 'Raka',
        text: 'Haha, iya juga sih. Kelihatan ke mana aja tadi?',
      },
      {
        speaker: 'Pak RT',
        text: 'Kayaknya satu dekat pohon timur gapura, satu di belakang warung, satu lagi di tepi utara lapangan. Tolong ambilin ya, Nak.',
      },
    ],
    sedang_berjalan: (count) => [
      {
        speaker: 'Pak RT',
        text: `Gimana, sudah ketemu berapa? Baru ${count}/3 nih. Cari pelan-pelan aja, cahayanya masih nyala redup kok.`,
      },
    ],
    siap_lapor: [
      {
        speaker: 'Raka',
        text: 'Pak, ini tiga lampionnya ketemu semua.',
      },
      {
        speaker: 'Pak RT',
        text: 'Wah, mantap! Sini Bapak gantungin langsung.',
      },
      {
        speaker: null,
        text: 'Tiga lampion menyala hangat di tali atas lapangan.',
      },
      {
        speaker: 'Pak RT',
        text: 'Nah, begini baru kelihatan mau tahun baruan. Terima kasih ya, Raka. Nggak percuma kamu kuliah jauh-jauh, matamu masih jeli!',
      },
    ],
    selesai: [
      {
        speaker: 'Pak RT',
        text: 'Lapangan sudah terang. Tinggal nunggu bara Bu Sari sama terompetnya Dito nih.',
      },
    ],
  },
  bu_sari: {
    sebelum_taruh_tas: [
      {
        speaker: 'Bu Sari',
        text: 'Wah, Raka sudah pulang! Taruh tas beratmu dulu di teras rumah ya, habis itu baru bantu Ibu.',
      },
    ],
    belum_diambil: [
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
        text: 'Jagung sama sosis buat warga. Tapi arang cadangan Ibu belum diambil dari meja warung depan. Tolong ambilin ya, Nak?',
      },
      {
        speaker: 'Bu Sari',
        text: 'Kalau arangnya sudah sampai sini, sekalian bantu Ibu kipasin baranya biar cepat nyala merah.',
      },
    ],
    sedang_berjalan: [
      {
        speaker: 'Bu Sari',
        text: 'Arangnya masih di meja depan warung tuh, Nak. Dekat rak kayu sebelah kiri.',
      },
    ],
    siap_kipas: [
      {
        speaker: 'Raka',
        text: 'Ini arangnya, Bu.',
      },
      {
        speaker: 'Bu Sari',
        text: 'Sip, langsung masukin ke tungku. Nah, sekarang bagianmu nih—kipas terus sampai baranya merah merata!',
      },
    ],
    setelah_kipas: [
      {
        speaker: null,
        text: 'Percikan api kecil naik ke udara malam. Aroma asap hangat langsung mengisi halaman warung.',
      },
      {
        speaker: 'Bu Sari',
        text: 'Pas! Pinter juga masih ingat caranya.',
      },
      {
        speaker: 'Bu Sari',
        text: 'Dulu kamu kecil, yang gosong pun kamu habiskan.',
      },
      {
        speaker: 'Raka',
        text: 'Hahaha, soalnya waktu itu takut nggak kebagian lagi, Bu.',
      },
      {
        speaker: 'Bu Sari',
        text: 'Malam ini nggak bakal kehabisan. Nanti mampir lagi pas jagungnya matang, ya.',
      },
    ],
    selesai: [
      {
        speaker: 'Bu Sari',
        text: 'Baranya sudah mantap. Tinggal tunggu jam dua belas sambil bakar jagung.',
      },
    ],
  },
  dito: {
    sebelum_taruh_tas: [
      {
        speaker: 'Dito',
        text: 'Kak Raka! Taruh dulu tas besarnya di bangku teras rumah, ya! Habis itu bantuin aku bikin terompet!',
      },
    ],
    belum_diambil: [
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
        text: 'Iya! Aku mau bikin terompet tahun baru paling besar se-kampung, tapi bahannya belum lengkap.',
      },
      {
        speaker: 'Dito',
        text: 'Aku butuh karton bekas sama lem. Katanya di teras rumah Kakak ada karton, terus lemnya ada di rak samping warung. Boleh tolong ambilin, Kak?',
      },
      {
        speaker: 'Raka',
        text: 'Boleh banget. Tunggu sebentar ya.',
      },
    ],
    sedang_berjalan: (count) => [
      {
        speaker: 'Dito',
        text: `Kartonnya ada di teras rumah Kakak, lemnya di rak samping warung. Sekarang baru ada ${count}/2.`,
      },
    ],
    siap_lapor: [
      {
        speaker: 'Raka',
        text: 'Nih, karton sama lemnya sudah lengkap.',
      },
      {
        speaker: 'Dito',
        text: 'Yeay! Makasih, Kak Raka!',
      },
      {
        speaker: null,
        text: 'Dito duduk diam sebentar sambil memegang karton.',
      },
      {
        speaker: 'Dito',
        text: 'Kakak nanti pergi lagi, ya?',
      },
      {
        speaker: 'Raka',
        text: 'Iya. Tapi malam ini Kakak di sini.',
      },
      {
        speaker: 'Dito',
        text: 'Oke deh... berarti nanti tiup terompetnya harus yang paling keras, biar Kakak ingat terus pas balik ke kota!',
      },
      {
        speaker: 'Raka',
        text: 'Janji. Kakak bakal dengerin dari sebelahmu.',
      },
    ],
    selesai: [
      {
        speaker: 'Dito',
        text: 'Terompetnya hampir jadi! Tunggu di lapangan nanti ya, Kak!',
      },
    ],
  },
  kakek_wiryo: {
    sebelum_taruh_tas: [
      {
        speaker: 'Kakek Wiryo',
        text: 'Hehe, baru sampai ya, Nak? Taruh dulu tasmu di teras rumah sana biar ringan, nanti mampir lagi ngobrol sama Kakek.',
      },
    ],
    belum_diambil: [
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
        speaker: 'Raka',
        text: 'Boleh aku duduk bentar di sini, Kek?',
      },
      {
        speaker: 'Kakek Wiryo',
        text: 'Silakan. Gimana di kota? Sibuk?',
      },
      {
        speaker: 'Raka',
        text: 'Lumayan, Kek. Kadang rasanya semua orang buru-buru, sampai nggak sadar tahunnya sudah mau ganti aja.',
      },
      {
        speaker: 'Kakek Wiryo',
        text: 'Hehe. Di sini juga waktu jalan terus, cuma lebih pelan kedengarannya.',
      },
      {
        speaker: 'Kakek Wiryo',
        text: 'Tahun baru itu bukan soal kembang apinya. Soal siapa yang duduk di sebelahmu.',
      },
      {
        speaker: 'Raka',
        text: 'Kalau gitu... Kakek mau nggak ke lapangan bareng? Aku bantu jalan pelan-pelan.',
      },
      {
        speaker: 'Kakek Wiryo',
        text: 'Wah, ada yang nawarin gandeng? Ya mau dong. Masa Kakek kalah semangat sama anak muda.',
      },
      {
        speaker: null,
        text: 'Kakek Wiryo tersenyum lebar dan pindah duduk di dekat sisi timur lapangan bersama warga.',
      },
    ],
    selesai: [
      {
        speaker: 'Kakek Wiryo',
        text: 'Ternyata ramai juga dari sini. Makasih sudah ngajak, Nak.',
      },
    ],
  },
};
