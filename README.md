# Undangan Nikah Digital — The Wedding of Salsabila & Nana

Website undangan pernikahan digital bergaya **minimalis mewah & syahdu** untuk pernikahan **Widad Salsabila & Nana Supriatna** (`Sabtu, 02 Januari 2027` · Rajagaluh, Majalengka), lengkap dengan amplop 3D bersegel lilin (*wax seal*), animasi halus, musik latar ambient piano romantis, dan tampilan *split-screen* di desktop serta *mobile-first* di smartphone.

## Struktur File

```text
Undangan Nikah/
├── index.html            # Halaman utama undangan (Salsabila & Nana)
├── css/
│   ├── style.css         # Desain editorial mewah (ivory, champagne gold, deep slate scrim)
│   └── animations.css    # Animasi pembuka amplop 3D, scroll reveal, vinyl & Ken Burns
├── js/
│   ├── config.js         # Pusat pengaturan semua data undangan (mudah diedit!)
│   ├── music.js          # Mesin audio ganda (MP3 kustom + fallback Ambient Piano Synth)
│   └── app.js            # Interaksi amplop, countdown, RSVP, lightbox, copy rekening
├── assets/
│   ├── Salsa Dan Nana/   # Folder foto asli dari Anda (tidak diubah)
│   ├── images/           # Versi web foto & crop potret Salsabila & Nana
│   └── music.mp3         # (Opsional) Letakkan file lagu pilihan Anda di sini
└── README.md             # Panduan penggunaan
```

## 1. Cara Membuka Undangan
Cukup **klik dua kali** file `index.html` untuk membukanya langsung di browser, atau akses melalui server LAN jika sedang berjalan di komputer Anda.

> **Tips:** Ketuk amplop bersegel lilin `S & N` (**"Ketuk amplop untuk membuka undangan"**) untuk memicu animasi membuka amplop sekaligus memutar musik latar romantis.

## 2. Mengirim Link dengan Nama Tamu Personal
Tambahkan parameter `?to=` pada akhir URL saat membagikan tautan undangan kepada tamu:

- `index.html?to=Bapak+%26+Ibu+Andi`
- `https://domain-anda.com/?to=Keluarga+Besar+Rajagaluh`

Nama tamu akan otomatis tampil di bawah sapaan **"Kepada Yth."** pada sampul amplop serta mengisi otomatis kolom nama pada formulir RSVP.

## 3. Data yang Perlu Dilengkapi Sebelum Disebar
Buka [`js/config.js`](js/config.js) dan lengkapi bila diperlukan:
- **Nomor rekening & bank** pada bagian `gift.accounts` (saat ini memakai placeholder `0000 0000 0000`).
- **Nomor HP penerima kado** pada `gift.shipping.phone` (jika ingin ditampilkan).
- **Tautan Google Maps akurat** (titik rumah) pada `events[].mapsUrl`.
- **Akun Instagram** pada `couple.bride.instagram` / `couple.groom.instagram` (tombol otomatis muncul saat diisi).
- **Riwayat cerita (`story`)** jika ingin menyesuaikan tahun atau kisah pertemuan.
- **Lagu MP3 kustom (opsional):** simpan file lagu pilihan Anda sebagai `assets/music.mp3`.
