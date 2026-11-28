import type { Comparison } from "./types";

// Indonesian comparison pages, translated from lib/compare/en.ts. Addressed as "Anda".
// Plain text only: no links, no HTML, no markdown.
// Every claim about another product says exactly what the English says, no more and no less:
// it comes from that vendor's own public pages, listed in `sources` and read on the `checked` date.
// No price is quoted: only the kind of cost the vendor's page states.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-28";

// Croom's own cells, word for word the same on every page, as in English.
const CROOM_WHAT = "Perangkat lunak open source (Apache License 2.0) yang Anda instal di Raspberry Pi di belakang TV.";
const CROOM_FEE = "Tanpa lisensi, tanpa akun, tanpa biaya.";
const CROOM_HARDWARE = "Raspberry Pi 4 (4 GB) atau Pi 5, kamera USB dan speakerphone apa pun, layar HDMI apa pun.";
const CROOM_ZOOM =
  "Bergabung lewat Meeting SDK milik Zoom. Rapat di akun Zoom Anda sendiri berfungsi. Rapat yang diselenggarakan akun lain memerlukan aplikasi Meeting SDK Anda sendiri yang disetujui lewat tinjauan Zoom.";
const CROOM_MEET =
  "Ruangan bergabung dalam keadaan login sebagai pengguna Google Workspace miliknya sendiri, dengan bisukan, kamera, subtitel, tata letak, chat, dan tindakan host dari meja.";
const CROOM_LAPTOP =
  "Tidak didukung. Sebagai gantinya, Laptop mode meminjamkan kamera, speakerphone, dan TV ruangan ke laptop di meja.";
const CROOM_CALENDAR = "Hanya Google Calendar, lewat kalender resource Google Workspace.";
const CROOM_MANAGEMENT =
  "Dasbor yang Anda hosting sendiri. Halaman ruangan terbuka bagi siapa pun di jaringan lokal lewat HTTP biasa; hanya Settings yang dilindungi PIN.";
const CROOM_SUPPORT =
  "Tidak ada. Proyek komunitas yang masih muda, tanpa dukungan vendor, tanpa sertifikasi, dan tanpa garansi.";
const CROOM_SERVERS =
  "Tanpa server, akun, atau telemetri Croom. Ruangan berhubungan dengan Zoom, Google, dasbor Anda sendiri, dan GitHub.";
const NO_PLAIN_HTTP =
  "Kebijakan keamanan Anda tidak mengizinkan kontrol ruangan yang disajikan lewat HTTP biasa tanpa login.";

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
        croom: CROOM_LAPTOP,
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
        croom: CROOM_SERVERS,
        other: "Ruangan ditambahkan dan dikelola di portal web Zoom, di bawah akun Zoom Anda.",
      },
    ],
    body: [
      { type: "h2", text: "Apa itu masing-masing" },
      {
        type: "p",
        text: "Zoom Rooms adalah perangkat lunak dari Zoom yang menjalankan layar, kamera, dan pengontrol sebuah ruang rapat. Panduan penyiapan Zoom menyatakan setiap ruangan memerlukan appliance Zoom Rooms, iPad, atau komputer macOS atau Windows, ditambah sebuah pengontrol kecuali layarnya perangkat sentuh. Ruangan ditambahkan dan dikelola di portal web Zoom. Croom adalah agen open source untuk Raspberry Pi di belakang TV. Croom menampilkan screensaver di antara rapat, membaca Google Calendar ruangan, dan bergabung saat seseorang menekan Join now di layar meja. Tidak ada cloud Croom dan tidak ada akun.",
      },
      { type: "h2", text: "Perbedaan yang sesungguhnya" },
      {
        type: "p",
        text: "Yang pertama adalah jangkauan. Paket Zoom Rooms mencantumkan bergabung ke rapat Microsoft Teams, Google Meet, dan Webex selain rapat Zoom sendiri, serta integrasi kalender dengan Microsoft 365, Exchange, dan Google. Croom hanya bergabung ke Zoom dan Google Meet, dan hanya membaca Google Calendar, jadi memerlukan Google Workspace. Untuk panggilan Teams atau Webex, Laptop mode menyerahkan kamera, speakerphone, dan TV ruangan ke laptop di meja.",
      },
      {
        type: "p",
        text: "Yang kedua adalah cara bergabung ke Zoom itu sendiri. Croom memakai Meeting SDK milik Zoom. Rapat di akun Zoom Anda sendiri berfungsi. Rapat yang diselenggarakan akun lain memerlukan aplikasi Meeting SDK Anda sendiri yang disetujui lewat tinjauan Zoom, satu pengguna Zoom gratis per ruangan, dan sebuah aplikasi Server-to-Server, dan jalur itu belum diverifikasi pada rapat sungguhan yang diselenggarakan pihak luar. Terus terang, jika sebagian besar panggilan Zoom Anda diselenggarakan klien atau mitra, itu hambatan nyata saat ini.",
      },
      {
        type: "p",
        text: "Yang ketiga adalah kematangan. Zoom Rooms adalah produk komersial dengan perangkat keras bersertifikat dan pengelolaan terpusat. Croom adalah proyek yang masih muda. Halaman ruangannya terbuka di jaringan lokal lewat HTTP biasa, hanya Settings yang dilindungi PIN, dan kontrol TV-nya sejauh ini baru diuji dengan TV simulasi.",
      },
      { type: "h2", text: "Jenis biaya masing-masing" },
      {
        type: "p",
        text: "Zoom Rooms memerlukan lisensi untuk setiap ruangan, ditagih bulanan atau tahunan, di luar perangkat keras ruangan. Croom tidak punya biaya lisensi. Anda membeli Raspberry Pi, kamera USB dan speakerphone, sebuah layar, dan, jika mau, layar sentuh untuk meja dan panel untuk pintu. Anda juga membayar dengan waktu: Anda yang menginstalnya, memperbaruinya, dan memperbaikinya saat rusak.",
      },
      { type: "h2", text: "Siapa sebaiknya memilih yang mana" },
      {
        type: "p",
        text: "Pilih Zoom Rooms jika ruangan harus berfungsi bagi siapa pun yang masuk, di platform besar mana pun, dengan vendor di belakangnya. Pilih Croom jika Anda punya beberapa ruangan, Google Workspace, rapat yang sebagian besar di akun Zoom Anda sendiri atau di Meet, dan seseorang di tim yang terbiasa dengan Raspberry Pi dan baris perintah.",
      },
    ],
    chooseOther: [
      "Rapat Anda sering diselenggarakan organisasi lain di Zoom, Teams, atau Webex, dan ruangan harus bergabung dari undangan kalender.",
      "Kalender ruangan Anda ada di Microsoft 365 atau Exchange.",
      "Anda menginginkan perangkat keras bersertifikat, vendor di belakang produknya, dan pengelolaan terpusat untuk banyak ruangan.",
      NO_PLAIN_HTTP,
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
        croom: "Wajib: satu kalender resource untuk ruangan dan satu pengguna Google Workspace untuk setiap ruangan.",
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
        croom: CROOM_LAPTOP,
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
    body: [
      { type: "h2", text: "Apa itu masing-masing" },
      {
        type: "p",
        text: "Google menggambarkan Meet hardware sebagai perangkat ruang rapat dari para mitranya yang menghadirkan Google Meet ke ruangan berukuran apa pun. Perangkatnya tersedia berupa kit, video bar, dan board. Masing-masing didaftarkan ke Google Workspace Anda, diberi lisensi dan kalender di konsol Google Admin, lalu orang bergabung ke rapat dari perangkat itu lewat Calendar. Croom adalah agen open source untuk Raspberry Pi di belakang TV. Croom membaca Google Calendar ruangan dengan akun layanan, menampilkan screensaver di antara rapat, dan bergabung saat seseorang menekan Join now di layar meja.",
      },
      { type: "h2", text: "Perbedaan yang sesungguhnya" },
      {
        type: "p",
        text: "Keduanya memerlukan Google Workspace. Bedanya ada pada cara ruangan masuk ke rapat. Perangkat Meet hardware adalah perangkat Google yang berlisensi. Croom tidak punya status seperti itu: Meet menolak tamu otomatis, jadi setiap ruangan Croom bergabung dalam keadaan login sebagai pengguna Google Workspace miliknya sendiri, dari profil browser yang login satu kali di TV.",
      },
      {
        type: "p",
        text: "Jangkauan Meet hardware juga lebih jauh. Halaman bantuan Google menyatakan perangkatnya bergabung ke rapat Zoom, Webex, dan Microsoft Teams lewat interoperabilitas bawaan yang aktif secara default, dengan beberapa fitur yang tidak tersedia pada panggilan itu. Croom hanya bergabung ke Zoom dan Google Meet. Teams dan Webex tidak didukung; sebagai gantinya Laptop mode meminjamkan ruangan ke laptop. Untuk Zoom, rapat di akun Anda sendiri berfungsi, tetapi rapat yang diselenggarakan akun lain memerlukan aplikasi Meeting SDK Anda sendiri yang lolos tinjauan Zoom.",
      },
      {
        type: "p",
        text: "Terus terang, Croom adalah proyek yang masih muda. Halaman ruangannya terbuka di jaringan lokal lewat HTTP biasa, hanya Settings yang dilindungi PIN. Tidak ada dukungan vendor, tidak ada sertifikasi, dan tidak ada garansi, dan kontrol TV-nya sejauh ini baru diuji dengan TV simulasi.",
      },
      { type: "h2", text: "Jenis biaya masing-masing" },
      {
        type: "p",
        text: "Meet hardware berarti membeli perangkat dari mitra dan lisensi Meet hardware untuknya. Google menyatakan lisensi itu dijual untuk masa satu tahun, sebagai tambahan atas langganan Google Workspace Anda, dan bahwa dalam jumlah kecil lisensi bisa dibeli langsung di konsol Admin dan dalam jumlah lebih besar lewat reseller. Croom tidak punya biaya lisensi. Anda membeli Raspberry Pi, kamera USB dan speakerphone, dan sebuah layar, dan Anda memberi setiap ruangan satu pengguna Google Workspace. Anda juga membayar dengan waktu: Anda sendiri yang menginstal, memperbarui, dan memperbaikinya.",
      },
      { type: "h2", text: "Siapa sebaiknya memilih yang mana" },
      {
        type: "p",
        text: "Pilih Meet hardware jika ruangan harus dikelola terpusat, bergabung ke platform apa pun yang disebut undangan, dan menjaganya tetap berfungsi menjadi tugas pihak lain. Pilih Croom jika Anda punya beberapa ruangan di jaringan yang Anda percayai, rapat di Google Meet atau akun Zoom Anda sendiri, dan punya seseorang yang terbiasa dengan Raspberry Pi.",
      },
    ],
    chooseOther: [
      "Anda menginginkan produk ruangan milik Google sendiri, yang didaftarkan dan dikelola di konsol Google Admin.",
      "Ruangan harus bergabung ke rapat Teams atau Webex, atau rapat Zoom yang diselenggarakan organisasi lain.",
      "Anda punya banyak ruangan dan menginginkan satu konsol untuk semuanya.",
      NO_PLAIN_HTTP,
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
        a: "Tidak. Croom membaca kalender resource Google Workspace untuk ruangan, dan setiap ruangan bergabung ke Google Meet sebagai pengguna Google Workspace miliknya sendiri. Kalender Microsoft 365 tidak didukung.",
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
      "Teams Rooms: perangkat bersertifikat, lisensi Basic atau Pro, bergabung ke Teams, Zoom, Webex, dan Meet. Croom gratis tetapi tidak bergabung ke Teams.",
    intro:
      "Microsoft Teams Rooms adalah sistem ruangan Microsoft untuk rapat Teams, dijalankan di perangkat Windows atau Android bersertifikat dengan lisensi Teams Rooms. Croom adalah perangkat lunak open source gratis untuk Raspberry Pi yang bergabung ke Zoom dan Google Meet. Jawaban singkatnya: jika rapat Anda di Teams, Croom saat ini tidak bisa menggantikan Teams Room.",
    verdict:
      "Bagi organisasi pengguna Microsoft 365, Teams Rooms adalah alat yang tepat. Teams Rooms bergabung ke rapat Teams secara native, membaca kalender ruangan Exchange, dan bisa bergabung ke rapat Zoom, Webex, dan Google Meet sebagai tamu. Croom tidak mendukung Teams maupun kalender Microsoft 365. Croom hanya masuk akal jika organisasinya memakai Google Workspace, rapat di Zoom atau Meet, dan bersedia merawat sendiri sebuah proyek open source yang masih muda.",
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
        croom: CROOM_LAPTOP,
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
        croom: "Hanya Google Calendar, lewat kalender resource Google Workspace. Kalender Microsoft 365 tidak didukung.",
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
        croom: CROOM_SERVERS,
        other: "Perangkat login ke Microsoft 365 dengan akun resource-nya dan memerlukan akses jaringan ke layanan Microsoft.",
      },
    ],
    body: [
      { type: "h2", text: "Apa itu masing-masing" },
      {
        type: "p",
        text: "Microsoft Teams Rooms adalah aplikasi Teams untuk ruangan bersama. Microsoft mendefinisikan sistem Teams Rooms sebagai modul komputasi Windows dengan konsol sentuh, perangkat Android dengan konsol, atau Surface Hub. Setiap perangkat login dengan akun resource yang memiliki kotak surat Exchange, dan akun itu pula yang diundang orang untuk memesan ruangan. Croom adalah agen open source untuk Raspberry Pi di belakang TV. Croom membaca Google Calendar ruangan, menampilkan screensaver di antara rapat, dan bergabung ke rapat Zoom atau Google Meet saat seseorang menekan Join now di layar meja.",
      },
      { type: "h2", text: "Perbedaan yang sesungguhnya" },
      {
        type: "p",
        text: "Keduanya hidup di dunia yang berbeda. Teams Rooms adalah bagian dari Microsoft 365: rapat Teams, kalender Exchange, Teams admin center. Croom adalah bagian dari Google Workspace: Google Calendar dan Google Meet, ditambah Zoom. Croom tidak bergabung ke rapat Teams dan tidak membaca kalender Microsoft 365. Jalan keluarnya adalah Laptop mode, yang meminjamkan kamera, speakerphone, dan TV ruangan ke laptop di meja dan memblokir kalender ruangan selama waktu itu.",
      },
      {
        type: "p",
        text: "Teams Rooms juga lintas platform. Dokumentasi Microsoft menjelaskan Direct Guest Join untuk rapat Webex, Zoom, dan Google Meet, hingga 720p di satu layar, dan jalur SIP dengan lisensi Pro. Croom bergabung ke Zoom lewat Meeting SDK milik Zoom, dan rapat yang diselenggarakan akun Zoom lain memerlukan aplikasi Meeting SDK Anda sendiri yang lolos tinjauan Zoom.",
      },
      {
        type: "p",
        text: "Terus terang soal sisanya: Croom adalah proyek yang masih muda tanpa dukungan vendor, tanpa sertifikasi, dan tanpa garansi. Halaman ruangannya terbuka di jaringan lokal lewat HTTP biasa, hanya Settings yang dilindungi PIN, dan kontrol TV-nya sejauh ini baru diuji dengan TV simulasi.",
      },
      { type: "h2", text: "Jenis biaya masing-masing" },
      {
        type: "p",
        text: "Teams Rooms berarti membeli sistem bersertifikat dan menetapkan lisensi Teams Rooms kepadanya. Microsoft menyatakan Basic tersedia tanpa biaya tambahan untuk hingga 25 ruangan, dan bahwa Pro adalah lisensi berbayar per ruangan yang menambah fitur seperti layar ganda, pengelolaan jarak jauh, dan analitik perangkat. Croom tidak punya biaya lisensi. Anda membeli Raspberry Pi, kamera USB dan speakerphone, dan sebuah layar, Anda memerlukan Google Workspace, dan Anda meluangkan waktu sendiri untuk menginstal dan merawatnya.",
      },
      { type: "h2", text: "Siapa sebaiknya memilih yang mana" },
      {
        type: "p",
        text: "Jika organisasi Anda memakai Microsoft 365 dan rapat di Teams, pilih Teams Rooms. Di sana Croom bukan alternatif. Jika Anda memakai Google Workspace, rapat di Google Meet atau akun Zoom Anda sendiri, dan hanya sesekali menerima undangan Teams, Croom dengan Laptop mode bisa mencukupi untuk ruangan kecil.",
      },
    ],
    chooseOther: [
      "Organisasi Anda rapat di Microsoft Teams. Croom tidak bergabung ke rapat Teams.",
      "Kalender ruangan Anda ada di Exchange atau Microsoft 365. Croom hanya membaca Google Calendar.",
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
        a: "Tidak. Teams tidak didukung. Untuk panggilan Teams, Laptop mode meminjamkan kamera, speakerphone, dan TV ruangan ke laptop di meja, dan memblokir kalender ruangan selama waktu itu.",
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
        a: "Tidak. Croom membaca kalender resource Google Workspace. Dukungan kalender Microsoft 365 tidak tersedia saat ini.",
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
      "Perangkat Cisco adalah pilihan untuk ruangan yang lebih besar, platform campuran, dan tim IT yang memerlukan pengelolaan terpusat, administrasi terenkripsi, dan garansi. Croom mencukupi untuk ruangan kecil pengguna Google Workspace yang rapat di Zoom atau Google Meet, seharga komponennya dan waktu Anda sendiri. Croom tidak bergabung ke Webex atau Teams, tidak punya dukungan vendor, dan merupakan proyek yang masih muda.",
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
        croom: "Raspberry Pi 4 (4 GB) atau Pi 5 dan kamera USB serta speakerphone apa pun. Dibangun dengan Logitech MeetUp.",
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
        croom: "Tidak didukung.",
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
        croom: "Tidak di mana pun. Tanpa server, akun, atau telemetri Croom. Ruangan berhubungan dengan Zoom, Google, dasbor Anda sendiri, dan GitHub.",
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
    body: [
      { type: "h2", text: "Apa itu masing-masing" },
      {
        type: "p",
        text: "Cisco Room Kit adalah satu paket perangkat keras Cisco. Lembar data Room Kit Pro G2 mencantumkan codec, kamera, dan pengontrol sentuh Room Navigator. Perangkatnya menjalankan RoomOS dan dikelola di Control Hub, dasbor cloud Cisco. Lembar data Room Kit EQ menyatakan perangkat itu bisa terdaftar di cloud Webex atau secara on-premises. Croom adalah agen open source untuk Raspberry Pi di belakang TV, dengan kamera USB dan speakerphone. Croom membaca Google Calendar ruangan, menampilkan screensaver di antara rapat, dan bergabung saat seseorang menekan Join now di layar meja.",
      },
      { type: "h2", text: "Perbedaan yang sesungguhnya" },
      {
        type: "p",
        text: "Mulai dari platform. Perangkat Cisco bergabung ke Webex secara native, dan halaman bantuan Cisco menjelaskan cara bergabung ke Microsoft Teams dan Google Meet lewat WebRTC dan ke Zoom dengan empat cara berbeda. Beberapa model bisa menjalankan Microsoft Teams Rooms atau Zoom Rooms sebagai antarmuka ruangan itu sendiri. Croom hanya bergabung ke Zoom dan Google Meet. Webex dan Teams tidak didukung; sebagai gantinya Laptop mode menyerahkan kamera, speakerphone, dan TV ruangan ke laptop. Di Zoom, rapat yang diselenggarakan akun lain memerlukan aplikasi Meeting SDK Anda sendiri yang lolos tinjauan Zoom.",
      },
      {
        type: "p",
        text: "Lalu keamanan dan pengelolaan. Lembar data Cisco mencantumkan administrasi lewat HTTPS dan SSH, media terenkripsi, dan enkripsi end-to-end untuk rapat Webex. Halaman ruangan Croom terbuka di jaringan lokal lewat HTTP biasa, dan hanya Settings yang dilindungi PIN. HTTPS di perangkat belum dibuat. Dasbor Croom adalah sesuatu yang Anda hosting sendiri.",
      },
      {
        type: "p",
        text: "Terus terang, ini bukan pertandingan antara dua pihak yang setara. Cisco menjual perangkat keras hasil rekayasa dengan garansi dan organisasi dukungan. Croom adalah proyek yang masih muda tanpa dukungan vendor, tanpa sertifikasi, dan tanpa garansi, dan kontrol TV-nya sejauh ini baru diuji dengan TV simulasi.",
      },
      { type: "h2", text: "Jenis biaya masing-masing" },
      {
        type: "p",
        text: "Dengan Cisco Anda membeli kitnya. Lembar data mencantumkan beberapa opsi perangkat lunak sebagai dipesan terpisah, dan bantuan Cisco menyatakan pengalaman Zoom dalam mode login juga memerlukan langganan Zoom Rooms. Ketentuan lisensi atau langganan lainnya adalah pertanyaan untuk Cisco atau reseller. Dengan Croom tidak ada biaya lisensi. Anda membeli Raspberry Pi, kamera USB dan speakerphone, dan sebuah layar, Anda memerlukan Google Workspace, dan Anda meluangkan waktu sendiri untuk instalasi dan perawatan.",
      },
      { type: "h2", text: "Siapa sebaiknya memilih yang mana" },
      {
        type: "p",
        text: "Pilih Cisco untuk ruang direksi, untuk organisasi pengguna Webex atau Teams, dan di mana pun IT memerlukan pengelolaan terenkripsi dan kontrak. Pilih Croom untuk ruangan kecil di jaringan tepercaya, di organisasi pengguna Google Workspace yang rapat di Google Meet atau akun Zoom-nya sendiri dan punya seseorang yang senang mengurus Raspberry Pi.",
      },
    ],
    chooseOther: [
      "Anda rapat di Webex atau Microsoft Teams. Croom tidak bergabung ke keduanya.",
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
        a: "Tidak. Lembar data Cisco mencantumkan administrasi lewat HTTPS dan SSH serta media terenkripsi. Halaman ruangan Croom terbuka di jaringan lokal lewat HTTP biasa, hanya Settings yang dilindungi PIN, sehingga siapa pun yang bisa menjangkau perangkat dapat mengendalikan rapat. Tempatkan ruangan Croom di jaringan yang Anda percayai.",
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
      "Perangkat Neat adalah jalur yang lebih sederhana jika Anda menginginkan produk jadi bergaransi yang menjalankan perangkat lunak ruangan milik platform Anda sendiri, termasuk Microsoft Teams. Croom tidak punya biaya lisensi dan membiarkan Anda memilih setiap komponen, tetapi Anda yang merakit dan merawatnya, dan Croom hanya bergabung ke Zoom dan Google Meet. Croom adalah proyek yang masih muda tanpa dukungan vendor, jadi cocok untuk tim yang suka mengutak-atik, bukan tim yang ingin lupa bahwa ruangannya ada.",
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
        croom: "Komponen pilihan Anda: Raspberry Pi 4 (4 GB) atau Pi 5, kamera USB dan speakerphone apa pun, layar HDMI apa pun.",
        other: "Perangkat buatan Neat sendiri. Neat Bar digambarkan sebagai perangkat ruang rapat untuk ruang berukuran kecil hingga sedang.",
      },
      {
        criterion: "Platform rapat",
        croom: "Zoom dan Google Meet.",
        other: "Bersertifikat untuk Google Meet, Microsoft Teams, dan Zoom, ditambah Neat Open untuk penggunaan tanpa satu platform video tertentu.",
        edge: "other",
      },
      {
        criterion: "Rapat Microsoft Teams",
        croom: CROOM_LAPTOP,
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
    body: [
      { type: "h2", text: "Apa itu masing-masing" },
      {
        type: "p",
        text: "Neat membuat perangkat keras untuk ruang rapat: bar, board, dan pengontrol sentuh Neat Pad. Neat menyatakan perangkatnya bersertifikat untuk Google Meet, Microsoft Teams, dan Zoom, dan perangkat itu menjalankan perangkat lunak ruangan milik platform tersebut. Neat Open adalah pilihan lain untuk ruangan yang tidak terikat pada satu platform video. Croom hanyalah perangkat lunak. Croom berjalan di Raspberry Pi di belakang TV dengan kamera USB dan speakerphone, membaca Google Calendar ruangan, dan bergabung ke rapat Zoom atau Google Meet saat seseorang menekan Join now di layar meja.",
      },
      { type: "h2", text: "Perbedaan yang sesungguhnya" },
      {
        type: "p",
        text: "Perangkat Neat adalah satu produk dari satu perusahaan. Croom adalah sekumpulan komponen: Pi, kamera, speakerphone, TV, mungkin Pi kedua dengan layar sentuh untuk meja dan panel di dekat pintu. Anda yang memilih dan merangkainya. Kontrol kamera Croom dibangun dengan Logitech MeetUp, dan kontrol TV-nya untuk TV LG dan Samsung sejauh ini baru diuji dengan TV simulasi.",
      },
      {
        type: "p",
        text: "Platformnya juga berbeda. Perangkat Neat bisa menjalankan Microsoft Teams Rooms, Zoom Rooms, atau Google Meet. Croom hanya bergabung ke Zoom dan Google Meet, memerlukan Google Workspace, dan tidak mendukung Teams atau Webex. Untuk rapat Zoom yang diselenggarakan akun lain, organisasi Anda memerlukan aplikasi Meeting SDK sendiri yang disetujui lewat tinjauan Zoom.",
      },
      {
        type: "p",
        text: "Terus terang, Croom adalah proyek yang masih muda. Halaman ruangannya terbuka di jaringan lokal lewat HTTP biasa, hanya Settings yang dilindungi PIN, dan tidak ada dukungan vendor, tidak ada sertifikasi, dan tidak ada garansi. Neat menjual perangkatnya dengan garansi dan layanan pengelolaan, Neat Pulse.",
      },
      { type: "h2", text: "Jenis biaya masing-masing" },
      {
        type: "p",
        text: "Dengan Neat Anda membeli perangkatnya, dan panduan lisensi Neat menyatakan lisensi platform masih ditambahkan di atasnya: satu lisensi Zoom Rooms per ruang, Teams Rooms Basic atau Pro, atau lisensi Google Meet hardware. Neat Pulse punya paket Starter gratis dan paket berbayar dengan dukungan lebih. Neat Open tidak memerlukan langganan berbayar. Dengan Croom tidak ada biaya lisensi. Anda membeli komponennya, dan Anda meluangkan waktu sendiri untuk menginstal, memperbarui, dan memperbaiki ruangan.",
      },
      { type: "h2", text: "Siapa sebaiknya memilih yang mana" },
      {
        type: "p",
        text: "Pilih Neat jika Anda ingin memasang satu perangkat, login, dan punya garansi. Pilih Croom jika Anda suka merakit sesuatu, organisasi Anda memakai Google Workspace, rapat Anda di Google Meet atau akun Zoom Anda sendiri, dan ruangan yang sesekali butuh perhatian bisa diterima.",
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
        a: "Dari terminal di Raspberry Pi OS: Anda meng-clone repositori, menyalin dan mengedit file konfigurasi ruangan, dan menjalankan installer. Setelah itu pengaturan, pembaruan, dan pengembalian ke versi sebelumnya ada di layar meja, dilindungi PIN. Jika terminal terdengar asing, perangkat jadi adalah jalur yang lebih baik.",
      },
      {
        q: "Bisakah Croom bergabung ke rapat Microsoft Teams seperti perangkat Neat yang menjalankan Teams Rooms?",
        a: "Tidak. Croom tidak mendukung Teams. Untuk panggilan itu, Laptop mode meminjamkan kamera, speakerphone, dan TV ruangan ke laptop di meja.",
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
];
