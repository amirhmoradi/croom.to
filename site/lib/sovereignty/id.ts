// The sovereignty page, in Indonesian, translated from lib/sovereignty/en.ts. Addressed as "Anda".
// What is said of other vendors' rooms is their own documentation's, read on
// the date in lib/sovereignty/data.ts, with the same hedges as the English.
// What is said of Croom is the reference's, with its limits: a Zoom or Google
// Meet call still runs on Zoom's or Google's servers, and only a call on a Jitsi
// Meet or BigBlueButton server you host runs on your own machines (a join not yet tried in a real room).

import type { SovereigntyCopy } from "./types";

const COPY: SovereigntyCopy = {
  nav: "Kedaulatan",
  home: {
    title: "Ruangannya tetap milik Anda",
    lead: "Croom paling cocok untuk administrasi publik, layanan kesehatan, keuangan, firma hukum, laboratorium riset, dan organisasi apa pun yang harus menjaga kerahasiaan.",
    points: [
      "Tanpa lisensi yang perlu diperpanjang. Tidak ada pihak luar yang bisa mematikan ruangan.",
      "Tanpa cloud vendor. Dasbor berjalan di komputer milik Anda sendiri.",
      "Tanpa ikatan pada vendor. Perangkat kerasnya Raspberry Pi atau PC, dan setiap baris kodenya terbuka untuk umum.",
    ],
    limit: "Croom membiarkan ruangan tetap di tangan Anda, dan panggilan hanya jika berjalan di server yang Anda kelola sendiri. Croom tidak memiliki sertifikasi, belum pernah menjalani audit keamanan independen, dan belum dicoba di perangkat keras sungguhan, jadi tinjaulah seperti perangkat lunak lain yang Anda jalankan sendiri. Panggilan di Zoom, Google Meet, atau Teams tetap berjalan di server perusahaan-perusahaan itu.",
    link: "Yang tetap di tangan Anda, dan yang tidak",
  },
  title: "Ruang rapat yang tetap milik Anda",
  lead: "Untuk sebuah ruang rapat, kedaulatan digital bermuara pada tiga hal sederhana. Ruangan berjalan di perangkat keras milik Anda. Tidak ada pihak luar yang bisa mematikannya. Dan Anda bisa membaca apa yang dilakukannya. Berikut apa yang dijaga Croom tetap di tangan Anda, dan apa yang tidak.",
  ownTitle: "Yang ada di tangan Anda",
  own: [
    { title: "Perangkat keras", body: "Raspberry Pi atau PC yang Anda beli sendiri, sebuah TV, dan kamera USB. Masing-masing bisa diganti dengan yang lain, dari toko mana pun." },
    { title: "Perangkat lunak", body: "Setiap barisnya terbuka untuk umum, dengan lisensi Apache 2.0. Anda boleh menjalankannya, membacanya, mengubahnya, dan menyimpan perubahan Anda." },
    { title: "Pengelolaan", body: "Dasbor berjalan di komputer milik Anda sendiri. Tidak ada portal vendor tempat Anda harus login, dan tidak ada akun Croom." },
    { title: "Kunci", body: "Kunci kalender atau kata sandi server kalender Anda sendiri, kunci Zoom, kunci Azure Communication Services untuk Teams, kunci server Jitsi Meet yang memintanya, kunci layanan catatan rapat dan kata sandi relay email, kata sandi atau rahasia folder atau webhook tujuan pengiriman catatan, kata sandi broker MQTT, kata sandi akun Matrix ruangan untuk Element Call, kunci helpdesk untuk Laporkan masalah, kunci pairing TV, kunci dasbor milik ruangan itu sendiri, dan kunci otoritas sertifikat milik ruangan itu sendiri untuk HTTPS tetap di perangkat ruangan. Kunci itu tidak dikirim kepada kami: memang tidak ada tempat untuk mengirimnya." },
    { title: "Sakelar", body: "Tidak ada lisensi yang perlu diperpanjang. Ruangan tidak meminta izin siapa pun untuk memulai rapat." },
  ],
  dependTitle: "Pada siapa sebuah ruangan bergantung",
  dependLead: "Ruangan yang dilisensikan dari vendor berfungsi selama vendor itu mengizinkannya. Berikut yang dikatakan para vendor sendiri, di halaman publik mereka.",
  colCroom: "Ruangan Croom",
  colLicensed: "Ruangan berlisensi",
  depend: [
    {
      criterion: "Untuk memulai rapat",
      croom: "Tidak perlu izin siapa pun. Tidak ada lisensi.",
      licensed: "Lisensi yang sudah dibayar. Bantuan Google menyatakan bahwa jika lisensi Meet hardware tidak diperpanjang, perangkatnya tidak bisa bergabung ke rapat, dan kemudian dicabut aksesnya (deprovision) dengan datanya dihapus.",
    },
    {
      criterion: "Untuk mengelola ruangan",
      croom: "Dasbor di komputer milik Anda sendiri. Satu ruangan saja tidak memerlukannya.",
      licensed: "Cloud milik vendor. Meet hardware didaftarkan di konsol Google Admin. Microsoft menyatakan perangkat Teams Rooms tanpa lisensi Pro kehilangan akses ke fitur pengelolaan Pro.",
    },
    {
      criterion: "Saat perangkat kerasnya menua",
      croom: "Tidak ada vendor yang menetapkan tanggal. Ganti Raspberry Pi dengan yang lain, atau dengan PC.",
      licensed: "Vendor yang menetapkan tanggalnya. Google menyatakan perangkat yang sudah melewati tanggal akhir dukungan Meet-nya mungkin berhenti berfungsi sepenuhnya kapan saja. Microsoft menyatakan sebagian perangkat Teams Rooms bersertifikat tidak bisa di-upgrade ke Windows 11 dan perlu diganti.",
    },
    {
      criterion: "Jika pembuatnya beralih ke hal lain",
      croom: "Ruangan tetap menjalankan versi yang dimilikinya. Kodenya tetap terbuka untuk umum, dan tidak ada apa pun di ruangan yang menghubungi kami.",
      licensed: "Ruangannya ikut. Zoom mengumumkan bahwa aplikasi pengontrolnya di sebagian perangkat Android lama akan berhenti beroperasi saat versi itu mencapai akhir masa pakainya, pada Februari 2025.",
    },
    {
      criterion: "Biaya untuk mempertahankannya",
      croom: "Tidak ada. Tidak ada biaya per ruangan.",
      licensed: "Biaya untuk setiap ruangan, setiap tahun. Microsoft Teams Rooms Basic adalah pengecualiannya: gratis, untuk jumlah ruangan yang terbatas.",
    },
  ],
  othersTitle: "Yang masih bergantung pada pihak lain",
  othersLead: "Terus terang, ruangannya milik Anda, dan panggilan hanya menjadi milik Anda di server Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk, atau Element Call milik Anda sendiri. Inilah yang masih diperlukan ruangan Croom dari pihak lain.",
  others: [
    { title: "Rapat itu sendiri", body: "Panggilan Zoom berjalan di server Zoom, dan panggilan Google Meet di server Google. Croom bergabung ke sana dan tidak menggantikannya. Ruangan juga bergabung ke Jitsi Meet di server yang Anda tentukan: jika server itu Anda hosting sendiri, panggilannya berjalan di mesin Anda sendiri. Cara bergabung ini diuji dengan simulasi dan dengan server yang dihosting sendiri di container, belum di ruangan sungguhan. Ruangan juga bergabung ke BigBlueButton di server yang Anda tentukan dengan cara yang sama; ini diuji dengan simulasi, dan dalam rapat di server sungguhan dalam kontainer, belum pernah di ruangan sungguhan. Ruangan juga bergabung ke La Suite Meet di server yang Anda tentukan dengan cara yang sama; itu diuji dengan simulasi, dan dalam panggilan di server sungguhan dalam kontainer, tidak pernah di ruangan sungguhan. Ruangan juga bergabung ke Nextcloud Talk di server yang Anda tentukan, dengan cara yang sama, sebagai tamu; itu diuji dengan simulasi, dan dalam panggilan di server sungguhan dalam kontainer tanpa orang lain di dalamnya, tidak pernah di ruangan sungguhan. Kecuali server Anda menyebut yang lain, halaman Talk memakai server STUN milik Nextcloud GmbH, yang melihat alamat publik ruangan. Ruangan juga bergabung ke Element Call di server yang Anda tentukan, masuk dengan akun Matrix milik ruangan itu sendiri atau sebagai tamu yang didaftarkan halamannya di sana; ini diuji dengan simulasi, dan sekali dilakukan di container melalui halaman Element Call sendiri, sendirian dalam panggilan dengan kamera dan mikrofon tiruan, belum pernah dalam panggilan bersama orang lain." },
    { title: "Kalender", body: "Ruangan membaca Google Calendar, Microsoft 365, atau kalender di server Anda sendiri yang berbicara CalDAV, seperti Nextcloud: dengan begitu kalendernya juga tetap di mesin Anda sendiri. Ini diuji dengan simulasi dan dengan Radicale dan Nextcloud di container, belum di ruangan sungguhan. Ruangan juga berjalan tanpa kalender: bergabunglah dengan tautan atau ID rapat." },
    { title: "Aturan layanan rapat", body: "Untuk bergabung ke Zoom, ruangan memerlukan kunci sebuah aplikasi Zoom Meeting SDK. Zoom meninjau aplikasi itu sebelum aplikasi itu boleh bergabung ke rapat yang diselenggarakan akun lain." },
    { title: "Layanan AI, jika Anda memilih yang dihosting", body: "Catatan rapat bisa berjalan dengan model di jaringan Anda sendiri, dan dengan begitu tidak ada yang keluar dari jaringan itu. Penyedia yang dihosting menerima suara atau kata-kata dari setiap rapat yang memakainya." },
    { title: "Pembaruan", body: "Ruangan mencari versi Croom yang lebih baru di GitHub. Dengan akses root ke komputer ruangan, Anda bisa menentukan mirror git milik Anda sendiri sebagai gantinya, dan menahan ruangan di satu versi; papan pintu lalu mengambil aplikasinya dari daftar rilis yang Anda sajikan, atau tidak diperbarui. Pembaruan tetap memerlukan indeks paket Python dan server unduhan Playwright, atau mirror keduanya yang Anda jalankan sendiri. Jika sumber pembaruan tidak bisa dijangkau, ruangan tetap menjalankan versi yang dimilikinya." },
    { title: "Anda", body: "Croom adalah proyek yang masih muda, tanpa perusahaan di belakangnya dan tanpa saluran dukungan. Anda sendiri yang menginstal dan merawat ruangan, atau Anda meminta orang yang bisa." },
  ],
  fitTitle: "Untuk organisasi yang harus menjaga kerahasiaan",
  fitLead: "Administrasi publik, layanan kesehatan, keuangan, firma hukum, dan laboratorium riset sering kali tidak bisa membiarkan ruang rapat bergantung pada cloud vendor, atau menjalankan perangkat lunak yang tidak boleh dibaca siapa pun. Di situlah Croom paling cocok.",
  fit: [
    { title: "Setiap baris bisa diaudit", body: "Kodenya terbuka untuk umum, di bawah lisensi Apache 2.0. Tim keamanan Anda bisa membaca seluruhnya, membangunnya dari kode sumber, dan menyimpan versi yang sudah ditinjaunya." },
    { title: "Berjalan di tempat data Anda sudah berada", body: "Ruangan, kuncinya, dan dasbornya berjalan di perangkat keras Anda sendiri dan di jaringan Anda sendiri. Dengan server Jitsi Meet milik Anda dan catatan rapat yang memakai model milik Anda, panggilan dan catatannya tetap di mesin Anda. Panggilan di server BigBlueButton, La Suite Meet, Nextcloud Talk, atau Element Call milik Anda juga tetap di mesin Anda, tanpa catatan." },
    { title: "Tidak mengirim apa pun kepada pembuatnya", body: "Tidak ada server Croom, tidak ada akun, dan tidak ada telemetri yang dikirim kepada kami. Halaman privasi mencantumkan dengan siapa ruangan berkomunikasi, baris demi baris." },
    { title: "Tidak ada yang berubah sebelum Anda memutuskannya", body: "Ruangan menginstal versi baru hanya saat seseorang menekan Update. Komputer ruangan dan Raspberry Pi di meja kembali sendiri ke versi sebelumnya jika versi baru tidak mau berjalan." },
  ],
  fitLimits: "Terus terang soal yang belum selesai: Croom tidak memiliki sertifikasi, belum pernah menjalani audit keamanan independen, dan belum dicoba di perangkat keras sungguhan. Halaman ruangan terbuka di jaringan lokal Anda, lewat HTTP biasa kecuali sebuah layar memercayai otoritas sertifikat milik ruangan itu sendiri, dan pembaruannya datang dari GitHub kecuali Anda menentukan mirror milik Anda sendiri. Pembaruan dari mirror diuji dengan simulasi dan dengan Forgejo di container, belum di organisasi sungguhan, dan tanda tangan commit belum diperiksa.",
  whatIfTitle: "Jika ada yang tidak beres",
  whatIf: [
    { q: "Koneksi internet terputus", a: "Halaman milik ruangan itu sendiri berasal dari komputer ruangan, di jaringan Anda, jadi layar meja dan papan pintu tetap bisa dibuka. Panggilan Zoom atau Google Meet memerlukan internet, karena layanan-layanan itu ada di internet." },
    { q: "Dasbor mati", a: "Ruangan bergabung ke rapat tanpa dasbor. Dasbor menampilkan ruangan; dasbor tidak menjalankannya." },
    { q: "Sebuah Raspberry Pi rusak", a: "Beli yang baru, atau pakai PC, lalu instal ulang ruangan dari file konfigurasi dan kuncinya." },
    { q: "Pembaruan bermasalah", a: "Komputer ruangan dan Raspberry Pi di meja kembali sendiri ke versi yang dijalankan sebelumnya, jika versi baru tidak mau berjalan." },
    { q: "Sebuah layanan rapat mengubah harga atau ketentuannya", a: "Ruangan bukan produk layanan itu. Ruangan bergabung ke Zoom, Google Meet, dan Jitsi Meet di server yang Anda tentukan, dan Anda bisa berhenti memakai yang mana pun di antaranya tanpa mengganti ruangan." },
    { q: "Proyek Croom berhenti", a: "Tidak ada apa pun di ruangan yang menghubungi kami, jadi tidak ada yang berhenti. Perangkat lunaknya tetap Anda pegang, begitu juga hak untuk mengubahnya." },
  ],
  privacyLink: "Dengan siapa ruangan berkomunikasi, baris demi baris",
  costLink: "Berapa biaya sebuah ruang rapat",
  faq: [
    {
      q: "Apa arti kedaulatan digital bagi sebuah ruang rapat?",
      a: "Bahwa ruangan itu berada di bawah kendali Anda: berjalan di perangkat keras milik Anda, di jaringan Anda, dengan perangkat lunak yang bisa Anda baca, dan tidak ada vendor yang bisa mematikannya atau memutuskan kapan ruangan itu sudah terlalu tua. Croom dibuat seperti itu. Panggilan tetap berjalan di layanan rapat yang Anda ikuti. Di server Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk, atau Element Call milik Anda sendiri, layanan itu juga milik Anda.",
    },
    {
      q: "Apakah Croom menjaga rapat saya tetap di lingkungan internal?",
      a: "Hanya jika rapatnya berjalan di server Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk, atau Element Call yang Anda hosting sendiri. Panggilan Zoom berjalan di server Zoom dan panggilan Google Meet di server Google, apa pun yang dipakai untuk bergabung. Ruangan juga bergabung ke Jitsi Meet di server yang Anda tentukan, dan jika server itu milik Anda, panggilannya berjalan di mesin Anda sendiri. Cara bergabung ini diuji dengan simulasi dan dengan server yang dihosting sendiri di container, belum di ruangan sungguhan. Begitu juga BigBlueButton di server milik Anda, yang diuji dengan simulasi dan dalam rapat di server sungguhan dalam kontainer. Begitu juga La Suite Meet dan Nextcloud Talk di server milik Anda, yang diuji dengan simulasi dan dalam panggilan di server sungguhan dalam kontainer. Begitu juga Element Call di server milik Anda, yang cara bergabungnya diuji dengan simulasi, dan sekali dilakukan di container, sendirian dalam panggilan. Dalam semua kasus itu, ruangannya sendiri tetap di lingkungan internal: perangkat lunaknya, kuncinya, pengaturannya, dan dasbornya. Catatan rapat, jika Anda mengaktifkannya, mengikuti layanan yang Anda pilih: dengan model di jaringan Anda sendiri, catatan rapat juga tetap di lingkungan internal. Salinan catatan yang dikirim lewat email ke penyelenggara pemesanan pergi ke mana pun kotak suratnya berada.",
    },
    {
      q: "Apakah ruangan Croom berfungsi tanpa internet?",
      a: "Halamannya sendiri ya, di jaringan Anda: layar meja dan papan pintu tetap bisa dibuka. Panggilan Zoom atau Google Meet tidak, karena layanan-layanan itu ada di internet. Panggilan di server Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk, atau Element Call di jaringan Anda sendiri belum dicoba tanpa internet.",
    },
    {
      q: "Apakah Croom mengirim data kepada pembuatnya?",
      a: "Tidak. Tidak ada server Croom, tidak ada akun, dan tidak ada telemetri yang dikirim kepada kami. Ruangan berhubungan dengan layanan rapat, kalendernya, dasbor Anda sendiri, dan GitHub, atau mirror yang Anda tentukan, untuk pembaruan, serta dengan layanan pengenalan suara dan model bahasa yang Anda pilih, jika Anda mengaktifkan catatan rapat. Juga dengan relay email yang Anda tentukan, saat seseorang di meja meminta catatan dikirim lewat email, dan dengan folder atau webhook yang Anda tentukan, saat seseorang meminta catatan dikirim ke sana.",
    },
    {
      q: "Apakah Croom cocok untuk sektor yang diatur ketat dan pekerjaan yang bersifat rahasia?",
      a: "Croom menjawab apa yang pertama kali mereka tanyakan: kode yang bisa diaudit siapa pun, ruangan dan dasbor di mesin Anda sendiri, dan tidak ada yang dikirim kepada pembuatnya. Croom tidak memiliki sertifikasi, belum pernah menjalani audit keamanan independen, dan belum dicoba di perangkat keras sungguhan, jadi tinjaulah seperti perangkat lunak lain yang Anda jalankan sendiri. Panggilan di Zoom, Google Meet, atau Teams tetap berjalan di server perusahaan-perusahaan itu.",
    },
    {
      q: "Apa yang terjadi pada ruangan berlisensi saat lisensinya berakhir?",
      a: "Tergantung vendornya. Halaman bantuan Google menyatakan bahwa Meet hardware yang lisensinya tidak diperpanjang tidak bisa bergabung ke rapat. Ruangan Croom tidak punya lisensi, jadi tidak ada yang bisa berakhir.",
    },
  ],
  meta: {
    title: "Kedaulatan digital untuk ruang rapat | Croom",
    description: "Ruangan Croom berjalan di perangkat keras Anda, tanpa perpanjangan lisensi, cloud vendor, atau akun. Yang tetap di tangan Anda, dan yang masih perlu pihak lain.",
  },
  sharePoints: [
    "Sumber terbuka, setiap baris bisa diaudit",
    "Di mesin Anda sendiri, tanpa cloud vendor atau akun",
    "Tanpa lisensi yang bisa dicabut siapa pun",
    "Panggilan bisa tetap di server Anda sendiri",
  ],
};

export default COPY;
