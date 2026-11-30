import type { Comparison } from "./types";

// Indonesian comparison pages, translated from lib/compare/en.ts. Addressed as "Anda".
// Plain text only: no links, no HTML, no markdown.
// Every claim about another product says exactly what the English says, no more and no less:
// it comes from that vendor's own public pages, listed in `sources` and read on the `checked` date.
// No price is quoted: only the kind of cost the vendor's page states.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-30";

// Croom's own cells, word for word the same on every page, as in English.
const CROOM_WHAT = "Perangkat lunak open source (Apache License 2.0) yang Anda instal di Raspberry Pi atau PC di belakang TV.";
const CROOM_FEE = "Tanpa lisensi, tanpa akun Croom, tanpa biaya.";
const CROOM_HARDWARE =
  "Raspberry Pi 4 (4 GB) atau Pi 5, atau sebuah PC, yang instalasinya hanya diverifikasi di container. Kamera USB dan speakerphone apa pun, layar HDMI apa pun.";
const CROOM_ZOOM =
  "Bergabung lewat Meeting SDK milik Zoom. Rapat di akun Zoom Anda sendiri berfungsi. Rapat yang diselenggarakan akun lain memerlukan aplikasi Meeting SDK Anda sendiri yang disetujui lewat tinjauan Zoom.";
const CROOM_MEET =
  "Ruangan bergabung dalam keadaan login sebagai pengguna Google Workspace miliknya sendiri, dengan bisukan, kamera, subtitel, tata letak, chat, dan tindakan host dari meja.";
const CROOM_LAPTOP =
  "Tidak didukung. Sebagai gantinya, Laptop mode meminjamkan kamera, speakerphone, dan TV ruangan ke laptop di meja.";
const CROOM_CALENDAR =
  "Google Calendar atau kotak surat ruangan Microsoft 365, dengan pemesanan dari layar ruangan. Jalur Microsoft 365 hanya diuji dengan simulasi.";
const CROOM_MANAGEMENT =
  "Dasbor yang Anda hosting sendiri. Halaman ruangan terbuka bagi siapa pun di jaringan lokal, tanpa login; hanya Settings yang dilindungi PIN. Halamannya tersedia lewat HTTP biasa dan lewat HTTPS dengan otoritas sertifikat milik ruangan itu sendiri, dan setiap layar harus diatur agar memercayai otoritas itu.";
const CROOM_SUPPORT =
  "Tidak ada. Proyek komunitas yang masih muda, tanpa dukungan vendor, tanpa sertifikasi, dan tanpa garansi. Proyek ini sendiri belum memverifikasinya pada perangkat keras sungguhan.";
// How far the Jitsi Meet join was verified, in the same words wherever a page says it: never tried in a real room.
const JITSI_CAVEAT =
  "(bergabung ke Jitsi Meet diuji dengan simulasi dan dengan server yang dihosting sendiri di container, belum di ruangan sungguhan)";
// Two forms, as in English: the short one on the pages whose table carries the caveat in another cell.
const CROOM_SERVERS =
  "Tanpa server, akun, atau telemetri Croom. Ruangan berhubungan dengan Zoom, Google, dasbor Anda sendiri, dan GitHub, serta dengan server Jitsi Meet jika Anda menentukannya.";
const CROOM_SERVERS_CAVEAT =
  `Tanpa server, akun, atau telemetri Croom. Ruangan berhubungan dengan Zoom, Google, dasbor Anda sendiri, dan GitHub, serta dengan server Jitsi Meet jika Anda menentukannya ${JITSI_CAVEAT}.`;
const NO_SIGN_IN =
  "Kebijakan keamanan Anda tidak mengizinkan kontrol ruangan yang disajikan tanpa login, atau mewajibkan sertifikat dari otoritas yang dikelola organisasi Anda.";

// Cells and sentences that repeat on the later pages, in the words of the Neat, Teams Rooms and Google Meet hardware pages above.
const CROOM_PLATFORMS = `Zoom, Google Meet, Jitsi Meet di server yang Anda tentukan ${JITSI_CAVEAT}, dan Microsoft Teams melalui Azure Communication Services yang Anda siapkan (baru diuji dengan simulasi).`;
const CROOM_OWN_LAPTOP =
  "Laptop mode, lewat switch USB dan relay di perangkat ruangan. Laptop mode memblokir kalender ruangan selama waktu itu.";
const CROOM_TABLE_DOOR =
  "Layar meja dan papan pintu yang disajikan perangkat ruangan, di Pi kedua, tablet, atau panel dinding.";
const NO_ROOM_LICENSE =
  "Anda tidak menginginkan lisensi ruangan dari platform mana pun maupun akun vendor untuk sistem ruangan.";
const ON_GOOGLE_WORKSPACE =
  "Organisasi Anda memakai Google Workspace dan rapat di Google Meet atau di akun Zoom Anda sendiri.";
const OPEN_SOURCE_AND_MAINTAIN =
  "Anda menginginkan perangkat lunak open source yang bisa Anda baca dan ubah, dan Anda siap merawatnya sendiri.";
const TRUSTED_NETWORK =
  "Ruangan Anda berada di jaringan yang Anda percayai, dan Anda menerima proyek yang masih muda tanpa dukungan vendor.";
const NOT_CERTIFIED_QUESTION = "Apakah Croom bersertifikat untuk Zoom atau Google Meet?";
const NOT_CERTIFIED_ANSWER =
  "Tidak. Croom adalah proyek open source independen. Croom bergabung ke Zoom lewat Meeting SDK milik Zoom dan ke Google Meet sebagai pengguna Google Workspace yang sudah login, tanpa sertifikasi apa pun dari kedua perusahaan itu.";
const NO_TEAMS_ANSWER =
  "Hanya lewat Azure Communication Services, yang disiapkan dan dibayar organisasi Anda sendiri: ruangan lalu bergabung sebagai peserta eksternal, jika organisasi penyelenggara rapat mengizinkan tamu. Ini diuji dengan simulasi dan belum pernah dicoba di rapat Teams sungguhan. Jika tidak, Laptop mode meminjamkan kamera, speakerphone, dan TV ruangan ke laptop di meja untuk panggilan itu.";
// Teams through Azure Communication Services: in the same words wherever a table says it, as in English.
const CROOM_TEAMS =
  "Bergabung sebagai peserta eksternal lewat Azure Communication Services, yang disiapkan dan dibayar organisasi Anda sendiri, jika organisasi penyelenggara rapat mengizinkan tamu. Diuji dengan simulasi, belum pernah di rapat Teams sungguhan. Untuk selebihnya, Laptop mode meminjamkan kamera, speakerphone, dan TV ruangan ke laptop di meja.";
const CROOM_TEAMS_WEBEX =
  "Webex: tidak didukung. Teams: bergabung sebagai peserta eksternal lewat Azure Communication Services, yang disiapkan dan dibayar organisasi Anda sendiri, jika organisasi penyelenggara rapat mengizinkan tamu; diuji dengan simulasi, belum pernah di rapat Teams sungguhan. Untuk selebihnya, Laptop mode meminjamkan kamera, speakerphone, dan TV ruangan ke laptop di meja.";

export const COMPARISONS_ID: Comparison[] = [
  // Zoom Rooms
  {
    slug: "croom-vs-zoom-rooms",
    competitor: "zoom-rooms",
    competitorName: "Zoom Rooms",
    competitorUrl: "https://www.zoom.com/en/products/zoom-rooms/",
    title: "Croom vs Zoom Rooms: sebaiknya membeli lisensi Zoom Rooms atau membangun ruangan dengan Raspberry Pi?",
    metaTitle: "Croom vs Zoom Rooms: alternatif open source dibandingkan",
    description:
      "Zoom Rooms dilisensikan per ruangan dan bergabung ke Zoom, Teams, Meet, dan Webex. Croom gratis, berjalan di Raspberry Pi, dan bergabung ke Zoom dan Meet.",
    intro:
      "Zoom Rooms adalah perangkat lunak ruang rapat buatan Zoom sendiri, dilisensikan per ruangan dan dijalankan di perangkat khusus (appliance) Zoom Rooms atau di komputer Windows atau Mac. Croom adalah perangkat lunak open source gratis yang mengubah Raspberry Pi menjadi sistem ruangan untuk Zoom dan Google Meet. Keduanya menjawab kebutuhan yang sama pada skala yang sangat berbeda.",
    verdict:
      "Jika organisasi Anda sehari-hari memakai Zoom dan menginginkan produk komersial dengan perangkat keras bersertifikat yang juga menjangkau rapat Teams, Google Meet, dan Webex, Zoom Rooms adalah pilihan yang lebih aman. Croom cocok untuk tim kecil pengguna Google Workspace yang tidak keberatan menginstal perangkat lunak di Raspberry Pi dan tidak menginginkan lisensi per ruangan. Croom adalah proyek yang masih muda tanpa dukungan vendor, dan rapat Zoom yang diselenggarakan akun lain memerlukan aplikasi Meeting SDK Anda sendiri yang disetujui Zoom lebih dulu.",
    table: [
      {
        criterion: "Apa itu",
        croom: CROOM_WHAT,
        other: "Perangkat lunak ruangan dari Zoom, dijalankan di appliance Zoom Rooms atau di komputer Windows atau Mac, dengan sebuah pengontrol.",
      },
      {
        criterion: "Lisensi dan biaya",
        croom: CROOM_FEE,
        other: "Satu lisensi Zoom Rooms untuk setiap ruangan, ditagih bulanan atau tahunan. Zoom menawarkan uji coba 30 hari.",
        edge: "croom",
      },
      {
        criterion: "Perangkat keras",
        croom: CROOM_HARDWARE,
        other: "Appliance Zoom Rooms, iPad, atau komputer macOS atau Windows. Zoom mencantumkan perangkat keras bersertifikat yang diuji bersama vendor-vendor besar.",
      },
      {
        criterion: "Rapat Zoom",
        croom: CROOM_ZOOM,
        other: "Perangkat lunak ruangan milik Zoom sendiri. Panduan penyiapannya mencantumkan lisensi Zoom Rooms, perangkat yang didukung, dan peran admin sebagai prasyarat.",
        edge: "other",
      },
      {
        criterion: "Rapat Google Meet",
        croom: CROOM_MEET,
        other: "Bergabung lewat pengaturan interoperabilitas Zoom. Artikel Zoom menyatakan ini berfungsi dengan satu kamera, satu mikrofon, dan satu speaker, hanya di layar pertama.",
      },
      {
        criterion: "Rapat Microsoft Teams dan Webex",
        croom: CROOM_TEAMS_WEBEX,
        other: "Paket Zoom Rooms mencantumkan bergabung ke rapat Teams dan Webex. Artikel fiturnya mencantumkan SIP dan telepon untuk keduanya, dan klien web untuk Teams.",
        edge: "other",
      },
      {
        criterion: "Kalender",
        croom: CROOM_CALENDAR,
        other: "Microsoft 365, Exchange, Google Calendar, dan Zoom Calendar.",
        edge: "other",
      },
      {
        criterion: "Papan pintu dan pemesanan",
        croom: "Halaman papan pintu dengan Use now dan Book di papan itu sendiri, dan pemesanan dari layar meja.",
        other: "Layar penjadwalan (scheduling display), dengan jumlah tak terbatas tercantum dalam paket Rooms, ditambah reservasi ruang kerja dan mode kiosk.",
      },
      {
        criterion: "Pengelolaan dan akses",
        croom: CROOM_MANAGEMENT,
        other: "Pengelolaan ruangan terpusat di portal web Zoom, bagi admin yang perannya mencakup Zoom Rooms, dengan pemantauan jarak jauh, pembaruan, dan analitik.",
        edge: "other",
      },
      {
        criterion: "Sertifikasi dan dukungan",
        croom: CROOM_SUPPORT,
        other: "Produk komersial dari Zoom dengan program perangkat keras bersertifikat.",
        edge: "other",
      },
      {
        criterion: "Akun dan server",
        croom: CROOM_SERVERS_CAVEAT,
        other: "Ruangan ditambahkan dan dikelola di portal web Zoom, di bawah akun Zoom Anda.",
      },
    ],
    chooseOther: [
      "Rapat Anda sering diselenggarakan organisasi lain di Zoom, Teams, atau Webex, dan ruangan harus bergabung dari undangan kalender.",
      "Kalender ruangan Anda ada di Microsoft 365 atau Exchange. Croom membaca kotak surat ruangan Microsoft 365 dan memesan di dalamnya, tetapi belum pernah dicoba dengan yang sungguhan.",
      "Anda menginginkan perangkat keras bersertifikat, vendor di belakang produknya, dan pengelolaan terpusat untuk banyak ruangan.",
      NO_SIGN_IN,
      "Tidak ada orang di tim yang mau menginstal dan merawat perangkat lunak di Raspberry Pi.",
    ],
    chooseCroom: [
      "Anda memakai Google Workspace dan rapat Anda ada di Google Meet atau di akun Zoom Anda sendiri.",
      "Anda tidak menginginkan lisensi per ruangan maupun akun vendor untuk sistem ruangan.",
      "Anda ingin membaca dan mengubah perangkat lunak yang menjalankan ruangan Anda. Lisensinya Apache License 2.0.",
      "Anda menginginkan layar meja, papan pintu, dan screensaver TV dari satu sistem kecil, di perangkat keras pilihan Anda.",
      "Ruangan Anda berada di jaringan yang Anda percayai, dan seseorang di tim senang mengerjakan penyiapan semacam ini.",
    ],
    faq: [
      {
        q: "Apakah ruangan Croom adalah Zoom Room?",
        a: "Bukan. Croom bergabung ke rapat Zoom lewat Meeting SDK milik Zoom. Croom bukan perangkat lunak Zoom Rooms, tidak memakai lisensi Zoom Rooms, dan tidak disertifikasi oleh Zoom.",
      },
      {
        q: "Bisakah Croom bergabung ke rapat Zoom yang diselenggarakan perusahaan lain?",
        a: "Tidak begitu saja. Rapat di akun Zoom Anda sendiri berfungsi. Untuk rapat yang diselenggarakan akun lain, organisasi Anda memerlukan aplikasi Meeting SDK sendiri yang disetujui lewat tinjauan Zoom (aplikasi itu boleh tetap unlisted, tidak tercantum untuk umum), satu pengguna Zoom gratis per ruangan, dan sebuah aplikasi Server-to-Server. Jalur itu belum diverifikasi pada rapat sungguhan yang diselenggarakan pihak luar.",
      },
      {
        q: "Apakah Zoom Rooms perlu lisensi untuk setiap ruangan?",
        a: "Panduan penyiapan Zoom menyatakan bahwa untuk memasang Zoom Room secara penuh, akun Anda harus memiliki lisensi Zoom Rooms atau uji coba gratis 30 hari. Halaman produknya menampilkan paket itu ditagih per ruangan, bulanan atau tahunan.",
      },
      {
        q: "Bisakah Zoom Rooms berjalan di Raspberry Pi?",
        a: "Halaman persyaratan Zoom merekomendasikan Windows 11, macOS 12 atau lebih baru, atau appliance berbasis Android untuk komputer ruangan. Halaman yang kami baca tidak menyebut Raspberry Pi. Croom dibuat untuk Raspberry Pi.",
      },
    ],
    sources: [
      { label: "Halaman produk dan paket Zoom Rooms", url: "https://www.zoom.com/en/products/zoom-rooms/" },
      {
        label: "Zoom Support: memulai dengan Zoom Rooms",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0063391",
      },
      {
        label: "Zoom Support: persyaratan sistem Zoom Rooms",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0060469",
      },
      {
        label: "Zoom Support: fitur Zoom Rooms",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0068203",
      },
      {
        label: "Zoom Support: bergabung ke rapat pihak ketiga dari Zoom Room",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0066562",
      },
      {
        label: "Zoom Support: interoperabilitas Zoom Rooms dengan Google Meet",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0058311",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // Google Meet hardware
  {
    slug: "croom-vs-google-meet-hardware",
    competitor: "google-meet-hardware",
    competitorName: "Google Meet hardware",
    competitorUrl: "https://workspace.google.com/products/meet-hardware/",
    title: "Croom vs Google Meet hardware: perlukah lisensi Meet hardware untuk menampilkan Google Meet di TV ruangan?",
    metaTitle: "Croom vs Google Meet hardware: perbandingan yang adil",
    description:
      "Google Meet hardware perlu perangkat mitra dan lisensi tahunan per perangkat. Croom berjalan di Raspberry Pi tanpa biaya. Keduanya perlu Google Workspace.",
    intro:
      "Google Meet hardware adalah sistem ruangan dari Google: perangkat dari mitra seperti Asus, Logitech, Neat, dan HP Poly, masing-masing dengan lisensi Meet hardware. Croom adalah perangkat lunak open source gratis yang menampilkan Google Meet dan Zoom di TV dari sebuah Raspberry Pi. Keduanya ditujukan bagi organisasi pengguna Google Workspace.",
    verdict:
      "Google Meet hardware adalah cara Google sendiri untuk menjalankan Meet di sebuah ruangan. Sistem ini dikelola dari konsol Google Admin, dan juga bergabung ke rapat Zoom, Webex, dan Teams. Croom tidak memerlukan lisensi perangkat dan perangkat keras mitra, tetapi merupakan proyek yang masih muda yang Anda instal dan rawat sendiri, tanpa dukungan vendor. Jika Anda punya lebih dari segelintir ruangan, atau tidak ada orang yang mengurusnya, Meet hardware lebih cocok.",
    table: [
      {
        criterion: "Apa itu",
        croom: CROOM_WHAT,
        other: "Perangkat ruangan dari mitra perangkat keras Google yang menjalankan Google Meet, masing-masing dengan lisensi dari Google.",
      },
      {
        criterion: "Lisensi dan biaya",
        croom: CROOM_FEE,
        other: "Satu lisensi Meet hardware untuk setiap perangkat, dijual untuk masa satu tahun, sebagai tambahan atas langganan Google Workspace.",
        edge: "croom",
      },
      {
        criterion: "Perangkat keras",
        croom: CROOM_HARDWARE,
        other: "Perangkat yang kompatibel dengan Google Meet dari mitra yang disebut Google: Asus, Logitech, Neat, dan HP Poly.",
      },
      {
        criterion: "Google Workspace",
        croom: "Diperlukan untuk Google Meet dan untuk memesan: satu pengguna Google Workspace untuk setiap ruangan, dan satu kalender resource.",
        other: "Wajib. Lisensi ditetapkan dan perangkat dikelola di konsol Google Admin.",
      },
      {
        criterion: "Cara ruangan bergabung ke Google Meet",
        croom: "Dalam keadaan login sebagai pengguna Google Workspace milik ruangan itu sendiri, dari profil browser yang tersimpan tetap, setelah login satu kali.",
        other: "Sebagai perangkat Meet hardware yang terdaftar, dengan kalender yang ditetapkan kepadanya di konsol Admin.",
      },
      {
        criterion: "Rapat Zoom",
        croom: CROOM_ZOOM,
        other: "Interoperabilitas bawaan, aktif secara default, tanpa biaya tambahan. Subtitel (closed captions), mengirim chat, dan layar ganda tidak didukung pada panggilan ini.",
        edge: "other",
      },
      {
        criterion: "Rapat Microsoft Teams dan Webex",
        croom: CROOM_TEAMS_WEBEX,
        other: "Interoperabilitas bawaan untuk Webex dan Teams, aktif secara default. Presentasi lewat HDMI tercantum sebagai tidak didukung pada panggilan Teams.",
        edge: "other",
      },
      {
        criterion: "Kalender dan pemesanan",
        croom: "Google Calendar. Ruangan memesan, membatalkan, dan mengakhiri rapat dari layarnya dan menyimpan salinan lokal untuk saat Google tidak terjangkau.",
        other: "Google Calendar. Sebuah kalender ditetapkan ke setiap perangkat, dan orang menjadwalkan serta bergabung ke rapat lewat Calendar.",
      },
      {
        criterion: "Pengelolaan dan akses",
        croom: CROOM_MANAGEMENT,
        other: "Perangkat didaftarkan, diberi lisensi, dan dikelola dari konsol Google Admin.",
        edge: "other",
      },
      {
        criterion: "Sertifikasi dan dukungan",
        croom: CROOM_SUPPORT,
        other: "Produk komersial Google Workspace, di perangkat dari mitra perangkat keras yang disebut Google.",
        edge: "other",
      },
    ],
    chooseOther: [
      "Anda menginginkan produk ruangan milik Google sendiri, yang didaftarkan dan dikelola di konsol Google Admin.",
      "Ruangan harus bergabung ke rapat Teams atau Webex, atau rapat Zoom yang diselenggarakan organisasi lain.",
      "Anda punya banyak ruangan dan menginginkan satu konsol untuk semuanya.",
      NO_SIGN_IN,
      "Anda lebih suka membeli perangkat jadi daripada merakit dan merawatnya sendiri.",
    ],
    chooseCroom: [
      "Anda punya beberapa ruangan dan tidak menginginkan lisensi tahunan untuk setiap perangkat.",
      "Anda ingin memakai Raspberry Pi serta kamera USB dan speakerphone yang sudah Anda miliki atau bebas Anda pilih.",
      "Anda ingin ruangan memesan, membatalkan, dan mengakhiri rapat dari layar meja dan papan pintu, dengan salinan lokal kalendernya.",
      "Anda juga rapat di akun Zoom Anda sendiri dan ingin ruangan yang sama bergabung ke keduanya.",
      "Anda menginginkan perangkat lunak open source tanpa akun vendor, dan Anda siap merawatnya.",
    ],
    faq: [
      {
        q: "Apakah Google Meet hardware perlu lisensi?",
        a: "Ya. Bantuan Google menyatakan Anda perlu membeli dan menetapkan satu lisensi Meet hardware untuk setiap perangkat, bahwa lisensi dijual untuk masa satu tahun, dan bahwa lisensi itu diwajibkan sebagai tambahan atas langganan Google Workspace Anda.",
      },
      {
        q: "Bisakah Meet hardware bergabung ke rapat Zoom atau Teams?",
        a: "Bantuan Google menyatakan perangkat Meet hardware bisa bergabung ke panggilan Webex, Zoom, dan Microsoft Teams tanpa biaya tambahan, dan bahwa ini aktif secara default. Bantuan itu mencantumkan fitur yang tidak didukung pada panggilan tersebut, seperti subtitel (closed captions) dan mengirim pesan chat.",
      },
      {
        q: "Apakah Croom berfungsi tanpa Google Workspace?",
        a: "Sebagian. Ruangan bergabung ke Zoom dengan kunci sebuah aplikasi Zoom Meeting SDK, dan bisa membaca kalender ruangan Microsoft 365 serta memesan di dalamnya, meskipun itu hanya diuji dengan simulasi. Ruangan juga bergabung ke Jitsi Meet di server yang Anda tentukan, dan itu tidak memerlukan akun Google (bergabung ke Jitsi Meet diuji dengan simulasi dan dengan server yang dihosting sendiri di container, belum di ruangan sungguhan). Bergabung ke Google Meet memerlukan Google: satu pengguna Google Workspace untuk setiap ruangan.",
      },
      {
        q: "Apakah Croom perangkat Google Meet resmi?",
        a: "Bukan. Croom adalah proyek open source independen. Croom bukan Meet hardware, tidak disertifikasi oleh Google, dan tidak punya dukungan vendor atau garansi.",
      },
    ],
    sources: [
      { label: "Google Workspace: Google Meet hardware", url: "https://workspace.google.com/products/meet-hardware/" },
      {
        label: "Bantuan Google Workspace: pengantar Meet hardware",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/introduction-to-meet-hardware",
      },
      {
        label: "Bantuan Google Workspace: membeli lisensi Meet hardware",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/buy-meet-hardware-licenses",
      },
      {
        label: "Bantuan Google Workspace: FAQ interoperabilitas Meet",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/meet-interoperability-faq",
      },
      {
        label: "Bantuan Google Workspace: mengizinkan Meet hardware bergabung ke layanan konferensi video pihak ketiga",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/allow-meet-hardware-to-join-third-party-video-conferencing-services",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // Microsoft Teams Rooms
  {
    slug: "croom-vs-teams-rooms",
    competitor: "teams-rooms",
    competitorName: "Microsoft Teams Rooms",
    competitorUrl: "https://www.microsoft.com/en-us/microsoft-teams/microsoft-teams-rooms",
    title: "Croom vs Microsoft Teams Rooms: bisakah sistem ruangan open source menggantikan Teams Room?",
    metaTitle: "Croom vs Microsoft Teams Rooms: perbandingan yang jujur",
    description:
      "Teams Rooms: perangkat bersertifikat berlisensi, bergabung ke Teams, Zoom, Webex, dan Meet. Croom gratis; Teams-nya hanya diuji dengan simulasi.",
    intro:
      "Microsoft Teams Rooms adalah sistem ruangan Microsoft untuk rapat Teams, dijalankan di perangkat Windows atau Android bersertifikat dengan lisensi Teams Rooms. Croom adalah perangkat lunak open source gratis untuk Raspberry Pi yang bergabung ke Zoom dan Google Meet. Jawaban singkatnya: jika rapat Anda di Teams, Croom saat ini tidak bisa menggantikan Teams Room.",
    verdict:
      "Bagi organisasi pengguna Microsoft 365, Teams Rooms adalah alat yang tepat. Teams Rooms bergabung ke rapat Teams secara native, membaca kalender ruangan Exchange, dan bisa bergabung ke rapat Zoom, Webex, dan Google Meet sebagai tamu. Croom bergabung ke Teams hanya sebagai peserta eksternal lewat Azure Communication Services, belum pernah di rapat sungguhan, dan kalender Microsoft 365-nya, yaitu membaca kotak surat ruangan dan memesan di dalamnya, belum pernah dicoba dengan tenant sungguhan. Croom hanya masuk akal jika organisasinya memakai Google Workspace, rapat di Zoom atau Meet, dan bersedia merawat sendiri sebuah proyek open source yang masih muda.",
    table: [
      {
        criterion: "Apa itu",
        croom: CROOM_WHAT,
        other: "Perangkat lunak ruangan Microsoft untuk Teams, di modul komputasi Windows dengan konsol sentuh, perangkat Android, atau Surface Hub.",
      },
      {
        criterion: "Lisensi dan biaya",
        croom: CROOM_FEE,
        other: "Setiap perangkat rapat bersama memerlukan lisensi Teams Rooms. Basic tersedia tanpa biaya tambahan bersama sistem bersertifikat, untuk hingga 25 ruangan. Pro adalah lisensi berbayar per ruangan, dibayar tahunan.",
      },
      {
        criterion: "Perangkat keras",
        croom: CROOM_HARDWARE,
        other: "Sistem dan periferal Teams Rooms bersertifikat dari mitra perangkat Microsoft. Microsoft menerbitkan daftarnya.",
      },
      {
        criterion: "Rapat Microsoft Teams",
        croom: CROOM_TEAMS,
        other: "Native: bergabung dengan satu sentuhan, bergabung lewat kedekatan (proximity join), dan bergabung dengan ID rapat.",
        edge: "other",
      },
      {
        criterion: "Rapat Zoom",
        croom: CROOM_ZOOM,
        other: "Direct Guest Join dengan Basic atau Pro, hingga 720p di satu layar, atau bergabung lewat SIP dengan Pro dan paket panggilan SIP berbayar.",
      },
      {
        criterion: "Rapat Google Meet",
        croom: CROOM_MEET,
        other: "Direct Guest Join dari kalender atau dengan ID rapat, atau bergabung lewat SIP dengan Pro dan paket panggilan SIP berbayar.",
      },
      {
        criterion: "Rapat Webex",
        croom: "Tidak didukung.",
        other: "Direct Guest Join dari kalender, atau bergabung lewat SIP dengan Pro dan paket panggilan SIP berbayar.",
        edge: "other",
      },
      {
        criterion: "Kalender",
        croom: CROOM_CALENDAR,
        other: "Kotak surat ruangan Exchange Online pada akun resource ruangan. Exchange Server memerlukan konfigurasi hybrid.",
      },
      {
        criterion: "Pengelolaan dan keamanan",
        croom: CROOM_MANAGEMENT,
        other: "Teams admin center dan Pro Management Portal. Secure boot dan Assigned Access dengan kedua lisensi; konfigurasi jarak jauh, analitik, dan Conditional Access dengan Pro.",
        edge: "other",
      },
      {
        criterion: "Sertifikasi dan dukungan",
        croom: CROOM_SUPPORT,
        other: "Teams Devices Certification Program dari Microsoft mencakup desain dan kinerja perangkat keras, termasuk keamanan serta kualitas audio dan video.",
        edge: "other",
      },
      {
        criterion: "Akun dan server",
        croom: CROOM_SERVERS_CAVEAT,
        other: "Perangkat login ke Microsoft 365 dengan akun resource-nya dan memerlukan akses jaringan ke layanan Microsoft.",
      },
    ],
    chooseOther: [
      "Organisasi Anda rapat di Microsoft Teams. Croom bergabung ke rapat Teams hanya sebagai peserta eksternal, lewat layanan yang Anda siapkan sendiri, dan belum pernah dicoba di rapat sungguhan.",
      "Kalender ruangan Anda ada di Exchange atau Microsoft 365. Croom membaca kotak surat ruangan Microsoft 365 dan memesan di dalamnya, tetapi belum pernah dicoba dengan yang sungguhan.",
      "Anda menginginkan perangkat keras bersertifikat dan pengelolaan terpusat, dengan Conditional Access dan analitik perangkat pada lisensi Pro.",
      "Anda punya hingga 25 ruangan dan lisensi Basic mencakup kebutuhan Anda tanpa biaya lisensi tambahan.",
      "Ruangan juga harus bergabung ke rapat Webex, atau rapat Zoom yang diselenggarakan organisasi lain.",
    ],
    chooseCroom: [
      "Organisasi Anda memakai Google Workspace dan rapat di Google Meet atau di akun Zoom Anda sendiri.",
      "Undangan Teams jarang, dan untuk itu mencolokkan laptop ke ruangan lewat Laptop mode bisa diterima.",
      "Anda ingin memakai Raspberry Pi serta kamera USB dan speakerphone pilihan Anda, tanpa lisensi ruangan.",
      "Anda menginginkan perangkat lunak open source yang bisa Anda baca dan ubah, dan Anda siap merawatnya sendiri.",
    ],
    faq: [
      {
        q: "Bisakah Croom bergabung ke rapat Microsoft Teams?",
        a: "Hanya lewat Azure Communication Services, yang disiapkan dan dibayar organisasi Anda sendiri: ruangan lalu bergabung sebagai peserta eksternal, jika organisasi penyelenggara rapat mengizinkan tamu. Ini diuji dengan simulasi dan belum pernah dicoba di rapat Teams sungguhan. Jika tidak, Laptop mode meminjamkan kamera, speakerphone, dan TV ruangan ke laptop di meja, dan memblokir kalender ruangan selama waktu itu.",
      },
      {
        q: "Apakah Teams Rooms Basic gratis?",
        a: "Microsoft menyatakan Teams Rooms Basic menyediakan pengalaman rapat inti tanpa biaya tambahan bagi organisasi yang membeli sistem Teams Rooms bersertifikat, dan bahwa hingga 25 lisensi Basic dapat ditetapkan. Di atas jumlah itu, atau untuk fitur Pro, diperlukan lisensi Teams Rooms Pro.",
      },
      {
        q: "Bisakah Teams Room bergabung ke rapat Zoom atau Google Meet?",
        a: "Ya, menurut dokumentasi Microsoft. Direct Guest Join mencakup Webex, Zoom, dan Google Meet, dengan batasan seperti video 720p, satu layar, dan tanpa berbagi konten lewat HDMI. Jalur SIP tersedia dengan lisensi Pro dan paket panggilan SIP berbayar.",
      },
      {
        q: "Apakah Croom berfungsi dengan kalender Microsoft 365?",
        a: "Sebagian. Ruangan bisa membaca kotak surat ruangan Microsoft 365: ruangan menampilkan pemesanannya dan bergabung ke pemesanan yang punya tautan Zoom atau Google Meet. Ruangan memesan di kalender itu dari layarnya sendiri jika diizinkan menulis ke kotak surat itu. Pemesanan yang hanya punya tautan Teams diikuti jika ruangan bergabung ke Teams, dan selain itu ditampilkan tetapi tidak diikuti. Ini hanya diuji dengan simulasi, belum dengan tenant sungguhan.",
      },
    ],
    sources: [
      {
        label: "Halaman produk Microsoft Teams Rooms",
        url: "https://www.microsoft.com/en-us/microsoft-teams/microsoft-teams-rooms",
      },
      {
        label: "Microsoft Learn: lisensi Microsoft Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/rooms-licensing",
      },
      {
        label: "Microsoft Learn: rapat pihak ketiga di Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/third-party-join",
      },
      {
        label: "Microsoft Learn: sistem dan periferal Teams Rooms bersertifikat",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/certified-hardware",
      },
      {
        label: "Microsoft Learn: membuat dan mengonfigurasi akun resource untuk Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/create-resource-account",
      },
      {
        label: "Microsoft Learn: menyiapkan lingkungan Anda untuk Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/rooms-prep",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // Cisco Room Kit
  {
    slug: "croom-vs-cisco-room-kit",
    competitor: "cisco-room-kit",
    competitorName: "Cisco Room Kit",
    competitorUrl: "https://www.cisco.com/c/en/us/products/collaboration-endpoints/index.html",
    title: "Croom vs Cisco Room Kit: apakah ruangan Raspberry Pi alternatif yang realistis untuk perangkat kolaborasi Cisco?",
    metaTitle: "Croom vs Cisco Room Kit: ruangan open source dibandingkan",
    description:
      "Cisco Room Kit menjalankan RoomOS dan bergabung ke Webex, Teams, Zoom, dan Google Meet. Croom gratis, untuk Raspberry Pi, dan bergabung ke Zoom dan Meet.",
    intro:
      "Perangkat Cisco Room Kit adalah sistem ruangan yang dirancang khusus: codec, kamera, dan pengontrol sentuh yang menjalankan RoomOS dari Cisco dan dikelola dari Control Hub. Croom adalah perangkat lunak open source gratis yang membangun ruangan yang lebih sederhana dari sebuah Raspberry Pi dan kamera USB. Keduanya ditujukan untuk ruangan yang sangat berbeda.",
    verdict:
      "Perangkat Cisco adalah pilihan untuk ruangan yang lebih besar, platform campuran, dan tim IT yang memerlukan pengelolaan terpusat, administrasi terenkripsi, dan garansi. Croom mencukupi untuk ruangan kecil pengguna Google Workspace yang rapat di Zoom atau Google Meet, seharga komponennya dan waktu Anda sendiri. Croom tidak bergabung ke Webex, bergabung ke Teams hanya lewat layanan yang Anda siapkan sendiri dan belum pernah mencobanya di rapat sungguhan, tidak punya dukungan vendor, dan merupakan proyek yang masih muda.",
    table: [
      {
        criterion: "Apa itu",
        croom: CROOM_WHAT,
        other: "Perangkat keras dan perangkat lunak sekaligus: kit berisi codec, kamera, dan pengontrol sentuh Room Navigator, yang menjalankan Cisco RoomOS.",
      },
      {
        criterion: "Lisensi dan biaya",
        croom: CROOM_FEE,
        other: "Pembelian perangkat keras. Lembar data Cisco mencantumkan beberapa opsi perangkat lunak sebagai dipesan terpisah, dan mode login (signed-in) Zoom memerlukan langganan Zoom Rooms.",
      },
      {
        criterion: "Perangkat keras",
        croom: "Raspberry Pi 4 (4 GB) atau Pi 5, atau sebuah PC, yang instalasinya hanya diverifikasi di container. Kamera USB dan speakerphone apa pun. Dibangun dengan Logitech MeetUp.",
        other: "Codec, kamera, dan pengontrol buatan Cisco sendiri. Lembar data Room Kit EQ menggambarkan kamera multi-lensa dan unit komputasi untuk ruangan besar.",
      },
      {
        criterion: "Rapat Webex",
        croom: CROOM_LAPTOP,
        other: "Native, dengan enkripsi end-to-end untuk panggilan dan rapat di Webex yang tercantum dalam lembar data.",
        edge: "other",
      },
      {
        criterion: "Rapat Microsoft Teams",
        croom: CROOM_TEAMS,
        other: "Bergabung lewat WebRTC atau integrasi video Cisco (CVI) setelah diaktifkan di Control Hub. Beberapa model bisa menjalankan Microsoft Teams Rooms itu sendiri.",
        edge: "other",
      },
      {
        criterion: "Rapat Zoom",
        croom: CROOM_ZOOM,
        other: "Empat cara, menurut bantuan Cisco: SIP, Conference Room Connector milik Zoom, mode tamu, atau mode login dengan langganan Zoom Rooms, pada model yang didukung.",
        edge: "other",
      },
      {
        criterion: "Rapat Google Meet",
        croom: CROOM_MEET,
        other: "Bergabung lewat WebRTC setelah diaktifkan di Control Hub. Bergabung dengan satu tombol memerlukan Hybrid Calendar dari Cisco dengan Google atau Microsoft 365.",
      },
      {
        criterion: "Kalender",
        croom: CROOM_CALENDAR,
        other: "Google Calendar, Microsoft Exchange, atau Office 365, lewat Hybrid Calendar dari Cisco.",
        edge: "other",
      },
      {
        criterion: "Tempat perangkat terdaftar",
        croom: `Tidak di mana pun. ${CROOM_SERVERS_CAVEAT}`,
        other: "Ke cloud Webex, atau secara on-premises ke Cisco Unified Communications Manager.",
      },
      {
        criterion: "Pengelolaan dan keamanan",
        croom: CROOM_MANAGEMENT,
        other: "Control Hub untuk provisioning, pemantauan, dan analitik. Administrasi lewat HTTPS dan SSH, serta media terenkripsi, menurut lembar data.",
        edge: "other",
      },
      {
        criterion: "Garansi dan dukungan",
        croom: CROOM_SUPPORT,
        other: "Garansi terbatas satu tahun pada kit yang lembar datanya kami baca, dan Cisco Support.",
        edge: "other",
      },
    ],
    chooseOther: [
      "Anda rapat di Webex atau Microsoft Teams. Croom tidak bergabung ke Webex, dan bergabung ke Teams belum pernah dicoba di rapat sungguhan.",
      "Anda sedang melengkapi ruangan besar dan menginginkan kamera, audio, dan pengontrol yang direkayasa sebagai satu sistem.",
      "IT mewajibkan administrasi terenkripsi dan pengelolaan terpusat untuk setiap ruangan.",
      "Anda memerlukan garansi dan organisasi dukungan vendor di belakang ruangan.",
      "Anda menginginkan pilihan untuk mendaftarkan perangkat secara on-premises, bukan di cloud.",
    ],
    chooseCroom: [
      "Anda punya ruangan kecil dan anggaran kecil, dan Raspberry Pi dengan kamera USB dan speakerphone sudah cukup.",
      "Organisasi Anda memakai Google Workspace dan rapat di Google Meet atau di akun Zoom Anda sendiri.",
      "Anda menginginkan perangkat lunak open source tanpa biaya lisensi dan tanpa akun vendor.",
      "Ruangan Anda berada di jaringan yang Anda percayai, dan seseorang di tim bisa menginstal dan merawat sistemnya.",
    ],
    faq: [
      {
        q: "Bisakah Croom bergabung ke rapat Webex?",
        a: "Tidak. Webex tidak didukung. Laptop mode meminjamkan kamera, speakerphone, dan TV ruangan ke laptop di meja, sehingga seseorang bisa menjalankan panggilan Webex dari komputernya sendiri.",
      },
      {
        q: "Apakah perangkat Cisco Room Kit memerlukan cloud Webex?",
        a: "Tidak harus. Lembar data Room Kit EQ dari Cisco menyatakan perangkat itu bisa terdaftar secara on-premises atau di cloud Webex, dan mencantumkan pendaftaran native di Cisco Unified Communications Manager.",
      },
      {
        q: "Bisakah perangkat ruangan Cisco bergabung ke rapat Zoom dan Google Meet?",
        a: "Ya, menurut halaman bantuan Cisco. Bergabung ke Google Meet dilakukan lewat WebRTC setelah diaktifkan di Control Hub. Bergabung ke Zoom bisa lewat SIP, lewat Conference Room Connector milik Zoom, atau dalam mode tamu atau mode login pada model yang didukung.",
      },
      {
        q: "Apakah ruangan Croom seaman perangkat Cisco?",
        a: "Tidak. Lembar data Cisco mencantumkan administrasi lewat HTTPS dan SSH serta media terenkripsi. Halaman ruangan Croom terbuka di jaringan lokal tanpa login, hanya Settings yang dilindungi PIN, sehingga siapa pun yang bisa menjangkau perangkat dapat mengendalikan rapat. Croom juga menyajikannya lewat HTTPS, dengan sertifikat dari otoritas sertifikat milik ruangan itu sendiri, yang harus diatur agar dipercayai setiap layar, dan hal itu belum dicoba pada perangkat sungguhan. Tempatkan ruangan Croom di jaringan yang Anda percayai.",
      },
    ],
    sources: [
      {
        label: "Cisco: endpoint kolaborasi",
        url: "https://www.cisco.com/c/en/us/products/collaboration-endpoints/index.html",
      },
      {
        label: "Lembar data Cisco Room Kit EQ",
        url: "https://www.cisco.com/c/en/us/products/collateral/collaboration-endpoints/spark-room-kit-series/room-kit-eq-ds.html",
      },
      {
        label: "Lembar data Cisco Room Kit Pro G2",
        url: "https://www.cisco.com/c/en/us/products/collateral/collaboration-endpoints/webex-room-series/room-kit-pro-g2-ds.html",
      },
      {
        label: "Webex Help: mengaktifkan WebRTC dan CVI untuk bergabung ke rapat Microsoft Teams dari Board, Desk, dan Room Series",
        url: "https://help.webex.com/en-us/article/nsx4cpe/Enable-WebRTC-to-Join-a-Microsoft-Teams-Meeting-from-Webex-Boards,-Room-Devices,-and-Desk-Pros",
      },
      {
        label: "Webex Help: mengaktifkan WebRTC untuk bergabung ke rapat Google Meet di Board, Desk, dan Room Series",
        url: "https://help.webex.com/en-us/article/egg1su/Enable-WebRTC-to-Join-Google-Meet-Meetings-on-Board-Desk-and-Room-Series",
      },
      {
        label: "Webex Help: mengaktifkan rapat Zoom di Board, Desk, dan Room Series",
        url: "https://help.webex.com/en-us/article/zai3j4/Enable-Zoom-Meetings-on-Board,-Desk,-and-Room-Series",
      },
      {
        label: "Webex Help: pengantar Zoom Rooms di perangkat Cisco",
        url: "https://help.webex.com/en-us/article/f6f0vb",
      },
      {
        label: "Webex Help: perangkat kolaborasi video Cisco dengan Microsoft Teams Rooms",
        url: "https://help.webex.com/article/n6o6xep/Cisco-video-collaboration-devices-with-Microsoft-Teams-Rooms",
      },
      {
        label: "Webex Help: menambahkan perangkat dan layanan bersama ke sebuah workspace",
        url: "https://help.webex.com/article/1mqb9cb/Add-Shared-Devices-and-Services-to-a-Workspace",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // Neat
  {
    slug: "croom-vs-neat",
    competitor: "neat",
    competitorName: "Neat",
    competitorUrl: "https://neat.no/",
    title: "Croom vs Neat: sebaiknya membeli Neat Bar atau membangun ruangan sendiri?",
    metaTitle: "Croom vs Neat Bar: beli perangkat atau bangun ruangan?",
    description:
      "Perangkat Neat menjalankan Zoom Rooms, Teams Rooms, atau Google Meet dengan lisensi platform itu. Croom adalah perangkat lunak gratis untuk Raspberry Pi.",
    intro:
      "Neat membuat perangkat ruang rapat, seperti Neat Bar, yang bersertifikat untuk Zoom, Microsoft Teams, dan Google Meet. Croom adalah perangkat lunak open source gratis yang membangun ruangan dari sebuah Raspberry Pi dan kamera USB pilihan Anda. Yang satu perangkat jadi; yang lain proyek yang Anda jalankan sendiri.",
    verdict:
      "Perangkat Neat adalah jalur yang lebih sederhana jika Anda menginginkan produk jadi bergaransi yang menjalankan perangkat lunak ruangan milik platform Anda sendiri, termasuk Microsoft Teams. Croom tidak punya biaya lisensi dan membiarkan Anda memilih setiap komponen, tetapi Anda yang merakit dan merawatnya, dan Croom hanya bergabung ke Zoom, Google Meet, Jitsi Meet di server yang Anda tentukan (bergabung ke Jitsi Meet diuji dengan simulasi dan dengan server yang dihosting sendiri di container, belum di ruangan sungguhan), dan Teams lewat layanan yang Anda siapkan sendiri (hanya diuji dengan simulasi). Croom adalah proyek yang masih muda tanpa dukungan vendor, jadi cocok untuk tim yang suka mengutak-atik, bukan tim yang ingin lupa bahwa ruangannya ada.",
    table: [
      {
        criterion: "Apa itu",
        croom: CROOM_WHAT,
        other: "Perangkat keras: video bar, board, dan pengontrol sentuh yang menjalankan perangkat lunak ruangan milik sebuah platform rapat.",
      },
      {
        criterion: "Lisensi dan biaya",
        croom: CROOM_FEE,
        other: "Pembelian perangkat keras, ditambah lisensi platform: lisensi Zoom Rooms, Teams Rooms Basic atau Pro, atau lisensi Google Meet hardware. Neat Open tidak memerlukan langganan berbayar.",
      },
      {
        criterion: "Perangkat keras",
        croom: "Komponen pilihan Anda: Raspberry Pi 4 (4 GB) atau Pi 5, atau sebuah PC, yang instalasinya hanya diverifikasi di container. Kamera USB dan speakerphone apa pun, layar HDMI apa pun.",
        other: "Perangkat buatan Neat sendiri. Neat Bar digambarkan sebagai perangkat ruang rapat untuk ruang berukuran kecil hingga sedang.",
      },
      {
        criterion: "Platform rapat",
        croom: CROOM_PLATFORMS,
        other: "Bersertifikat untuk Google Meet, Microsoft Teams, dan Zoom, ditambah Neat Open untuk penggunaan tanpa satu platform video tertentu.",
        edge: "other",
      },
      {
        criterion: "Rapat Microsoft Teams",
        croom: CROOM_TEAMS,
        other: "Halaman Neat Bar mencantumkan Microsoft Teams Rooms di Android sebagai platform native.",
        edge: "other",
      },
      {
        criterion: "Memakai laptop Anda sendiri",
        croom: "Laptop mode, lewat switch USB dan relay di perangkat ruangan. Laptop mode memblokir kalender ruangan selama waktu itu.",
        other: "Mode BYOD lewat USB, dan Neat Open, yang memungkinkan seseorang menjalankan rapat dari laptop dengan kamera dan audio perangkat.",
      },
      {
        criterion: "Pengontrol meja dan layar pintu",
        croom: "Layar meja dan papan pintu yang disajikan perangkat ruangan, di Pi kedua, tablet, atau panel dinding.",
        other: "Neat Pad, pengontrol sentuh khusus yang juga berfungsi sebagai layar ketersediaan ruangan.",
      },
      {
        criterion: "Pengelolaan dan akses",
        croom: CROOM_MANAGEMENT,
        other: "Neat Pulse, layanan pengelolaan cloud: pembaruan otomatis, kontrol jarak jauh, dan log audit pada paket Starter gratis; single sign-on dan akses API pada paket berbayar.",
        edge: "other",
      },
      {
        criterion: "Garansi dan dukungan",
        croom: CROOM_SUPPORT,
        other: "Garansi satu tahun tercantum menyertai pembelian di halaman Neat Bar. Paket Neat Pulse berbayar menambah dukungan prioritas dan, pada Pro, perpanjangan garansi dan penggantian perangkat keras lebih dulu (advance replacement).",
        edge: "other",
      },
      {
        criterion: "Akun dan server",
        croom: CROOM_SERVERS,
        other: "Neat Open dikonfigurasi lewat Neat Pulse. Perangkat Zoom, Teams, dan Google Meet memakai lisensi dan alat admin platform tersebut.",
      },
    ],
    chooseOther: [
      "Anda menginginkan perangkat jadi bergaransi, bukan sekumpulan komponen.",
      "Organisasi Anda rapat di Microsoft Teams dan menginginkan perangkat Teams Rooms.",
      "Anda menginginkan perangkat lunak ruangan bersertifikat milik platform Anda sendiri, beserta alat adminnya.",
      "Anda menginginkan pengelolaan cloud dengan log audit, dan single sign-on pada paket berbayar.",
      "Tidak ada orang di tim yang punya waktu untuk merakit, menginstal, dan merawat sistem ruangan.",
    ],
    chooseCroom: [
      "Anda ingin memilih dan memakai ulang komponen Anda sendiri: Raspberry Pi, kamera USB dan speakerphone, TV yang sudah terpasang di dinding.",
      "Anda tidak menginginkan lisensi ruangan dari platform mana pun maupun akun vendor untuk sistem ruangan.",
      "Organisasi Anda memakai Google Workspace dan rapat di Google Meet atau di akun Zoom Anda sendiri.",
      "Anda menginginkan perangkat lunak open source yang bisa Anda baca dan ubah.",
      "Ruangan Anda berada di jaringan yang Anda percayai, dan Anda menerima proyek yang masih muda tanpa dukungan vendor.",
    ],
    faq: [
      {
        q: "Apakah Neat Bar perlu langganan?",
        a: "Halaman Neat menyatakan perangkatnya memerlukan lisensi dari platform rapat, yang dibeli terpisah dari Zoom atau Microsoft, atau lisensi Google Meet hardware untuk Google Meet. Neat Pulse Starter gratis, dan Neat menyatakan Neat Open tidak memerlukan langganan berbayar.",
      },
      {
        q: "Apakah Croom bersertifikat untuk Zoom atau Google Meet?",
        a: "Tidak. Croom adalah proyek open source independen. Croom bergabung ke Zoom lewat Meeting SDK milik Zoom dan ke Google Meet sebagai pengguna Google Workspace yang sudah login, tanpa sertifikasi apa pun dari kedua perusahaan itu.",
      },
      {
        q: "Bagaimana Croom diinstal?",
        a: "Dari terminal di komputer ruangan: satu perintah, lalu restart. TV lalu menampilkan alamat halaman ruangan, dan sisanya dikerjakan dari ponsel atau layar meja, dilindungi PIN. Jika terminal terdengar asing, perangkat jadi adalah jalur yang lebih baik.",
      },
      {
        q: "Bisakah Croom bergabung ke rapat Microsoft Teams seperti perangkat Neat yang menjalankan Teams Rooms?",
        a: NO_TEAMS_ANSWER,
      },
    ],
    sources: [
      { label: "Neat: beranda dan jajaran perangkat", url: "https://neat.no/" },
      { label: "Halaman produk Neat Bar", url: "https://neat.no/bar/" },
      { label: "Paket Neat Pulse", url: "https://neat.no/pulse/" },
      {
        label: "Panduan lisensi Neat untuk platform khusus",
        url: "https://neat.no/resources/platform-licensing/",
      },
      { label: "Neat untuk Google Meet", url: "https://neat.no/google-meet/" },
      { label: "Neat Support: ringkasan Neat Open", url: "https://support.neat.no/article/neat-open-overview/" },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ───────────────────────── Logitech Rally Bar ─────────────────────────
  // The four comparisons from here on were read on 2026-11-29: their dates are written out, not CHECKED.
  {
    slug: "croom-vs-logitech-rally-bar",
    competitor: "logitech-rally-bar",
    competitorName: "Logitech Rally Bar",
    competitorUrl: "https://www.logitech.com/en-us/business/shop/p/rally-bar-2",
    title: "Croom vs Logitech Rally Bar: sebaiknya membeli video bar atau membangun ruangan dengan Raspberry Pi?",
    metaTitle: "Croom vs Logitech Rally Bar: video bar atau Raspberry Pi?",
    description:
      "Video bar Logitech Rally Bar bersertifikat untuk Microsoft Teams, Zoom, dan Google Meet. Croom gratis, untuk Raspberry Pi, dan bergabung ke Zoom dan Meet.",
    intro:
      "Keluarga Rally Bar dari Logitech adalah jajaran video bar all-in-one: Rally Bar Huddle untuk huddle room dan ruangan kecil, Rally Bar dan Rally Bar 2 untuk ruangan sedang hingga besar. Logitech menyebut CollabOS sebagai sistem operasi pemersatu untuk perangkat-perangkatnya. Croom adalah perangkat lunak open source gratis yang membangun ruangan dari sebuah Raspberry Pi serta kamera USB dan speakerphone pilihan Anda.",
    verdict:
      "Rally Bar adalah jalur yang lebih sederhana jika Anda menginginkan satu perangkat jadi, dengan kamera, mikrofon, dan speaker terpasang di dalamnya, yang bersertifikat untuk Microsoft Teams, Zoom, dan Google Meet serta disertai garansi dua tahun dan pengelolaan cloud. Croom tidak punya biaya lisensi dan berjalan di komponen pilihan Anda, tetapi Anda yang menginstal dan merawatnya, dan Croom hanya bergabung ke Zoom, Google Meet, Jitsi Meet di server yang Anda tentukan (bergabung ke Jitsi Meet diuji dengan simulasi dan dengan server yang dihosting sendiri di container, belum di ruangan sungguhan), dan Teams lewat layanan yang Anda siapkan sendiri (hanya diuji dengan simulasi). Croom adalah proyek yang masih muda tanpa dukungan vendor, jadi cocok untuk tim yang suka mengutak-atik, bukan tim yang ingin lupa bahwa ruangannya ada.",
    table: [
      {
        criterion: "Apa itu",
        croom: CROOM_WHAT,
        other: "Perangkat keras: video bar all-in-one dengan kamera, mikrofon, dan speaker. Logitech menyebut CollabOS sebagai sistem operasi pemersatu untuk perangkat-perangkatnya.",
      },
      {
        criterion: "Lisensi dan biaya",
        croom: CROOM_FEE,
        other: "Pembelian perangkat keras. Logitech menyatakan lisensi platform diperlukan saat Rally Bar Huddle disiapkan dengan Microsoft Teams Rooms, Zoom Rooms, atau Google Meet, dan tidak diperlukan dalam mode BYOD.",
      },
      {
        criterion: "Perangkat keras",
        croom: "Raspberry Pi 4 (4 GB) atau Pi 5, atau sebuah PC, yang instalasinya hanya diverifikasi di container. Kamera USB dan speakerphone apa pun. Dibangun dengan Logitech MeetUp.",
        other: "Bar buatan Logitech sendiri: Rally Bar Huddle untuk huddle room dan ruangan kecil, Rally Bar dan Rally Bar 2 untuk ruangan sedang hingga besar.",
      },
      {
        criterion: "Platform rapat",
        croom: CROOM_PLATFORMS,
        other: "Halaman Rally Bar 2 menyatakan perangkat itu bersertifikat untuk dipakai dengan Microsoft Teams, Zoom, dan Google Meet.",
        edge: "other",
      },
      {
        criterion: "Rapat Microsoft Teams",
        croom: CROOM_TEAMS,
        other: "Halaman Rally Bar 2 mencantumkan Microsoft Teams Rooms di antara platformnya. Bar itu disiapkan sebagai sistem ruangan berbasis PC atau berbasis Android.",
        edge: "other",
      },
      {
        criterion: "Memakai laptop Anda sendiri",
        croom: CROOM_OWN_LAPTOP,
        other: "Mode BYOD di Rally Bar 2. Rally Bar Huddle tersambung ke PC ruangan atau ke laptop sebagai kamera, mikrofon, dan speakernya.",
      },
      {
        criterion: "Pengontrol meja dan layar pintu",
        croom: CROOM_TABLE_DOOR,
        other: "Tap IP, sebuah pengontrol sentuh, dan Tap Scheduler, panel penjadwalan dengan lampu LED berwarna yang menunjukkan ketersediaan dari kejauhan.",
      },
      {
        criterion: "Pengelolaan dan akses",
        croom: CROOM_MANAGEMENT,
        other: "Logitech Sync, sebuah platform cloud. Pemantauan, pengaturan, dan pembaruan ada dalam paket yang sudah termasuk dalam pembelian; akses jarak jauh ke layar perangkat dan peringatan lewat email memerlukan paket layanan berbayar.",
        edge: "other",
      },
      {
        criterion: "Garansi dan dukungan",
        croom: CROOM_SUPPORT,
        other: "Garansi standar dua tahun dan dukungan help desk pada jam kerja. Paket layanan Select, yang dibayar per ruangan dan per tahun, menambah dukungan 24/7 dan penggantian pada hari kerja berikutnya bila memungkinkan.",
        edge: "other",
      },
      {
        criterion: "Akun dan server",
        croom: CROOM_SERVERS,
        other: "Perangkat dikelola dari Logitech Sync, sebuah platform cloud. Logitech menyatakan Rally Bar Huddle yang disiapkan dengan Teams Rooms, Zoom Rooms, atau Google Meet juga memerlukan lisensi platform tersebut.",
      },
    ],
    chooseOther: [
      "Anda menginginkan satu perangkat jadi dengan kamera, mikrofon, dan speaker terpasang di dalamnya, bukan sekumpulan komponen.",
      "Organisasi Anda rapat di Microsoft Teams dan menginginkan perangkat Teams Rooms.",
      "Anda menginginkan perangkat lunak ruangan bersertifikat milik platform Anda sendiri, di perangkat keras bergaransi dua tahun.",
      "Anda menginginkan pengelolaan cloud, dan paket layanan berbayar dengan dukungan sepanjang waktu.",
      NO_SIGN_IN,
    ],
    chooseCroom: [
      "Anda sudah punya kamera USB dan speakerphone, misalnya Logitech MeetUp, dan ingin menaruh Raspberry Pi di belakangnya.",
      NO_ROOM_LICENSE,
      ON_GOOGLE_WORKSPACE,
      "Anda menginginkan perangkat lunak open source yang bisa Anda baca dan ubah.",
      TRUSTED_NETWORK,
    ],
    faq: [
      {
        q: "Apakah Logitech Rally Bar perlu lisensi?",
        a: "Halaman Rally Bar Huddle dari Logitech menyatakan lisensi platform diperlukan saat bar itu dikonfigurasi dengan layanan konferensi video pihak ketiga, seperti Microsoft Teams Rooms, Zoom Rooms, atau Google Meet, dan bahwa tidak diperlukan lisensi tambahan dalam mode BYOD. Paket dasar Logitech Sync sudah termasuk dalam pembelian.",
      },
      {
        q: "Bisakah Croom memakai kamera Logitech?",
        a: "Bisa, lewat USB. Croom dibangun dengan Logitech MeetUp, dan kamera USB dan speakerphone apa pun bisa bergabung ke rapat. Croom tidak berjalan di Rally Bar: Croom berjalan di Raspberry Pi atau PC di samping kamera. Rally Bar yang dipakai sebagai kamera USB belum pernah dicoba dengan Croom.",
      },
      {
        q: "Apa itu CollabOS?",
        a: "Logitech menyebut CollabOS sebagai sistem operasi pemersatu untuk perangkat-perangkatnya. Halamannya menyatakan CollabOS menyatukan video, audio, panel sentuh, dan sensor, dan menamai pembingkaian dan peredam bisingnya RightSight 2 dan RightSound 2. Croom tidak punya padanan untuk itu: kamera dibingkai dengan preset dari layar meja, dan pembingkaian otomatisnya hanya diuji dengan simulasi.",
      },
      {
        q: "Bisakah Croom bergabung ke rapat Microsoft Teams seperti Rally Bar yang menjalankan Teams Rooms?",
        a: NO_TEAMS_ANSWER,
      },
    ],
    sources: [
      { label: "Logitech Rally Bar 2 product page", url: "https://www.logitech.com/en-us/business/shop/p/rally-bar-2" },
      { label: "Logitech Rally Bar product page", url: "https://www.logitech.com/en-us/business/shop/p/rallybar" },
      { label: "Logitech Rally Bar Huddle product page", url: "https://www.logitech.com/en-us/business/shop/p/rallybarhuddle" },
      { label: "Logitech CollabOS", url: "https://www.logitech.com/en-us/business/video-collaboration/collabos" },
      { label: "Logitech Sync and its service plans", url: "https://www.logitech.com/en-us/business/video-collaboration/logitech-sync" },
      {
        label: "Logitech Select service plan",
        url: "https://www.logitech.com/en-us/products/video-conferencing/room-solutions/select-comprehensive-service-plan.html",
      },
      { label: "Logitech Tap Scheduler product page", url: "https://www.logitech.com/en-us/business/shop/p/tap-scheduler" },
      { label: "Logitech extended warranty", url: "https://www.logitech.com/en-us/business/video-collaboration/extended-warranty" },
    ],
    checked: "2026-11-29",
    updated: "2026-11-30",
  },

  // ─────────────────────────── Poly Studio X (HP) ───────────────────────────
  {
    slug: "croom-vs-poly-studio-x",
    competitor: "poly-studio-x",
    competitorName: "Poly Studio X",
    competitorUrl: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one.html",
    title: "Croom vs Poly Studio X: apakah ruangan Raspberry Pi alternatif yang layak untuk video bar HP?",
    metaTitle: "Croom vs Poly Studio X: ruangan open source dibandingkan",
    description:
      "Video bar HP Poly Studio X punya aplikasi Teams, Zoom, dan Google Meet bawaan, dengan lisensi penyedia itu. Croom gratis dan bergabung ke Zoom dan Meet.",
    intro:
      "Poly Studio X adalah keluarga video bar all-in-one dari HP: Studio X32 untuk ruangan kecil, X52 untuk ruangan sedang, dan X72 untuk ruangan besar, masing-masing dengan kamera, mikrofon, speaker, dan aplikasi video bawaan. Croom adalah perangkat lunak open source gratis yang membangun ruangan dari sebuah Raspberry Pi serta kamera USB dan speakerphone pilihan Anda.",
    verdict:
      "Bar Poly Studio X adalah pilihan yang lebih baik jika Anda menginginkan perangkat jadi yang bersertifikat untuk Microsoft Teams, Zoom, dan Google Meet, dengan pengelolaan cloud dan paket dukungan vendor di belakangnya. Croom tidak punya biaya lisensi dan berjalan di komponen pilihan Anda, tetapi Anda yang menginstal dan merawatnya, dan Croom hanya bergabung ke Zoom, Google Meet, Jitsi Meet di server yang Anda tentukan (bergabung ke Jitsi Meet diuji dengan simulasi dan dengan server yang dihosting sendiri di container, belum di ruangan sungguhan), dan Teams lewat layanan yang Anda siapkan sendiri (hanya diuji dengan simulasi). Croom adalah proyek yang masih muda tanpa dukungan vendor, dan rapat Zoom yang diselenggarakan akun lain memerlukan aplikasi Meeting SDK Anda sendiri yang disetujui Zoom lebih dulu.",
    table: [
      {
        criterion: "Apa itu",
        croom: CROOM_WHAT,
        other: "Perangkat keras: video bar all-in-one dari HP, dengan nama Poly, berisi kamera, mikrofon, speaker, dan aplikasi video bawaan.",
      },
      {
        criterion: "Lisensi dan biaya",
        croom: CROOM_FEE,
        other: "Pembelian perangkat keras. Panduan HP menyatakan mode penyedia seperti Teams Rooms, Zoom Rooms, atau Google Meet memerlukan akun dan lisensi sesuai persyaratan penyedianya.",
      },
      {
        criterion: "Perangkat keras",
        croom: CROOM_HARDWARE,
        other: "Bar buatan HP sendiri: Studio X32 untuk huddle room atau ruangan kecil, X52 untuk ruangan sedang, dan X72 untuk ruangan besar, dengan pengontrol sentuh TC8 atau TC10.",
      },
      {
        criterion: "Platform rapat",
        croom: CROOM_PLATFORMS,
        other: "Halaman setiap bar mencantumkannya sebagai bersertifikat untuk Microsoft Teams, Zoom, dan Google Meet. Panduan HP juga menyebut Dialpad, GoToRoom, RingCentral Rooms, dan Tencent, tidak semuanya di setiap sistem.",
        edge: "other",
      },
      {
        criterion: "Rapat Microsoft Teams",
        croom: CROOM_TEAMS,
        other: "Microsoft Teams Rooms adalah salah satu mode penyedia dalam panduan HP.",
        edge: "other",
      },
      {
        criterion: "Panggilan SIP dan H.323",
        croom: "Tidak didukung.",
        other: "Poly Video Mode, mode bawaannya, menawarkan konferensi video berbasis standar lewat SIP dan H.323.",
        edge: "other",
      },
      {
        criterion: "Memakai laptop Anda sendiri",
        croom: CROOM_OWN_LAPTOP,
        other: "Poly Device Mode: laptop yang tersambung lewat USB memakai bar sebagai kamera, mikrofon, dan speaker eksternalnya.",
      },
      {
        criterion: "Pengontrol meja dan layar pintu",
        croom: CROOM_TABLE_DOOR,
        other: "Pengontrol sentuh TC10. Jika dipasangkan dengan sistem video, pengontrol ini mengendalikan ruangan; jika berdiri sendiri di luar ruangan, pengontrol ini menjalankan Zoom Rooms Scheduler atau panel Microsoft Teams.",
      },
      {
        criterion: "Pengelolaan dan akses",
        croom: CROOM_MANAGEMENT,
        other: "HP Poly Lens, sebuah layanan cloud: inventaris, pemantauan, pemecahan masalah, dan pembaruan perangkat lunak untuk perangkat HP Poly dari satu tempat, dengan single sign-on.",
        edge: "other",
      },
      {
        criterion: "Garansi dan dukungan",
        croom: CROOM_SUPPORT,
        other: "HP menjual dukungan HP Poly+, dengan dukungan teknis 24x7 dan penggantian perangkat keras lebih dulu (advance replacement). Halaman yang kami baca tidak menyebutkan lama garansi.",
        edge: "other",
      },
      {
        criterion: "Akun dan server",
        croom: CROOM_SERVERS,
        other: "Sistem terdaftar ke HP Poly Lens di cloud. Untuk Google Meet, menurut panduan HP, sistem didaftarkan di portal admin Google Workspace.",
      },
    ],
    chooseOther: [
      "Anda menginginkan video bar jadi yang ukurannya sesuai dengan ruangan, bukan sekumpulan komponen.",
      "Organisasi Anda rapat di Microsoft Teams, atau ruangan harus melakukan panggilan SIP atau H.323.",
      "Anda menginginkan perangkat lunak ruangan bersertifikat milik platform Anda sendiri, beserta alat adminnya.",
      "Anda menginginkan pengelolaan cloud untuk setiap perangkat, dan paket dukungan vendor dengan penggantian perangkat keras.",
      "Tidak ada orang di tim yang punya waktu untuk merakit, menginstal, dan merawat sistem ruangan.",
    ],
    chooseCroom: [
      "Anda punya ruangan kecil, dan Raspberry Pi dengan kamera USB dan speakerphone sudah cukup.",
      ON_GOOGLE_WORKSPACE,
      NO_ROOM_LICENSE,
      OPEN_SOURCE_AND_MAINTAIN,
    ],
    faq: [
      {
        q: "Apakah Poly Studio X perlu lisensi?",
        a: "Panduan Poly Partner Mode dari HP menyatakan bahwa untuk memakai sistem dalam mode penyedia pihak ketiga, seperti Teams Rooms, Zoom Rooms, atau Google Meet, Anda harus memiliki akun dan lisensi sesuai persyaratan penyedianya. Untuk Google Meet, panduan itu menyatakan Anda memerlukan akun Google Workspace dengan lisensi Google Meet. Secara bawaan sistem diatur ke Poly Video Mode.",
      },
      {
        q: "Bisakah Poly Studio X bergabung ke Zoom, Teams, dan Google Meet?",
        a: "Halaman setiap Studio X mencantumkan bar itu sebagai bersertifikat untuk Microsoft Teams, Zoom, dan Google Meet, dan halaman Studio X32 menyatakan aplikasi video cloud sudah terpasang di dalamnya, tanpa memerlukan PC atau gateway terpisah. Panduan HP menjelaskan bahwa satu penyedia dipilih saat penyiapan dan bisa diganti nanti di antarmuka web sistem, lalu sistem melakukan restart.",
      },
      {
        q: NOT_CERTIFIED_QUESTION,
        a: NOT_CERTIFIED_ANSWER,
      },
      {
        q: "Bisakah Croom melakukan panggilan SIP atau H.323?",
        a: "Tidak. Croom hanya bergabung ke rapat Zoom dan Google Meet, serta ke Jitsi Meet di server yang Anda tentukan (bergabung ke Jitsi Meet diuji dengan simulasi dan dengan server yang dihosting sendiri di container, belum di ruangan sungguhan), serta ke Microsoft Teams melalui Azure Communication Services yang Anda siapkan (baru diuji dengan simulasi). Untuk panggilan lain, Laptop mode meminjamkan kamera, speakerphone, dan TV ruangan ke laptop di meja, di ruangan yang dilengkapi switch USB-nya.",
      },
    ],
    sources: [
      { label: "HP Poly: all-in-one video bars", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one.html" },
      { label: "HP Poly Studio X32", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one/studio-x32.html" },
      { label: "Poly Studio X52", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one/studio-x52.html" },
      { label: "HP Poly Studio X72", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one/studio-x72.html" },
      { label: "HP Poly Lens", url: "https://www.hp.com/us-en/poly/software-and-services/software/poly-lens.html" },
      { label: "HP Poly: software and services", url: "https://www.hp.com/us-en/poly/software-and-services.html" },
      {
        label: "HP: Poly Partner Mode Administrator Guide 4.7.0 (PDF)",
        url: "https://kaas.hpcloud.hp.com/pdf-public/pdf_12912761_en-US-1.pdf",
      },
      {
        label: "HP: Poly Video Mode Administrator Guide 4.7.0 (PDF)",
        url: "https://kaas.hpcloud.hp.com/pdf-public/pdf_12832044_en-US-1.pdf",
      },
      { label: "HP: Poly TC10 Admin Guide 6.5.0 (PDF)", url: "https://kaas.hpcloud.hp.com/pdf-public/pdf_8515095_en-US-1.pdf" },
    ],
    checked: "2026-11-29",
    updated: "2026-11-30",
  },

  // ─────────────────────────── Yealink MeetingBar ───────────────────────────
  {
    slug: "croom-vs-yealink-meetingbar",
    competitor: "yealink-meetingbar",
    competitorName: "Yealink MeetingBar",
    competitorUrl: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a40",
    title: "Croom vs Yealink MeetingBar: bar Teams atau Zoom bersertifikat, atau ruangan open source yang Anda bangun sendiri?",
    metaTitle: "Croom vs Yealink MeetingBar: perbandingan yang adil",
    description:
      "Video bar Yealink MeetingBar bersertifikat untuk Microsoft Teams dan Zoom dan berjalan di Android. Croom gratis, untuk Raspberry Pi: Zoom dan Google Meet.",
    intro:
      "MeetingBar dari Yealink adalah keluarga video bar all-in-one berbasis Android: MeetingBar A40 untuk ruangan kecil dan A50 untuk ruangan sedang hingga besar, dijual sebagai perangkat Microsoft Teams Rooms on Android, dan A40 juga sebagai appliance Zoom Rooms. Croom adalah perangkat lunak open source gratis yang membangun ruangan dari sebuah Raspberry Pi serta kamera USB dan speakerphone pilihan Anda.",
    verdict:
      "MeetingBar adalah pilihan yang lebih baik jika organisasi Anda rapat di Microsoft Teams, atau menginginkan perangkat Zoom Rooms jadi yang bersertifikat, dengan garansi perangkat keras dua tahun. Croom cocok untuk tim kecil pengguna Google Workspace yang rapat di Google Meet atau di akun Zoom miliknya sendiri: halaman MeetingBar yang kami baca menyebut Microsoft Teams dan Zoom sebagai platform, dan tidak menyebut Google Meet. Croom adalah proyek yang masih muda tanpa dukungan vendor, dan Anda sendiri yang menginstal dan merawatnya.",
    table: [
      {
        criterion: "Apa itu",
        croom: CROOM_WHAT,
        other: "Perangkat keras: video bar all-in-one berbasis Android 13, dijual sebagai perangkat Microsoft Teams Rooms on Android atau sebagai appliance Zoom Rooms.",
      },
      {
        criterion: "Lisensi dan biaya",
        croom: CROOM_FEE,
        other: "Pembelian perangkat keras. Halaman petunjuk Yealink menyatakan Zoom Rooms maupun Microsoft Teams Rooms memerlukan lisensi untuk platform masing-masing.",
      },
      {
        criterion: "Perangkat keras",
        croom: CROOM_HARDWARE,
        other: "Bar buatan Yealink sendiri: MeetingBar A40 untuk ruangan kecil dan A50 untuk ruangan sedang hingga besar, dengan konsol sentuh CTP25.",
      },
      {
        criterion: "Rapat Microsoft Teams",
        croom: CROOM_TEAMS,
        other: "A40 dan A50 dijual sebagai perangkat Microsoft Teams Rooms on Android. Yealink menyatakan A40 dan konsol CTP25-nya bersertifikat untuk Microsoft Teams.",
        edge: "other",
      },
      {
        criterion: "Rapat Zoom",
        croom: CROOM_ZOOM,
        other: "MeetingBar A40 juga dijual sebagai appliance Zoom Rooms, dan Yealink menyatakan perangkat itu bersertifikat untuk Zoom.",
        edge: "other",
      },
      {
        criterion: "Rapat Google Meet",
        croom: CROOM_MEET,
        other: "Halaman MeetingBar yang kami baca tidak menyebut Google Meet. Untuk aplikasi konferensi lain, jawaban Yealink adalah mode BYOD: laptop menjalankan panggilan dengan bar sebagai kamera dan audionya.",
      },
      {
        criterion: "Panggilan SIP dan H.323",
        croom: "Tidak didukung.",
        other: "General Mode melakukan dan menerima panggilan SIP dan H.323. Yealink mencantumkannya untuk MeetingBar A10, A30, dan A40 serta seri MeetingBoard.",
        edge: "other",
      },
      {
        criterion: "Memakai laptop Anda sendiri",
        croom: CROOM_OWN_LAPTOP,
        other: "Mode BYOD berkabel: laptop dengan kabel USB-C memakai bar sebagai kamera, mikrofon, dan speakernya.",
      },
      {
        criterion: "Pengontrol meja dan layar pintu",
        croom: CROOM_TABLE_DOOR,
        other: "Konsol sentuh CTP25, di meja atau di dinding. Daftar produk Yealink juga memuat RoomPanel E2, panel penjadwalan ruang rapat.",
      },
      {
        criterion: "Pengelolaan dan akses",
        croom: CROOM_MANAGEMENT,
        other: "Yealink Management Cloud Service, atau konsol milik platform itu sendiri, seperti Teams admin center: pembaruan firmware secara massal, alarm lewat email, dan tugas terjadwal.",
        edge: "other",
      },
      {
        criterion: "Garansi dan dukungan",
        croom: CROOM_SUPPORT,
        other: "Garansi perangkat keras dua tahun secara bawaan, menurut halaman PrimeCare Yealink untuk sistem ruangan Teams dan Zoom buatannya. PrimeCare, yang dijual kembali oleh mitra bersertifikat di sebagian wilayah, menambah dukungan prioritas dan penggantian pada hari kerja berikutnya.",
        edge: "other",
      },
      {
        criterion: "Akun dan server",
        croom: CROOM_SERVERS_CAVEAT,
        other: "Yealink Management Cloud Service berjalan di Microsoft Azure. Bar yang disiapkan untuk Teams Rooms atau Zoom Rooms login ke platform itu atau diaktifkan dengannya.",
      },
    ],
    chooseOther: [
      "Organisasi Anda rapat di Microsoft Teams. Croom bergabung ke rapat Teams hanya sebagai peserta eksternal, lewat layanan yang Anda siapkan sendiri, dan belum pernah dicoba di rapat sungguhan.",
      "Anda menginginkan appliance Zoom Rooms bersertifikat, bukan ruangan yang bergabung ke Zoom lewat aplikasi SDK yang Anda ajukan sendiri.",
      "Anda menginginkan perangkat jadi dengan garansi perangkat keras dua tahun, bukan sekumpulan komponen.",
      "Ruangan harus melakukan panggilan SIP atau H.323.",
      NO_SIGN_IN,
    ],
    chooseCroom: [
      "Organisasi Anda memakai Google Workspace dan rapat di Google Meet, yang tidak disebut di halaman MeetingBar yang kami baca.",
      NO_ROOM_LICENSE,
      "Anda ingin memakai Raspberry Pi serta kamera USB dan speakerphone yang sudah Anda miliki atau bebas Anda pilih.",
      OPEN_SOURCE_AND_MAINTAIN,
    ],
    faq: [
      {
        q: "Apakah Yealink MeetingBar perlu lisensi?",
        a: "Halaman petunjuk Yealink tentang cara menghubungkan perangkatnya menyatakan Zoom Rooms maupun Microsoft Teams Rooms memerlukan lisensi khusus untuk platform masing-masing: lisensi Zoom Rooms, atau lisensi Microsoft Teams Rooms dari Microsoft 365 admin center.",
      },
      {
        q: "Bisakah MeetingBar bergabung ke Google Meet?",
        a: "Halaman MeetingBar A40 dan A50 yang kami baca menyebut Microsoft Teams dan Zoom, dan tidak menyebut Google Meet. Untuk aplikasi konferensi pihak ketiga, halaman A50 dari Yealink menjawab dengan mode BYOD: sambungkan laptop ke bar, buka aplikasinya, dan pilih bar sebagai perangkat audio dan video.",
      },
      {
        q: NOT_CERTIFIED_QUESTION,
        a: NOT_CERTIFIED_ANSWER,
      },
      {
        q: "Bisakah Croom bergabung ke rapat Microsoft Teams seperti MeetingBar?",
        a: NO_TEAMS_ANSWER,
      },
    ],
    sources: [
      {
        label: "Yealink MeetingBar A40, Microsoft Teams Rooms on Android",
        url: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a40",
      },
      { label: "Yealink MeetingBar A40, Zoom Rooms appliance", url: "https://www.yealink.com/en/product-detail/zoom-rooms-meetingbar-a40" },
      {
        label: "Yealink MeetingBar A50, Microsoft Teams Rooms on Android",
        url: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a50",
      },
      { label: "Yealink General Mode", url: "https://www.yealink.com/en/onepage/generalmode" },
      { label: "Yealink Management Cloud Service", url: "https://www.yealink.com/en/product-detail/management-cloud-service" },
      { label: "Yealink Partner PrimeCare Service", url: "https://www.yealink.com/en/onepage/prime-care-service" },
      {
        label: "Yealink: How to connect to Zoom Rooms and Microsoft Teams Rooms",
        url: "https://www.yealink.com/en/onepage/how-to-connect-conference",
      },
      {
        label: "Yealink Support: Wired BYOD mode",
        url: "https://support.yealink.com/docs/a50/wired-byod-mode/9287cc9fb5fa402c85fcc9f489d13cea",
      },
      {
        label: "Yealink: Space IoT devices",
        url: "https://www.yealink.com/en/product-list/microsoft-zoom-device?filter=space-iot-devices",
      },
    ],
    checked: "2026-11-29",
    updated: "2026-11-30",
  },

  // ───────────────────────────── Joan ─────────────────────────────
  // Joan books rooms and shows them at the door; it does not run the meeting. The page compares it with Croom's door sign and booking.
  {
    slug: "croom-vs-joan",
    competitor: "joan",
    competitorName: "Joan",
    competitorUrl: "https://getjoan.com/",
    title: "Croom vs Joan: layar pemesanan ruangan, atau sistem ruangan dengan papan pintu?",
    metaTitle: "Croom vs Joan: layar pemesanan atau sistem ruangan?",
    description:
      "Joan: platform pemesanan ruangan dengan layar pintu ePaper dan langganan per perangkat. Croom: sistem ruangan gratis; papan pintunya memesan di Google Calendar.",
    intro:
      "Joan adalah platform tempat kerja untuk memesan ruangan, meja kerja, tempat parkir, dan aset, dengan layar ePaper buatannya sendiri untuk pintu ruang rapat. Halaman-halamannya menggambarkan pemesanan dan layar, bukan kamera atau cara bergabung ke panggilan video. Croom adalah perangkat lunak open source gratis yang menjalankan rapat di TV ruangan dan juga menyajikan papan pintu. Jadi halaman ini membandingkan satu bagian Croom, yaitu papan pintu dan pemesanannya, dengan hal yang memang menjadi tujuan Joan dibuat.",
    verdict:
      "Untuk pemesanan saja, Joan melakukan jauh lebih banyak daripada Croom. Joan tersinkron dengan Google Workspace, Microsoft 365, dan Exchange, melepas ruangan yang tidak di-check-in siapa pun, menampilkan analitik penggunaan, dan layar ePaper-nya berjalan dengan baterai tanpa kabel. Papan pintu Croom adalah satu halaman yang disajikan komputer ruangan. Papan itu memesan di kalender Google, atau di kotak surat ruangan Microsoft 365 yang belum pernah dicoba dengan tenant sungguhan, di layar yang Anda sediakan dan Anda beri daya sendiri, dan terbuka di jaringan lokal tanpa login. Croom masuk akal jika Anda menginginkan sistem video ruangan dan papan pintunya dari satu proyek gratis yang Anda hosting sendiri, dan Anda menerima proyek yang masih muda tanpa dukungan vendor.",
    table: [
      {
        criterion: "Apa itu",
        croom: "Perangkat lunak open source (Apache License 2.0) untuk komputer ruangan di belakang TV. Croom bergabung ke rapat dan menyajikan layar meja dan papan pintu.",
        other: "Platform cloud untuk memesan ruangan, meja kerja, tempat parkir, dan aset, dengan pengelolaan pengunjung dan digital signage, serta layar pintu ePaper buatan Joan sendiri.",
      },
      {
        criterion: "Lisensi dan biaya",
        croom: CROOM_FEE,
        other: "Langganan. Satu paket mencakup pengguna dan lisensi perangkat, dan setiap layar yang terhubung ke Joan memerlukan satu lisensi perangkat. Perangkat kerasnya dibeli terpisah. Joan menawarkan uji coba gratis 30 hari.",
        edge: "croom",
      },
      {
        criterion: "Perangkat keras layar pintu",
        croom: "Layar kecil apa pun yang punya browser, dengan daya dan jaringan. Di panel dinding SMT1019, sebuah aplikasi juga menyalakan tepi panel dengan warna status.",
        other: "Layar ePaper buatan Joan. Joan 6 Pro nirkabel, dengan baterai yang menurut Joan tahan hingga 6 bulan untuk sekali pengisian, dan punya dudukan PoE opsional. Joan juga berjalan di tablet dan layar LCD.",
        edge: "other",
      },
      {
        criterion: "Rapat video",
        croom: "Ruangan bergabung ke Zoom dan Google Meet di TV-nya, dengan kontrol di layar meja. Ruangan juga bergabung ke Jitsi Meet di server yang Anda tentukan (bergabung ke Jitsi Meet diuji dengan simulasi dan dengan server yang dihosting sendiri di container, belum di ruangan sungguhan).",
        other: "Bukan tujuan Joan dibuat. Halaman yang kami baca tidak menggambarkan kamera, mikrofon, atau cara bergabung ke panggilan dari perangkat Joan.",
        edge: "croom",
      },
      {
        criterion: "Kalender",
        croom: CROOM_CALENDAR,
        other: "Google Workspace, Microsoft 365, Exchange, dan iCal.",
        edge: "other",
      },
      {
        criterion: "Memesan di pintu",
        croom: "Use now dan Book di papan pintu, selama 15 menit sampai 4 jam, hari ini atau pada salah satu dari enam hari berikutnya. Ini memerlukan kalender yang boleh ditulisi ruangan: Google Calendar, atau kotak surat ruangan Microsoft 365 (hanya diuji dengan simulasi).",
        other: "Pemesanan langsung di layar selama 15, 30, 45, atau 60 menit, tanpa aplikasi dan tanpa login.",
      },
      {
        criterion: "Check-in dan pelepasan ruangan yang tidak dipakai",
        croom: "Melepas pemesanan yang tidak didatangi siapa pun memang ada, dengan kamera yang menghitung orang di ruangan. Fitur ini mati secara bawaan dan hanya diuji dengan simulasi.",
        other: "Check-in di pintu, dan ruangan dilepas otomatis jika tidak ada yang check-in dalam jangka waktu yang Anda tetapkan.",
        edge: "other",
      },
      {
        criterion: "Cara lain untuk memesan",
        croom: "Google Calendar itu sendiri, dan layar meja ruangan.",
        other: "Aplikasi seluler, portal web MyJoan, Outlook atau Google Calendar, dan bot untuk Microsoft Teams dan Slack.",
        edge: "other",
      },
      {
        criterion: "Analitik penggunaan",
        croom: "Tidak ada analitik pemesanan. Dasbor yang Anda hosting menampilkan status setiap ruangan dan rapatnya, serta jumlah orang yang dihitung kamera di ruangan yang mengaktifkannya.",
        other: "Tingkat pemakaian, puncak permintaan, dan tren pemesanan yang tidak didatangi (no-show) per ruangan, lantai, atau gedung.",
        edge: "other",
      },
      {
        criterion: "Pengelolaan dan akses",
        croom: CROOM_MANAGEMENT,
        other: "Portal web MyJoan, dengan single sign-on lewat Google atau Microsoft 365 dan akses berbasis peran. Perangkat dan server berkomunikasi lewat TLS 1.3.",
        edge: "other",
      },
      {
        criterion: "Tempat data berada",
        croom: `Di komputer ruangan. ${CROOM_SERVERS}`,
        other: "Di cloud Joan, yang di-hosting di pusat data Uni Eropa di Google Cloud. Joan menyimpan acara kalender ruangan untuk tiga bulan ke depan, beserta nama dan alamat email penyelenggara dan peserta.",
      },
      {
        criterion: "Sertifikasi dan dukungan",
        croom: CROOM_SUPPORT,
        other: "Produk komersial dari Visionect, yang memegang sertifikasi ISO/IEC 27001:2022. Halaman Joan 6 Pro mencantumkan garansi terbatas satu tahun.",
        edge: "other",
      },
    ],
    chooseOther: [
      "Anda hanya memerlukan pemesanan ruangan dan layar pintu. Ruangan-ruangannya sudah punya sistem video, atau tidak memerlukannya.",
      "Kalender ruangan Anda ada di Microsoft 365 atau Exchange. Croom membaca kotak surat ruangan Microsoft 365 dan memesan di dalamnya, tetapi belum pernah dicoba dengan yang sungguhan.",
      "Anda menginginkan layar yang berjalan berbulan-bulan dengan baterai, tanpa kabel ke pintu.",
      "Anda menginginkan check-in, pelepasan otomatis ruangan yang tidak dipakai, dan analitik penggunaan untuk banyak ruangan.",
      "Anda juga menginginkan pemesanan meja kerja, pengelolaan pengunjung, atau digital signage dari produk yang sama.",
      "Kebijakan keamanan Anda tidak mengizinkan halaman yang disajikan tanpa login, atau mewajibkan sertifikat dari otoritas yang dikelola organisasi Anda.",
    ],
    chooseCroom: [
      "Anda menginginkan sistem video ruangan dan papan pintunya dari satu proyek, tanpa langganan untuk keduanya.",
      "Ruangan Anda dipesan di Google Calendar, dan memesan di pintu dan di meja sudah cukup bagi Anda.",
      "Anda ingin pemesanan tetap berada di antara komputer ruangan dan Google, tanpa layanan cloud lain di tengahnya.",
      "Anda punya tablet atau panel dinding untuk dipasang di dekat pintu, dengan daya dan jaringan.",
      TRUSTED_NETWORK,
    ],
    faq: [
      {
        q: "Apakah Joan bergabung ke rapat video?",
        a: "Halaman Joan menggambarkan sebuah platform untuk memesan ruangan, meja kerja, tempat parkir, dan aset, dengan pengelolaan pengunjung dan digital signage. Halaman yang kami baca tidak menggambarkan kamera, mikrofon, atau cara bergabung ke panggilan dari perangkat Joan. Integrasi Zoom-nya digambarkan sebagai menampilkan acara kalender sebuah Zoom Room di perangkat Joan.",
      },
      {
        q: "Apakah layar Joan perlu langganan?",
        a: "Ya, menurut halaman Joan. Halaman Joan 6 Pro menyatakan perangkat itu memerlukan langganan, dengan satu lisensi perangkat Joan untuk setiap layar atau panel. Halaman harganya menyatakan layarnya sendiri dibeli terpisah, dan bahwa orang yang memesan ruangan lewat Outlook atau Google Calendar tidak ditagih sebagai pengguna.",
      },
      {
        q: "Bisakah papan pintu Croom dipakai tanpa bagian Croom yang lain?",
        a: "Tidak. Papan pintu adalah halaman yang disajikan komputer ruangan, di alamatnya yang berakhiran /sign, dan menampilkan satu ruangan itu saja. Tidak ada versi yang di-hosting dan tidak ada layanan pemesanan terpusat: setiap ruangan menyajikan papannya sendiri.",
      },
      {
        q: "Bisakah Croom memesan ruangan di kalender Microsoft 365?",
        a: "Bisa, jika ruangan diizinkan menulis ke kotak surat ruangan; dengan akses baca saja, papan pintu menampilkan tulisan Book this room in Outlook di tempat tombol-tombol itu semestinya berada. Membaca kalender Microsoft 365 dan memesan di dalamnya hanya diuji dengan simulasi, belum dengan tenant sungguhan.",
      },
    ],
    sources: [
      { label: "Joan: home page", url: "https://getjoan.com/" },
      { label: "Joan: room booking solution", url: "https://getjoan.com/room-booking-solution/" },
      { label: "Joan pricing", url: "https://getjoan.com/pricing/" },
      { label: "Joan 6 Pro product page", url: "https://getjoan.com/shop/joan-6-pro/" },
      { label: "Joan on any device brand", url: "https://getjoan.com/any-display-brand/" },
      { label: "Joan security center", url: "https://getjoan.com/security/" },
    ],
    checked: "2026-11-29",
    updated: "2026-11-30",
  },
];
