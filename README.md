# Undangan Nikah Digital — The Wedding of Salsabila & Nana

Website undangan pernikahan digital bergaya **minimalis mewah & syahdu** untuk pernikahan **Widad Salsabila & Nana Supriatna** (`Sabtu, 02 Januari 2027` · Rajagaluh, Majalengka), lengkap dengan amplop 3D bersegel lilin (*wax seal*), animasi halus, musik latar ambient piano romantis, integrasi **Google Sheets** untuk **RSVP & Konfirmasi Transfer**, serta tampilan *split-screen* di desktop dan *mobile-first* di smartphone.

## Struktur File

```text
Undangan Nikah/
├── index.html                   # Halaman utama undangan (Salsabila & Nana)
├── css/
│   ├── style.css                # Desain editorial mewah (ivory, champagne gold, deep slate scrim)
│   └── animations.css           # Animasi pembuka amplop 3D, scroll reveal, vinyl & Ken Burns
├── js/
│   ├── config.js                # Pusat pengaturan semua data undangan & URL Google Sheets
│   ├── music.js                 # Mesin audio ganda (MP3 kustom + fallback Ambient Piano Synth)
│   └── app.js                   # Interaksi amplop, countdown, RSVP, transfer, lightbox, copy
├── google-apps-script/
│   └── Code.gs                  # Kode backend Google Apps Script untuk 2 tab Google Sheets
├── assets/
│   ├── Salsa Dan Nana/          # Folder foto asli (tidak diubah)
│   ├── images/                  # Versi web foto & crop potret Salsabila & Nana
│   └── music.mp3                # (Opsional) Letakkan file lagu pilihan Anda di sini
└── README.md                    # Panduan penggunaan & setup Google Sheets
```

## 1. Cara Menghubungkan RSVP & Konfirmasi Transfer ke Google Sheets

Undangan ini menyimpan data ke **2 tab terpisah** di satu Google Spreadsheet Anda:
- **`RSVP_Ucapan`** — *Publik* (tampil otomatis di dinding ucapan semua tamu + statistik Hadir/Berhalangan/Masih Ragu).
- **`Konfirmasi_Transfer`** — *Privat* (nominal & catatan transfer **tidak pernah** ditampilkan ke publik, hanya bisa dilihat pemilik Spreadsheet).

### Langkah Pemasangan (Cukup Sekali, ±3 Menit)
1. Buka Google Drive dan buat **Google Spreadsheet** baru (misal beri nama *Data Undangan Salsabila & Nana*).
2. Di dalam Spreadsheet, klik menu **Extensions → Apps Script**.
3. Hapus seluruh isi default `Code.gs`, lalu salin & tempel semua isi file [`google-apps-script/Code.gs`](google-apps-script/Code.gs). Klik **Save** (`Ctrl+S`).
4. *(Opsional)* Pilih fungsi **`setupSheets`** di dropdown toolbar atas, lalu klik **Run** untuk langsung membuat tab `RSVP_Ucapan` dan `Konfirmasi_Transfer` beserta judul kolomnya.
5. Klik tombol **Deploy → New deployment**:
   - Klik ikon gerigi di samping *Select type* → pilih **Web app**.
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
   - Klik **Deploy** → klik **Authorize access** → izinkan akses akun Google Anda.
6. Salin **Web app URL** yang berakhiran `/exec` (contoh: `https://script.google.com/macros/s/AKfycb.../exec`).
7. Buka [`js/config.js`](js/config.js), lalu tempel URL tersebut ke:
   ```js
   sheets: {
     scriptUrl: 'https://script.google.com/macros/s/AKfycb.../exec',
     timeoutMs: 12000
   },
   ```
8. Simpan, lalu *push* ulang ke GitHub / *upload* ulang ke server Anda.

> **Catatan:** Selama `scriptUrl` masih kosong, formulir tetap bekerja normal menggunakan penyimpanan lokal (`localStorage`) di browser masing-masing tamu.

## 2. Mengirim Link dengan Nama Tamu Personal
Tambahkan parameter `?to=` pada akhir URL saat membagikan tautan undangan kepada tamu:

- `index.html?to=Bapak+%26+Ibu+Andi`
- `https://domain-anda.com/?to=Keluarga+Besar+Rajagaluh`

Nama tamu akan otomatis tampil di bawah sapaan **"Kepada Yth."** pada sampul amplop serta mengisi otomatis kolom nama pada formulir RSVP dan Konfirmasi Tanda Kasih.

## 3. Data yang Perlu Dilengkapi Sebelum Disebar
Buka [`js/config.js`](js/config.js) dan lengkapi bila diperlukan:
- **URL Google Apps Script** pada `sheets.scriptUrl`.
- **Nomor rekening & bank** pada bagian `gift.accounts` (saat ini memakai placeholder `0000 0000 0000`).
- **Nomor HP penerima kado** pada `gift.shipping.phone` (jika ingin ditampilkan).
- **Tautan Google Maps akurat** (titik rumah) pada `events[].mapsUrl`.
- **Akun Instagram** pada `couple.bride.instagram` / `couple.groom.instagram` (tombol otomatis muncul saat diisi).
- **Lagu MP3 kustom (opsional):** simpan file lagu pilihan Anda sebagai `assets/music.mp3`.
