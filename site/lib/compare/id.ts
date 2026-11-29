import type { Comparison } from "./types";

// Indonesian comparison pages, translated from lib/compare/en.ts. Addressed as "Anda".
// Plain text only: no links, no HTML, no markdown.
// Every claim about another product says exactly what the English says, no more and no less:
// it comes from that vendor's own public pages, listed in `sources` and read on the `checked` date.
// No price is quoted: only the kind of cost the vendor's page states.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-29";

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
  "Google Calendar, dengan pemesanan dari layar ruangan. Kotak surat ruangan Microsoft 365 hanya dibaca, dan itu hanya diuji dengan simulasi.";
const CROOM_MANAGEMENT =
  "Dasbor yang Anda hosting sendiri. Halaman ruangan terbuka bagi siapa pun di jaringan lokal lewat HTTP biasa; hanya Settings yang dilindungi PIN.";
const CROOM_SUPPORT =
  "Tidak ada. Proyek komunitas yang masih muda, tanpa dukungan vendor, tanpa sertifikasi, dan tanpa garansi. Proyek ini sendiri belum memverifikasinya pada perangkat keras sungguhan.";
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
    chooseOther: [
      "Rapat Anda sering diselenggarakan organisasi lain di Zoom, Teams, atau Webex, dan ruangan harus bergabung dari undangan kalender.",
      "Kalender ruangan Anda ada di Microsoft 365 atau Exchange. Croom hanya membaca kotak surat ruangan Microsoft 365, dan belum pernah dicoba dengan yang sungguhan.",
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
        a: "Sebagian. Ruangan bergabung ke Zoom dengan kunci sebuah aplikasi Zoom Meeting SDK, dan bisa membaca kalender ruangan Microsoft 365. Bergabung ke Google Meet dan memesan dari layar ruangan memerlukan Google: satu pengguna Google Workspace dan satu kalender resource untuk setiap ruangan.",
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
      "Bagi organisasi pengguna Microsoft 365, Teams Rooms adalah alat yang tepat. Teams Rooms bergabung ke rapat Teams secara native, membaca kalender ruangan Exchange, dan bisa bergabung ke rapat Zoom, Webex, dan Google Meet sebagai tamu. Croom tidak bergabung ke Teams, dan hanya membaca kalender ruangan Microsoft 365: Croom tidak bisa memesan di kalender itu. Croom hanya masuk akal jika organisasinya memakai Google Workspace, rapat di Zoom atau Meet, dan bersedia merawat sendiri sebuah proyek open source yang masih muda.",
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
        croom: CROOM_SERVERS,
        other: "Perangkat login ke Microsoft 365 dengan akun resource-nya dan memerlukan akses jaringan ke layanan Microsoft.",
      },
    ],
    chooseOther: [
      "Organisasi Anda rapat di Microsoft Teams. Croom tidak bergabung ke rapat Teams.",
      "Kalender ruangan Anda ada di Exchange atau Microsoft 365. Croom hanya membaca kotak surat ruangan Microsoft 365, dan belum pernah dicoba dengan yang sungguhan.",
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
        a: "Sebagian. Ruangan bisa membaca kotak surat ruangan Microsoft 365: ruangan menampilkan pemesanannya dan bergabung ke pemesanan yang punya tautan Zoom atau Google Meet. Ruangan tidak memesan di kalender itu, dan pemesanan yang hanya punya tautan Teams ditampilkan tetapi tidak diikuti. Ini hanya diuji dengan simulasi, belum dengan tenant sungguhan.",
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
        croom: "Komponen pilihan Anda: Raspberry Pi 4 (4 GB) atau Pi 5, atau sebuah PC, yang instalasinya hanya diverifikasi di container. Kamera USB dan speakerphone apa pun, layar HDMI apa pun.",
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

  // ───────────────────────── Logitech Rally Bar ─────────────────────────
  // The four comparisons from here on were read on 2026-11-29: their dates are written out, not CHECKED.
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-logitech-rally-bar",
    competitor: "logitech-rally-bar",
    competitorName: "Logitech Rally Bar",
    competitorUrl: "https://www.logitech.com/en-us/business/shop/p/rally-bar-2",
    title: "Croom vs Logitech Rally Bar: should you buy a video bar or build the room on a Raspberry Pi?",
    metaTitle: "Croom vs Logitech Rally Bar: Video Bar or Raspberry Pi?",
    description:
      "Logitech Rally Bar video bars are certified for Microsoft Teams, Zoom and Google Meet. Croom is free software for a Raspberry Pi that joins Zoom and Meet.",
    intro:
      "Logitech's Rally Bar family is a range of all-in-one video bars: Rally Bar Huddle for huddle and small rooms, Rally Bar and Rally Bar 2 for medium to large rooms. Logitech calls CollabOS the unifying operating system for its devices. Croom is free open-source software that builds a room from a Raspberry Pi and a USB camera and speakerphone you choose.",
    verdict:
      "A Rally Bar is the simpler route if you want one finished device, with the camera, microphones and speakers built in, that is certified for Microsoft Teams, Zoom and Google Meet and comes with a two-year warranty and cloud management. Croom has no license fee and runs on parts you choose, but you install and maintain it, and it joins Zoom and Google Meet only. Croom is a young project with no vendor support, so it fits teams that want to tinker, not teams that want to forget the room exists.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware: all-in-one video bars with a camera, microphones and speakers. Logitech calls CollabOS the unifying operating system for its devices.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase. Logitech says a platform license is required when Rally Bar Huddle is set up with Microsoft Teams Rooms, Zoom Rooms or Google Meet, and none in BYOD mode.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone. Built on the Logitech MeetUp.",
        other: "Logitech's own bars: Rally Bar Huddle for huddle and small rooms, Rally Bar and Rally Bar 2 for medium to large rooms.",
      },
      {
        criterion: "Meeting platforms",
        croom: "Zoom and Google Meet.",
        other: "The Rally Bar 2 page says it is certified for use with Microsoft Teams, Zoom and Google Meet.",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "The Rally Bar 2 page lists Microsoft Teams Rooms among its platforms. The bar is set up as a PC-based or an Android-based room system.",
        edge: "other",
      },
      {
        criterion: "Using your own laptop",
        croom: "Laptop mode, through a USB switch and a relay on the room device. It blocks the room's calendar for that time.",
        other: "A BYOD mode on Rally Bar 2. Rally Bar Huddle connects to a room PC or a laptop as its camera, microphone and speaker.",
      },
      {
        criterion: "Table controller and door display",
        croom: "A table screen and a door sign served by the room device, on a second Pi, a tablet or a wall panel.",
        other: "Tap IP, a touch controller, and Tap Scheduler, a scheduling panel with colored LED lights that show availability at a distance.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "Logitech Sync, a cloud platform. Monitoring, settings and updates are in the plan included with the purchase; remote access to the device's screen and email alerts need a paid service plan.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A standard two-year warranty and help desk support in business hours. The Select service plan, paid per room and per year, adds 24/7 support and next-business-day replacement where possible.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "Devices are managed from Logitech Sync, a cloud platform. Logitech says a Rally Bar Huddle set up with Teams Rooms, Zoom Rooms or Google Meet also needs that platform's license.",
      },
    ],
    chooseOther: [
      "You want one finished device with the camera, microphones and speakers built in, rather than a kit of parts.",
      "Your organization meets on Microsoft Teams and wants a Teams Rooms device.",
      "You want your platform's own certified room software, on hardware with a two-year warranty.",
      "You want cloud management, and a paid service plan with support around the clock.",
      "Your security policy does not allow room controls served over plain HTTP with no sign-in.",
    ],
    chooseCroom: [
      "You already own a USB camera and speakerphone, such as a Logitech MeetUp, and want to put a Raspberry Pi behind it.",
      "You want no room license from any platform and no vendor account for the room system.",
      "Your organization runs on Google Workspace and meets on Google Meet or on your own Zoom account.",
      "You want open-source software you can read and change.",
      "Your rooms are on a network you trust, and you accept a young project with no vendor support.",
    ],
    faq: [
      {
        q: "Does a Logitech Rally Bar need a license?",
        a: "Logitech's Rally Bar Huddle page says a platform license is required when the bar is configured with a third-party video conferencing service, such as Microsoft Teams Rooms, Zoom Rooms or Google Meet, and that no additional license is required in BYOD mode. The basic plan of Logitech Sync is included in the purchase.",
      },
      {
        q: "Can Croom use a Logitech camera?",
        a: "Yes, over USB. Croom is built on the Logitech MeetUp, and any USB camera and speakerphone joins meetings. Croom does not run on a Rally Bar: it runs on a Raspberry Pi or a PC beside the camera. A Rally Bar used as a USB camera has not been tried with Croom.",
      },
      {
        q: "What is CollabOS?",
        a: "Logitech calls CollabOS the unifying operating system for its devices. Its page says CollabOS unifies video, audio, touch panels and sensors, and names its framing and noise suppression RightSight 2 and RightSound 2. Croom has no equal to that: the camera is framed with presets from the table screen, and its auto framing is tested against stand-ins only.",
      },
      {
        q: "Can Croom join Microsoft Teams meetings like a Rally Bar running Teams Rooms?",
        a: "No. Croom does not support Teams. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table for those calls.",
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
    updated: "2026-11-29",
  },

  // ─────────────────────────── Poly Studio X (HP) ───────────────────────────
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-poly-studio-x",
    competitor: "poly-studio-x",
    competitorName: "Poly Studio X",
    competitorUrl: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one.html",
    title: "Croom vs Poly Studio X: is a Raspberry Pi room a fair alternative to HP's video bars?",
    metaTitle: "Croom vs Poly Studio X: Open-Source Room Compared",
    description:
      "HP Poly Studio X video bars have Teams, Zoom and Google Meet apps built in, with that provider's license. Croom is free and joins Zoom and Meet.",
    intro:
      "Poly Studio X is HP's family of all-in-one video bars: the Studio X32 for small rooms, the X52 for medium rooms and the X72 for large rooms, each with a camera, microphones, speakers and video apps built in. Croom is free open-source software that builds a room from a Raspberry Pi and a USB camera and speakerphone you choose.",
    verdict:
      "A Poly Studio X bar is the better choice if you want a finished device certified for Microsoft Teams, Zoom and Google Meet, with cloud management and a vendor's support plans behind it. Croom has no license fee and runs on parts you choose, but you install and maintain it, and it joins Zoom and Google Meet only. Croom is a young project with no vendor support, and Zoom meetings hosted by other accounts need your own Meeting SDK app approved by Zoom first.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware: all-in-one video bars from HP, under the Poly name, with a camera, microphones, speakers and video apps built in.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase. HP's guide says a provider mode such as Teams Rooms, Zoom Rooms or Google Meet needs an account and a license per the provider's requirements.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone, any HDMI screen.",
        other: "HP's own bars: Studio X32 for huddle or small rooms, X52 for mid-sized rooms and X72 for large rooms, with a TC8 or TC10 touch controller.",
      },
      {
        criterion: "Meeting platforms",
        croom: "Zoom and Google Meet.",
        other: "Each bar's page lists it as certified for Microsoft Teams, Zoom and Google Meet. HP's guide also names Dialpad, GoToRoom, RingCentral Rooms and Tencent, not all on every system.",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "Microsoft Teams Rooms is one of the provider modes in HP's guide.",
        edge: "other",
      },
      {
        criterion: "SIP and H.323 calls",
        croom: "Not supported.",
        other: "Poly Video Mode, the default, offers standards-based video conferencing over SIP and H.323.",
        edge: "other",
      },
      {
        criterion: "Using your own laptop",
        croom: "Laptop mode, through a USB switch and a relay on the room device. It blocks the room's calendar for that time.",
        other: "Poly Device Mode: a laptop connected over USB uses the bar as its external camera, microphone and speaker.",
      },
      {
        criterion: "Table controller and door display",
        croom: "A table screen and a door sign served by the room device, on a second Pi, a tablet or a wall panel.",
        other: "The TC10 touch controller. Paired with a video system it controls the room; on its own outside a room it runs Zoom Rooms Scheduler or a Microsoft Teams panel.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "HP Poly Lens, a cloud service: inventory, monitoring, troubleshooting and software updates for HP Poly devices from one place, with single sign-on.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "HP sells HP Poly+ support, with 24x7 technical support and advance hardware replacement. The pages we read state no warranty length.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "Systems register with HP Poly Lens in the cloud. For Google Meet, HP's guide has the system registered in the Google Workspace admin portal.",
      },
    ],
    chooseOther: [
      "You want a finished video bar sized for the room, rather than a kit of parts.",
      "Your organization meets on Microsoft Teams, or the room must place SIP or H.323 calls.",
      "You want your platform's own certified room software, with its admin tools.",
      "You want cloud management of every device, and a vendor's support plan with hardware replacement.",
      "Nobody on the team has time to assemble, install and maintain a room system.",
    ],
    chooseCroom: [
      "You have a small room, and a Raspberry Pi with a USB camera and speakerphone is enough.",
      "Your organization runs on Google Workspace and meets on Google Meet or on your own Zoom account.",
      "You want no room license from any platform and no vendor account for the room system.",
      "You want open-source software you can read and change, and you are ready to maintain it yourself.",
    ],
    faq: [
      {
        q: "Does a Poly Studio X need a license?",
        a: "HP's Poly Partner Mode guide says that to use the system in a third-party provider mode, such as Teams Rooms, Zoom Rooms or Google Meet, you must have an account and license per the provider's requirements. For Google Meet it says you need a Google Workspace account with Google Meet licenses. By default the system is set to Poly Video Mode.",
      },
      {
        q: "Can a Poly Studio X join Zoom, Teams and Google Meet?",
        a: "Each Studio X page lists the bar as certified for Microsoft Teams, Zoom and Google Meet, and the Studio X32 page says the cloud video apps are built in, with no PC or separate gateway required. HP's guide describes choosing one provider at setup and changing it later in the system's web interface, after which the system restarts.",
      },
      {
        q: "Is Croom certified for Zoom or Google Meet?",
        a: "No. Croom is an independent open-source project. It joins Zoom through Zoom's Meeting SDK and Google Meet as a signed-in Google Workspace user, without any certification from either company.",
      },
      {
        q: "Can Croom place SIP or H.323 calls?",
        a: "No. Croom joins Zoom and Google Meet meetings only. For any other call, Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table, in rooms fitted with its USB switch.",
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
    updated: "2026-11-29",
  },

  // ─────────────────────────── Yealink MeetingBar ───────────────────────────
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-yealink-meetingbar",
    competitor: "yealink-meetingbar",
    competitorName: "Yealink MeetingBar",
    competitorUrl: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a40",
    title: "Croom vs Yealink MeetingBar: a certified Teams or Zoom bar, or an open-source room you build?",
    metaTitle: "Croom vs Yealink MeetingBar: A Fair Comparison",
    description:
      "Yealink MeetingBar video bars are certified for Microsoft Teams and Zoom and run on Android. Croom is free software for a Raspberry Pi: Zoom and Google Meet.",
    intro:
      "Yealink's MeetingBar is a family of all-in-one video bars based on Android: the MeetingBar A40 for small rooms and the A50 for medium to large rooms, sold as Microsoft Teams Rooms on Android devices, and the A40 also as a Zoom Rooms appliance. Croom is free open-source software that builds a room from a Raspberry Pi and a USB camera and speakerphone you choose.",
    verdict:
      "A MeetingBar is the better choice if your organization meets on Microsoft Teams, or wants a finished, certified Zoom Rooms device with a two-year hardware warranty. Croom fits a small team on Google Workspace that meets on Google Meet or on its own Zoom account: the MeetingBar pages we read name Microsoft Teams and Zoom as platforms, and do not mention Google Meet. Croom is a young project with no vendor support, and you install and maintain it yourself.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware: all-in-one video bars based on Android 13, sold as Microsoft Teams Rooms on Android devices or as Zoom Rooms appliances.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase. Yealink's how-to page says both Zoom Rooms and Microsoft Teams Rooms require licenses for the respective platforms.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone, any HDMI screen.",
        other: "Yealink's own bars: the MeetingBar A40 for small rooms and the A50 for medium to large rooms, with the CTP25 touch console.",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "The A40 and A50 are sold as Microsoft Teams Rooms on Android devices. Yealink says the A40 and its CTP25 console are certified for Microsoft Teams.",
        edge: "other",
      },
      {
        criterion: "Zoom meetings",
        croom: "Joined through Zoom's Meeting SDK. Meetings on your own Zoom account work. Meetings hosted by another account need your own Meeting SDK app approved by Zoom's review.",
        other: "The MeetingBar A40 is also sold as a Zoom Rooms appliance, and Yealink says it is certified for Zoom.",
        edge: "other",
      },
      {
        criterion: "Google Meet meetings",
        croom: "The room joins signed in as its own Google Workspace user, with mute, camera, captions, layout, chat and host actions from the table.",
        other: "The MeetingBar pages we read do not mention Google Meet. For another conferencing app, Yealink's answer is BYOD mode: a laptop runs the call with the bar as its camera and audio.",
      },
      {
        criterion: "SIP and H.323 calls",
        croom: "Not supported.",
        other: "General Mode makes and receives SIP and H.323 calls. Yealink lists it for the MeetingBar A10, A30 and A40 and the MeetingBoard series.",
        edge: "other",
      },
      {
        criterion: "Using your own laptop",
        croom: "Laptop mode, through a USB switch and a relay on the room device. It blocks the room's calendar for that time.",
        other: "Wired BYOD mode: a laptop on a USB-C cable uses the bar as its camera, microphone and speaker.",
      },
      {
        criterion: "Table controller and door display",
        croom: "A table screen and a door sign served by the room device, on a second Pi, a tablet or a wall panel.",
        other: "The CTP25 touch console, on the desk or the wall. Yealink's product list also has the RoomPanel E2, a meeting room scheduling panel.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "Yealink Management Cloud Service, or the platform's own console, such as the Teams admin center: firmware updates in bulk, alarms by email and scheduled tasks.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A two-year hardware warranty by default, per Yealink's PrimeCare page for its Teams and Zoom room systems. PrimeCare, resold by certified partners in some regions, adds priority support and next-business-day replacement.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "Yealink Management Cloud Service runs on Microsoft Azure. A bar set up for Teams Rooms or Zoom Rooms is signed in or activated with that platform.",
      },
    ],
    chooseOther: [
      "Your organization meets on Microsoft Teams. Croom does not join Teams meetings.",
      "You want a certified Zoom Rooms appliance, not a room that joins Zoom through an SDK app you file yourself.",
      "You want a finished device with a two-year hardware warranty rather than a kit of parts.",
      "The room must place SIP or H.323 calls.",
      "Your security policy does not allow room controls served over plain HTTP with no sign-in.",
    ],
    chooseCroom: [
      "Your organization runs on Google Workspace and meets on Google Meet, which the MeetingBar pages we read do not mention.",
      "You want no room license from any platform and no vendor account for the room system.",
      "You want to use a Raspberry Pi and a USB camera and speakerphone you already own or can choose freely.",
      "You want open-source software you can read and change, and you are ready to maintain it yourself.",
    ],
    faq: [
      {
        q: "Does a Yealink MeetingBar need a license?",
        a: "Yealink's how-to page for connecting its devices says both Zoom Rooms and Microsoft Teams Rooms require specific licenses for the respective platforms: a Zoom Rooms license, or a Microsoft Teams Rooms license from the Microsoft 365 admin center.",
      },
      {
        q: "Can a MeetingBar join Google Meet?",
        a: "The MeetingBar A40 and A50 pages we read name Microsoft Teams and Zoom, and do not mention Google Meet. For a third-party conferencing app, Yealink's A50 page answers with BYOD mode: connect a laptop to the bar, open the app, and select the bar as the audio and video device.",
      },
      {
        q: "Is Croom certified for Zoom or Google Meet?",
        a: "No. Croom is an independent open-source project. It joins Zoom through Zoom's Meeting SDK and Google Meet as a signed-in Google Workspace user, without any certification from either company.",
      },
      {
        q: "Can Croom join Microsoft Teams meetings like a MeetingBar?",
        a: "No. Croom does not support Teams. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table for those calls.",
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
    updated: "2026-11-29",
  },

  // ───────────────────────────── Joan ─────────────────────────────
  // Joan books rooms and shows them at the door; it does not run the meeting. The page compares it with Croom's door sign and booking.
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-joan",
    competitor: "joan",
    competitorName: "Joan",
    competitorUrl: "https://getjoan.com/",
    title: "Croom vs Joan: a room booking display, or a room system with a door sign?",
    metaTitle: "Croom vs Joan: Room Booking Display or Room System?",
    description:
      "Joan is a room booking platform with ePaper door displays and a subscription per device. Croom is a free room system whose door sign books Google Calendar.",
    intro:
      "Joan is a workplace platform for booking rooms, desks, parking and assets, with its own ePaper displays for meeting room doors. Its pages describe booking and displays, not a camera or a way to join a video call. Croom is free open-source software that runs the meeting on the room's TV and also serves a door sign. So this page compares one part of Croom, its door sign and booking, with what Joan is made for.",
    verdict:
      "For booking alone, Joan does much more than Croom. It syncs with Google Workspace, Microsoft 365 and Exchange, releases rooms nobody checked in to, shows usage analytics, and its ePaper displays run on a battery with no cable. Croom's door sign is one page served by the room computer. It books a Google calendar only, on a screen you supply and power, and it is open on the local network over plain HTTP. Croom makes sense when you want the room's video system and its door sign from one free project you host yourself, and you accept a young project with no vendor support.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) for the room computer behind the TV. It joins the meeting and serves a table screen and a door sign.",
        other: "A cloud platform for booking rooms, desks, parking and assets, with visitor management and digital signage, and Joan's own ePaper door displays.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A subscription. One plan covers users and device licenses, and every screen connected to Joan needs a device license. The hardware is bought separately. Joan offers a 30-day free trial.",
        edge: "croom",
      },
      {
        criterion: "Door display hardware",
        croom: "Any small screen with a browser, on power and the network. On an SMT1019 wall panel, an app also lights the panel's edge in the status color.",
        other: "Joan's ePaper displays. The Joan 6 Pro is wireless, with a battery Joan says lasts up to 6 months on a charge, and has an optional PoE mount. Joan also runs on tablets and LCD displays.",
        edge: "other",
      },
      {
        criterion: "Video meetings",
        croom: "The room joins Zoom and Google Meet on its TV, with the controls on the table screen.",
        other: "Not what Joan is for. The pages we read describe no camera, no microphone and no way to join a call from a Joan device.",
        edge: "croom",
      },
      {
        criterion: "Calendar",
        croom: "Google Calendar, with booking from the room's screens. A Microsoft 365 room mailbox is read only, and that is tested against a stand-in only.",
        other: "Google Workspace, Microsoft 365, Exchange and iCal.",
        edge: "other",
      },
      {
        criterion: "Booking at the door",
        croom: "Use now and Book on the door sign, for 15 minutes to 4 hours, today or on one of the next six days. It needs Google Calendar.",
        other: "Walk-up booking on the display for 15, 30, 45 or 60 minutes, with no app and no login.",
      },
      {
        criterion: "Check-in and release of unused rooms",
        croom: "Releasing a booking nobody came to exists, with a camera that counts the people in the room. It is off by default and tested against stand-ins only.",
        other: "Check-in at the door, and rooms released automatically when nobody checks in within the window you set.",
        edge: "other",
      },
      {
        criterion: "Other ways to book",
        croom: "Google Calendar itself, and the room's table screen.",
        other: "A mobile app, the MyJoan web portal, Outlook or Google Calendar, and a bot for Microsoft Teams and Slack.",
        edge: "other",
      },
      {
        criterion: "Usage analytics",
        croom: "No booking analytics. The dashboard you host shows each room's status and its meetings, and how many people the camera counted where that is switched on.",
        other: "Utilization rates, peak demand and no-show trends by room, floor or building.",
        edge: "other",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "The MyJoan web portal, with single sign-on through Google or Microsoft 365 and role-based access. Devices and servers talk over TLS 1.3.",
        edge: "other",
      },
      {
        criterion: "Where the data is",
        croom: "On the room computer. No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "In Joan's cloud, hosted in EU data centers on Google Cloud. Joan stores room calendar events for the next three months, with organizers' and attendees' names and email addresses.",
      },
      {
        criterion: "Certification and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A commercial product from Visionect, which holds ISO/IEC 27001:2022 certification. The Joan 6 Pro page lists a one-year limited warranty.",
        edge: "other",
      },
    ],
    chooseOther: [
      "You only need room booking and door displays. The rooms already have a video system, or need none.",
      "Your room calendars are in Microsoft 365 or Exchange. Croom only reads a Microsoft 365 room mailbox, and has not yet been tried against a real one.",
      "You want displays that run for months on a battery, with no cable to the door.",
      "You want check-in, automatic release of unused rooms and usage analytics across many rooms.",
      "You also want desk booking, visitor management or digital signage from the same product.",
      "Your security policy does not allow pages served over plain HTTP with no sign-in.",
    ],
    chooseCroom: [
      "You want the room's video system and its door sign from one project, with no subscription for either.",
      "Your rooms are booked in Google Calendar, and booking at the door and on the table is all you need.",
      "You want bookings to stay between the room computer and Google, with no other cloud service in between.",
      "You have a tablet or a wall panel to put by the door, with power and the network.",
      "Your rooms are on a network you trust, and you accept a young project with no vendor support.",
    ],
    faq: [
      {
        q: "Does Joan join video meetings?",
        a: "Joan's pages describe a platform for booking rooms, desks, parking and assets, with visitor management and digital signage. The pages we read describe no camera, microphone or way to join a call from a Joan device. Its Zoom integration is described as showing a Zoom Room's calendar events on Joan devices.",
      },
      {
        q: "Does a Joan display need a subscription?",
        a: "Yes, according to Joan's pages. The Joan 6 Pro page says the device needs a subscription, with one Joan device license for each screen or panel. The pricing page says the display itself is bought separately, and that people who book rooms through Outlook or Google Calendar are not billed as users.",
      },
      {
        q: "Can Croom's door sign be used without the rest of Croom?",
        a: "No. The door sign is a page served by the room computer, at its address ending in /sign, and it shows that one room. There is no hosted version and no central booking service: each room serves its own sign.",
      },
      {
        q: "Can Croom book a room in a Microsoft 365 calendar?",
        a: "No. A room can read a Microsoft 365 room mailbox and show its bookings, and the door sign then says Book this room in Outlook where the buttons would be. Reading a Microsoft 365 calendar is tested against a stand-in only, not yet against a real tenant.",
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
    updated: "2026-11-29",
  },
];
