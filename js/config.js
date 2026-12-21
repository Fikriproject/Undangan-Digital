/**
 * Konfigurasi Utama Undangan Nikah Digital
 * The Wedding of Widad Salsabila & Nana Supriatna
 *
 * Ubah seluruh informasi pengantin, tanggal, lokasi, rekening, galeri,
 * dan musik langsung melalui file ini tanpa menyentuh HTML atau CSS.
 */
window.WEDDING_CONFIG = {
  meta: {
    siteTitle: 'The Wedding of Salsabila & Nana',
    eyebrow: 'The Wedding of',
    tagline: 'Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri hari bahagia kami.',
    hashtag: '#SalsabilaNana2027',
    credit: 'Dengan penuh cinta · Salsabila & Nana 2027',
    defaultGuestName: 'Tamu Undangan',
    envelopeCta: 'Ketuk amplop untuk membuka undangan',
    envelopeSubCta: 'Buka Undangan'
  },

  eventDateISO: '2027-01-02T09:00:00+07:00',
  eventEndISO: '2027-01-02T17:00:00+07:00',
  displayDate: 'Sabtu, 02 Januari 2027',
  displayDateShort: '02 · 01 · 2027',
  locationSummary: 'Rajagaluh, Majalengka',

  couple: {
    monogram: 'S & N',
    monogramCompact: 'S|N',
    displayNames: 'Salsabila & Nana',
    bride: {
      shortName: 'Salsabila',
      fullName: 'Widad Salsabila',
      order: 'Putri kedua dari',
      father: 'Bpk. Ibnu Rudianto',
      mother: 'Ibu Srilasyantiningsih',
      instagram: '',
      instagramUrl: 'https://instagram.com/',
      photo: 'assets/images/salsa-bride.jpg',
      bio: ''
    },
    groom: {
      shortName: 'Nana',
      fullName: 'Nana Supriatna',
      order: 'Putra kedua dari',
      father: 'Bpk. Abdul Manan',
      mother: 'Ibu Dedeh Julaeha',
      instagram: '',
      instagramUrl: 'https://instagram.com/',
      photo: 'assets/images/nana-groom.jpg',
      bio: ''
    }
  },

  images: {
    coverHero: 'assets/images/salsa-nana-hero.jpg',
    closingHero: 'assets/images/salsa-nana-hug.jpg'
  },

  quote: {
    text: '“Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.”',
    source: 'QS. Ar-Rum : 21'
  },

  story: [
    {
      year: 'Pertama',
      title: 'Pertemuan Pertama',
      description: 'Atas izin Allah SWT, dua hati yang sebelumnya saling tidak mengenal dipertemukan dalam sebuah sapaan sederhana yang penuh makna.'
    },
    {
      year: 'Komitmen',
      title: 'Mengikat Janji',
      description: 'Seiring waktu berjalan, saling memahami dan menguatkan membawa kami pada satu keyakinan untuk melangkah menuju ikatan suci pernikahan.'
    },
    {
      year: '02 · 01 · 2027',
      title: 'Hari Bahagia',
      description: 'Dengan restu kedua orang tua dan keluarga tercinta, kami mengawali lembaran baru sebagai keluarga yang sakinah, mawaddah, warahmah.'
    }
  ],

  events: [
    {
      id: 'akad',
      badge: 'Sakral',
      title: 'Akad Nikah',
      subtitle: 'Ijab Kabul & Doa Restu',
      date: 'Sabtu, 02 Januari 2027',
      time: 'Pukul 09.00 WIB s/d selesai',
      venue: 'Kediaman Mempelai Wanita',
      address: 'Desa Payung Blok Badak Dua RT. 01 RW. 08, Kec. Rajagaluh, Kab. Majalengka',
      mapsUrl: 'https://maps.google.com/?q=Desa+Payung+Rajagaluh+Majalengka'
    },
    {
      id: 'resepsi',
      badge: 'Walimatul Ursy',
      title: 'Resepsi Nikah',
      subtitle: 'Silaturahmi & Ramah Tamah',
      date: 'Sabtu, 02 Januari 2027',
      time: 'Pukul 10.00 WIB s/d selesai',
      venue: 'Kediaman Mempelai Wanita',
      address: 'Desa Payung Blok Badak Dua RT. 01 RW. 08, Kec. Rajagaluh, Kab. Majalengka',
      mapsUrl: 'https://maps.google.com/?q=Desa+Payung+Rajagaluh+Majalengka'
    }
  ],

  dressCode: {
    title: 'Nuansa Busana',
    note: 'Kehadiran dan doa restu Bapak/Ibu/Saudara/i merupakan kehormatan terbesar bagi kami. Berikut inspirasi nuansa warna hangat dan lembut untuk hari bahagia kami.',
    swatches: [
      { name: 'Putih Gading', hex: '#F7F4EE' },
      { name: 'Champagne', hex: '#DAC7A7' },
      { name: 'Abu Lembut', hex: '#7D848D' },
      { name: 'Biru Gelap', hex: '#2B3A55' }
    ]
  },

  streaming: {
    enabled: false,
    title: 'Live Streaming',
    subtitle: 'Siaran Langsung',
    description: 'Bagi keluarga dan sahabat yang berhalangan hadir secara langsung, Anda tetap dapat mengikuti momen sakral kami secara virtual.',
    platform: 'YouTube Live',
    dateTime: 'Sabtu, 02 Januari 2027 · 09.00 WIB',
    url: 'https://youtube.com/'
  },

  gallery: [
    {
      src: 'assets/images/salsa-nana-hero.jpg',
      caption: 'Salsabila & Nana — Menuju Hari Bahagia',
      span: 'featured',
      position: 'center 22%'
    },
    {
      src: 'assets/images/salsa-nana-pose.jpg',
      caption: 'Langkah Bersama — Salsabila & Nana',
      span: 'normal',
      position: 'center 20%'
    },
    {
      src: 'assets/images/salsa-nana-heart.jpg',
      caption: 'Senyum Bahagia — Salsabila & Nana',
      span: 'normal',
      position: 'center 20%'
    },
    {
      src: 'assets/images/salsa-nana-hug.jpg',
      caption: 'Saling Menguatkan — Menuju Akad Nikah',
      span: 'featured',
      position: 'center 18%'
    }
  ],

  gift: {
    title: 'Tanda Kasih',
    description: 'Doa restu Anda merupakan karunia yang sangat berarti bagi kami. Namun jika memberi adalah ungkapan tanda kasih, Anda dapat mengirimkannya melalui informasi di bawah ini.',
    accounts: [
      {
        bank: 'BCA',
        number: '0000 0000 0000',
        holder: 'Widad Salsabila',
        accent: 'Bank Central Asia'
      },
      {
        bank: 'Mandiri',
        number: '0000 0000 0000 0',
        holder: 'Nana Supriatna',
        accent: 'Bank Mandiri'
      }
    ],
    shipping: {
      title: 'Kirim Kado Fisik',
      recipient: 'Widad Salsabila & Nana Supriatna',
      phone: '',
      address: 'Kediaman Mempelai Wanita — Desa Payung Blok Badak Dua RT. 01 RW. 08, Kec. Rajagaluh, Kab. Majalengka'
    }
  },

  music: {
    customAudioPath: '', // Isi 'assets/music.mp3' jika Anda sudah menaruh file lagu MP3 di folder assets/
    fallbackSynth: true,
    title: 'Serenade in Ivory (Ambient Piano)'
  },

  /**
   * Integrasi Google Sheets via Google Apps Script Web App.
   * Ikuti panduan di README.md lalu tempel URL deployment (.../exec) di bawah ini.
   * Jika dikosongkan, data tetap berjalan lokal memakai localStorage.
   */
  sheets: {
    scriptUrl: 'https://script.google.com/macros/s/AKfycbzfuB0riXvkwcTP2ApA39N-8l-Ki8Y15cZHvX4P7CV6RtomS4j8W_zgtGjskBWGmzQ/exec',
    timeoutMs: 12000
  },

  initialWishes: [
    {
      id: 'w-1',
      name: 'Keluarga Besar Rajagaluh',
      attendance: 'Hadir',
      guests: 2,
      message: 'Selamat menempuh hidup baru untuk Salsabila dan Nana. Semoga menjadi keluarga yang sakinah, mawaddah, warahmah, serta selalu diberkahi Allah SWT.',
      timestamp: '2026-12-10T10:00:00+07:00'
    },
    {
      id: 'w-2',
      name: 'Sahabat Salsabila',
      attendance: 'Hadir',
      guests: 2,
      message: 'Barakallahu lakuma wa baraka ‘alaikuma wa jama’a bainakuma fi khair. Lancar sampai hari H ya Salsa & Nana!',
      timestamp: '2026-12-12T14:30:00+07:00'
    },
    {
      id: 'w-3',
      name: 'Rekan Kerja Nana',
      attendance: 'Masih Ragu',
      guests: 1,
      message: 'Turut berbahagia atas pernikahan Nana & Salsabila. Semoga rumah tangga kalian selalu rukun, hangat, dan penuh rezeki.',
      timestamp: '2026-12-15T19:20:00+07:00'
    },
    {
      id: 'w-4',
      name: 'Saudara di Luar Kota',
      attendance: 'Berhalangan',
      guests: 0,
      message: 'Mohon maaf belum bisa hadir langsung ke Majalengka. Doa terbaik selalu kami panjatkan untuk kebahagiaan Salsabila & Nana.',
      timestamp: '2026-12-18T09:15:00+07:00'
    }
  ],

  calendar: {
    title: 'The Wedding of Salsabila & Nana',
    description: 'Akad Nikah & Resepsi Pernikahan Widad Salsabila (Putri kedua Bpk. Ibnu Rudianto & Ibu Srilasyantiningsih) dan Nana Supriatna (Putra kedua Bpk. Abdul Manan & Ibu Dedeh Julaeha).',
    location: 'Kediaman Mempelai Wanita, Desa Payung Blok Badak Dua RT. 01 RW. 08, Kec. Rajagaluh, Kab. Majalengka'
  }
};
