# Croom

[English](README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · [日本語](README.ja.md) · [简体中文](README.zh.md) · [العربية](README.ar.md) · [فارسی](README.fa.md) · **Bahasa Indonesia**

**Ruang rapat open source di Raspberry Pi.** Sebuah Pi di belakang TV bergabung ke panggilan Zoom dan Google Meet, layar sentuh di meja menjalankan rapat, layar kecil di dekat pintu menunjukkan apakah ruangan tersedia, dan satu dasbor memantau semua ruangan. Semuanya berjalan di jaringan Anda, di perangkat keras milik Anda.

### 👉 Situs webnya, dalam bahasa Indonesia: **[croom.to/id](https://croom.to/id)**

| Layar meja | Saat rapat |
|---|---|
| ![Halaman ruangan di layar meja: pemesanan hari ini, Join now, dan Options](deploy/zoom-marketplace/gallery-2-room-page.png) | ![Layar rapat: bisukan, kamera, reaksi, peserta, dan keluar](deploy/zoom-marketplace/gallery-3-in-meeting.png) |
| **TV di antara rapat** | **Papan pintu** |
| ![Screensaver TV dengan nama ruangan dan pemesanan berikutnya](deploy/zoom-marketplace/gallery-4-tv.png) | ![Papan pintu: status ruangan, jam, dan pemesanan hari ini](deploy/zoom-marketplace/gallery-5-door-sign.png) |

## Mengapa Croom ada

Ruang rapat hanya perlu satu hal: seseorang masuk, menekan satu tombol, dan panggilan tampil di TV. Sistem yang melakukan ini harganya ribuan dolar per ruangan, ditambah lisensi setiap bulan, dan mengikat ruangan pada satu platform rapat.

Croom melakukan pekerjaan yang sama dengan sebuah Raspberry Pi. Tidak ada akun yang perlu dibuat pada kami, tidak ada layanan cloud di antara ruangan dan rapatnya, dan perangkat lunaknya tidak perlu dibayar. Semua yang dilakukan ruangan ada di repositori ini, untuk dibaca dan diubah.

- **Yang dihemat.** Ruangan berlisensi berarti perangkat kerasnya, lalu biaya untuk setiap ruangan, setiap tahun. Ruangan Croom hanya perangkat kerasnya, satu kali. [Berapa biaya sebuah ruang rapat](https://croom.to/id/cost) memuat harga resmi, sumbernya, dan sebuah kalkulator.
- **Yang tetap milik Anda.** Tanpa lisensi yang perlu diperpanjang, tanpa cloud vendor, tanpa akun: tidak ada pihak luar yang bisa mematikan ruangan. Panggilan Zoom atau Google Meet tetap berjalan di server mereka. Panggilan di server Jitsi Meet milik Anda sendiri berjalan di server Anda: hal ini diuji dengan simulasi dan dengan server yang dihosting sendiri di container, belum di ruangan sungguhan. [Yang tetap di tangan Anda, dan yang tidak](https://croom.to/id/sovereignty).
- **Perbandingannya.** [Croom berdampingan dengan Zoom Rooms, Google Meet hardware, Microsoft Teams Rooms, Cisco, dan Neat](https://croom.to/id/compare), disertai sumber, dan kasus-kasus ketika sistem lain lebih cocok.

## Satu ruangan dalam tiga langkah

Anda memerlukan Raspberry Pi 4 (4 GB) atau 5 dengan Raspberry Pi OS (64-bit, dengan desktop), TV di port HDMI-nya, dan kamera USB dengan mikrofon dan speaker.

1. Di komputer ruangan, jalankan:

   ```bash
   curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash
   sudo reboot
   ```

2. Setelah restart, TV menampilkan alamat halaman ruangan, disertai kode QR.
3. Buka alamat itu di ponsel Anda dan ikuti **Get started**. Panggilan pertama memerlukan salah satu dari dua hal: akun Google untuk ruangan, untuk bergabung ke Google Meet, atau kunci sebuah aplikasi Zoom Meeting SDK, untuk bergabung ke Zoom.

[Panduan](https://croom.to/id/guides) membahas setiap langkah: kalender, Zoom, Google Meet, papan pintu, TV, dan dasbor.

## Untuk sektor yang diatur ketat dan pekerjaan rahasia

Bagi administrasi publik, layanan kesehatan, keuangan, firma hukum, dan laboratorium riset, setiap baris Croom bisa diaudit: kodenya terbuka di bawah Apache 2.0. Ruangan, kuncinya, dan dasbornya berjalan di perangkat keras dan jaringan Anda sendiri, dan dengan server Jitsi Meet milik Anda serta catatan rapat yang memakai model milik Anda, panggilan dan catatannya juga tetap di mesin Anda. Croom tidak mengirim apa pun kepada pembuatnya: tidak ada server Croom, tidak ada akun, tidak ada telemetri yang dikirim kepada mereka. Ruangan menginstal versi baru hanya saat seseorang menekan **Update**; komputer ruangan dan Raspberry Pi di meja kembali sendiri ke versi sebelumnya jika versi baru tidak mau berjalan. Anda bisa mengarahkan ruangan ke mirror kode di jaringan Anda sendiri, dan menahannya di versi yang Anda tentukan. Yang belum selesai: Croom tidak memiliki sertifikasi, belum pernah menjalani audit keamanan independen, dan belum dicoba di perangkat keras sungguhan; pembaruan datang dari GitHub kecuali Anda menentukan mirror milik Anda sendiri, dan tanda tangan commit belum diperiksa; dan panggilan di Zoom, Google Meet, atau Teams berjalan di server perusahaan-perusahaan itu.

## Terus terang

- Croom masih muda. Sebagian besarnya dibuat dan dijalankan di ruang rapat sungguhan, di Raspberry Pi, di fork asalnya. Proyek ini sendiri belum memverifikasinya pada perangkat keras sungguhan.
- Croom bergabung ke Zoom dan Google Meet. Croom juga bergabung ke Jitsi Meet, di server yang Anda tentukan ([penyiapan](docs/reference.md#join-jitsi-meet-on-a-server-of-your-own)): hal ini diuji dengan simulasi dan dengan server yang dihosting sendiri di container, belum di ruangan sungguhan. Croom bergabung ke Microsoft Teams sebagai peserta eksternal lewat Azure Communication Services, yang disiapkan dan dibayar organisasi Anda sendiri ([penyiapan](docs/reference.md#join-microsoft-teams-through-azure-communication-services)): hal ini diuji dengan simulasi, belum pernah di rapat Teams sungguhan. Croom tidak bergabung ke Webex: untuk panggilan itu, dan untuk rapat Teams yang tidak bisa diikuti ruangan, Laptop mode meminjamkan kamera dan TV ruangan ke laptop di meja.
- Halaman ruangan terbuka di jaringan Anda, tanpa login, lewat HTTP biasa dan lewat HTTPS. HTTPS memakai sertifikat dari otoritas sertifikat milik ruangan itu sendiri dan melindungi sebuah layar setelah layar itu memercayai otoritas tersebut; HTTPS belum dicoba pada perangkat sungguhan. Hanya Settings yang dilindungi PIN. Tempatkan ruangan di jaringan yang Anda percayai.
- Layar milik ruangan itu sendiri (papan pintu, TV, dan tampilan sehari-hari layar meja) memakai bahasa ruangan, yang dipilih di Settings, lalu Room, lalu Language: bahasa Inggris atau salah satu dari sepuluh bahasa halaman ini. Settings dan layar di balik Options tetap berbahasa Inggris. Terjemahannya belum dibaca oleh penutur asli, dan baru dicoba di browser, belum di ruangan sungguhan.

## Dokumentasi

Halaman ini adalah versi singkat. Dokumentasi lengkapnya berbahasa Inggris: [README](README.md), [mulai cepat](docs/quick-start.md), dan [referensi](docs/reference.md).

Menemukan kesalahan dalam terjemahan ini? [Buka issue](https://github.com/amirhmoradi/croom.to/issues/new/choose).

## Lisensi

Croom dirilis dengan [Apache License 2.0](LICENSE). Kode situs webnya, di `site/`, berlisensi AGPL-3.0, karena dibangun dari kode [Cachety](https://github.com/cachety/cachety).
