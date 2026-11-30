// The cost page, in Indonesian, translated from lib/cost/en.ts. Addressed as "Anda".
// No price is written here: each one arrives as a parameter from lib/cost/data.ts.
// "List price" is "harga resmi": the price the seller itself publishes.

import type { CostCopy } from "./types";

const COPY: CostCopy = {
  nav: "Biaya",
  home: {
    title: "Yang Anda hemat",
    caption: (rooms, years) => `${rooms} ruangan selama ${years} tahun, dengan harga resmi`,
    link: "Semua harga, dan sebuah kalkulator",
  },
  title: "Berapa biaya sebuah ruang rapat",
  lead: "Ruangan berlisensi berarti perangkat keras seharga beberapa ribu dolar, lalu biaya untuk setiap ruangan, setiap tahun. Ruangan Croom hanya perangkat kerasnya, dibeli satu kali. Berikut harga resminya, beserta sumbernya, dan kalkulator untuk ruangan Anda sendiri.",
  calc: {
    title: "Ruangan Anda, dari tahun ke tahun",
    lead: "Ubah angkanya. Semuanya memakai harga resmi, dalam dolar AS, tanpa diskon.",
    rooms: "Ruangan",
    years: "Tahun",
    croomRoom: "Ruangan Croom",
    full: "Bar kamera dan layar meja",
    small: "Kamera kecil, ponsel Anda sebagai remote",
    chartTitle: (rooms, years) => `Biaya ${rooms} ruangan selama ${years} tahun`,
    headline: (amount, name) => `Dengan Croom, Anda mengeluarkan ${amount} lebih sedikit daripada dengan ${name}.`,
    legendHardware: "Perangkat keras, dibeli satu kali",
    legendFees: "Biaya lisensi",
    colSystem: "Sistem",
    colHardware: "Perangkat keras",
    colFees: "Biaya lisensi",
    colTotal: "Total",
    colVsCroom: "Dibandingkan dengan Croom",
    dearer: (amount, percent) => `Lebih mahal ${amount}. Croom ${percent} lebih murah.`,
    cheaper: (amount) => `${amount} lebih murah daripada Croom`,
    notPublished: "Tidak dipublikasikan",
    from: (amount) => `mulai ${amount}`,
    googleNote: (kit) => `Google tidak memublikasikan biaya tahunan perangkat Meet hardware, jadi tidak ada totalnya. Angka dari Google sendiri untuk satu kit: harganya mulai dari sekitar ${kit}.`,
    basicNote: (rooms) => `Teams Rooms Basic gratis untuk maksimal ${rooms} ruangan, dengan fitur yang lebih sedikit. Microsoft menyatakan ruangan di luar jumlah itu memerlukan Teams Rooms Pro, dan di sini dihitung demikian.`,
    listNote: "Semua ruangan berlisensi dihitung dengan video bar dan pengontrol sentuh yang sama.",
  },
  parts: {
    title: "Apa saja isi tiap harga",
    lead: "Setiap komponen, dengan harga yang ditampilkan penjualnya pada hari kami mengeceknya.",
    full: "Ruangan Croom dengan bar kamera dan layar meja",
    small: "Ruangan Croom yang paling kecil",
    licensed: "Perangkat keras ruangan berlisensi",
    colPart: "Komponen",
    colPrice: "Harga",
    sum: "Total",
    notBuilt: "Terus terang, proyek ini belum pernah membangun ruangan dari daftar yang persis seperti ini. Ruangan tempat Croom dibuat memakai Logitech MeetUp versi sebelumnya dan layar sentuh 10,1 inci.",
    feesTitle: "Biaya lisensinya",
    fees: (f) => [
      `Zoom Rooms: ${f.zoomMonth} per ruangan per bulan, ditagih tahunan. Artinya ${f.zoomYear} per ruangan per tahun. Jika ditagih bulanan, ${f.zoomMonthMonthly}.`,
      `Microsoft Teams Rooms Pro: ${f.teamsMonth} per ruangan per bulan, dibayar tahunan. Artinya ${f.teamsYear} per ruangan per tahun.`,
      `Microsoft Teams Rooms Basic: gratis, untuk maksimal ${f.basicRooms} ruangan, di perangkat bersertifikat.`,
      `Google Meet hardware: satu lisensi dan biaya tahunan untuk setiap perangkat. Google tidak memublikasikan jumlahnya.`,
      `Croom: tanpa lisensi dan tanpa biaya.`,
    ],
  },
  leftOut: {
    title: "Yang tidak termasuk dalam angka-angka ini",
    items: [
      "TV, pemasangannya, kabel, pajak, dan ongkos kirim. Setiap ruangan memerlukannya, apa pun sistem yang menjalankannya.",
      "Waktu Anda. Ruangan Croom Anda instal dan rawat sendiri. Ruangan berlisensi disertai dukungan vendor, garansi, dan perangkat keras bersertifikat. Itu ada nilainya, dan tidak termasuk dalam angka-angka ini.",
      "Rapat apa yang bisa diikuti tiap ruangan. Zoom Rooms dan Teams Rooms bergabung ke lebih banyak jenis rapat daripada Croom, yang bergabung ke Zoom, Google Meet, Jitsi Meet di server yang Anda tentukan, dan Teams lewat Azure Communication Services (hanya diuji dengan simulasi). Setiap halaman perbandingan menyebutkan kapan sistem lain lebih cocok.",
      "Langganan yang sudah dimiliki orang-orang Anda di Zoom, Google, atau Microsoft. Itu tetap Anda bayar, apa pun pilihan Anda.",
      "Diskon. Reseller sering menjual di bawah harga resmi, dan vendor bersedia bernegosiasi untuk banyak ruangan.",
      "Perbedaan antara bar kameranya. Ruangan berlisensi dihitung dengan video bar yang komputernya sudah terpasang di dalamnya. Ruangan Croom memakai bar USB dari pembuat yang sama, dan Raspberry Pi sebagai komputernya.",
    ],
  },
  switch: {
    title: "Biaya lisensi juga sebuah sakelar",
    paras: [
      "Lisensi bukan hanya soal uang. Lisensi menentukan apakah ruangan berfungsi. Halaman bantuan Google menyatakan bahwa perangkat Meet hardware yang lisensinya tidak diperpanjang tidak bisa bergabung ke rapat.",
      "Ruangan Croom tidak punya lisensi yang perlu diperpanjang, jadi tidak ada yang bisa mematikannya.",
    ],
    link: "Yang tetap di tangan Anda",
  },
  faq: (f) => [
    {
      q: "Berapa biaya Zoom Rooms?",
      a: `Zoom mencantumkan lisensi Zoom Rooms seharga ${f.zoomMonth} per ruangan per bulan jika ditagih tahunan, atau ${f.zoomMonthMonthly} jika ditagih bulanan. Perangkat kerasnya terpisah. Dengan video bar kecil dan pengontrol sentuh pada harga resmi, biayanya ${f.barKit} untuk ruangannya, lalu ${f.zoomYear} setiap tahun.`,
    },
    {
      q: "Berapa biaya Microsoft Teams Rooms?",
      a: `Microsoft mencantumkan Teams Rooms Pro seharga ${f.teamsMonth} per ruangan per bulan, dibayar tahunan. Teams Rooms Basic gratis untuk maksimal ${f.basicRooms} ruangan, dengan fitur yang lebih sedikit. Keduanya memerlukan perangkat bersertifikat, yang dibeli terpisah.`,
    },
    {
      q: "Berapa biaya ruang rapat dengan Raspberry Pi?",
      a: `Dengan harga resmi di halaman ini, ${f.croomSmall} untuk ruangan yang paling kecil: sebuah Raspberry Pi 5, catu dayanya, pendingin dan kartu memorinya, serta kamera dengan speakerphone. Ruangan dengan bar kamera dan layar meja menjadi ${f.croomFull}. TV-nya belum termasuk, seperti di setiap ruangan.`,
    },
    {
      q: "Adakah sistem ruang rapat tanpa langganan?",
      a: `Ada. Croom tidak punya lisensi dan tidak punya biaya: Anda membayar perangkat kerasnya. Microsoft Teams Rooms Basic juga gratis, untuk maksimal ${f.basicRooms} ruangan di perangkat bersertifikat.`,
    },
    {
      q: "Mengapa harga Raspberry Pi lebih tinggi daripada yang saya ingat?",
      a: "Memori menjadi lebih mahal pada 2025 dan 2026, dan Raspberry Pi beberapa kali menaikkan harganya. Halaman ini memakai harga yang ditampilkan sebuah reseller resmi pada hari kami mengeceknya.",
    },
  ],
  meta: {
    title: "Biaya ruang rapat: Croom, Zoom Rooms, Teams Rooms",
    description: "Biaya ruang rapat dari tahun ke tahun, dengan harga resmi dan sumbernya: Zoom Rooms, Microsoft Teams Rooms, Google Meet hardware, dan Raspberry Pi dengan Croom.",
  },
};

export default COPY;
