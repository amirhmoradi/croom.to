import type { Guide } from "./types";

// Indonesian guides, translated from lib/guides/en.ts. Addressed as "Anda".
// Plain text only: no links, no HTML, no markdown.
// Names of buttons and screens stay in English, as on the product's own screens
// and in the Google, Zoom and TV menus the steps point to.
// 10.0.0.21 stands for the room device's address and 10.0.0.50 for the dashboard's, as in the manuals.

export const GUIDES_ID: Guide[] = [
  {
    slug: "raspberry-pi-conference-room-system",
    topic: "pi-room",
    title: "Cara mengubah Raspberry Pi menjadi sistem ruang rapat",
    metaTitle: "Mengubah Raspberry Pi menjadi sistem ruang rapat",
    description:
      "Ubah Raspberry Pi di belakang TV menjadi sistem ruang rapat: satu perintah instalasi, alamat di TV, panggilan pertama, lalu layar meja dan pintu.",
    intro:
      "Croom mengubah Raspberry Pi di belakang TV ruangan menjadi sistem ruang rapat untuk Zoom dan Google Meet. Awali dengan langkah mulai cepat: satu ruangan, satu perintah. Untuk beberapa ruangan, setiap ruangan mendapat konfigurasi yang disiapkan lebih dulu, dijelaskan lebih jauh di bawah.",
    body: [
      { type: "h2", text: "Yang Anda perlukan" },
      {
        type: "list",
        items: [
          "Raspberry Pi 4 (4 GB) atau Pi 5, adaptor daya resminya, dan kartu microSD 32 GB. PC bisa menggantikannya, dengan Debian 13 atau Ubuntu 24.04 LTS yang diinstal tanpa desktop: instalasi itu hanya diverifikasi di container, belum pada perangkat keras PC sungguhan.",
          "Kabel HDMI ke TV ruangan, serta kamera USB dan speakerphone. Croom dibangun dengan Logitech MeetUp; kamera USB dan speakerphone apa pun bisa bergabung ke rapat.",
          "Ponsel atau laptop Anda, di jaringan yang sama dengan komputer ruangan.",
          "Untuk panggilan pertama, salah satu dari dua hal ini: akun Google untuk ruangan, untuk bergabung ke Google Meet, atau kunci sebuah aplikasi Zoom Meeting SDK, untuk bergabung ke Zoom.",
        ],
      },
      { type: "h2", text: "Tulis Raspberry Pi OS ke kartu" },
      {
        type: "steps",
        items: [
          "Di komputer Anda, buka Raspberry Pi Imager. Pilih model Pi Anda, lalu Raspberry Pi OS (64-bit) dengan desktop, dan kartu microSD Anda.",
          "Saat Imager menawarkan kustomisasi, isi hostname misalnya croom-room-1, nama pengguna pi dengan kata sandi yang Anda simpan, jaringan Wi-Fi Anda, dan zona waktu Anda, lalu aktifkan SSH. Tulis kartunya.",
          "Masukkan kartu ke Pi. Sambungkan TV lewat HDMI serta kamera dan speakerphone lewat USB, lalu sambungkan daya. Tunggu sampai desktop muncul di TV.",
          "Buka Preferences, lalu Raspberry Pi Configuration, lalu System, dan aktifkan Auto Login, supaya ruangan pulih sendiri setelah listrik padam.",
        ],
      },
      { type: "h2", text: "Mulai cepat: satu ruangan" },
      {
        type: "p",
        text: "Buka terminal di komputer ruangan, atau sambungkan lewat SSH, sebagai pengguna yang biasa dipakai di komputer itu. Tidak ada file yang perlu diedit:",
      },
      {
        type: "code",
        text: "curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash\nsudo reboot",
      },
      {
        type: "p",
        text: "Prosesnya memakan waktu beberapa menit: perangkat lunak ruangan dan sebuah browser diunduh. Tanpa nama, ruangan dinamai menurut nama mesinnya. Untuk memberinya nama, ganti bagian akhir baris pertama dengan ini:",
      },
      {
        type: "code",
        text: "| sudo bash -s -- --name \"Board room\"",
      },
      { type: "visual", name: "first-run-tv" },
      {
        type: "steps",
        items: [
          "Setelah restart, TV menampilkan Set up this room dan alamat halaman ruangan dalam huruf besar, dengan alamat yang sama sebagai kode QR di sampingnya.",
          "Buka alamat itu di ponsel atau laptop Anda, atau arahkan kamera ponsel ke kodenya. Pada ruangan baru, halaman ruangan menampilkan Get started.",
          "Untuk Google Meet, ketuk Sign in to Google. Pertama kali, Anda memilih PIN 4 sampai 8 digit. Halaman login Google terbuka di TV, ponsel Anda menjadi touchpad untuknya, dan Type on the TV memunculkan keyboard. Login sebagai akun Google ruangan, lalu ketuk Done.",
          "Untuk Zoom, ketuk Add Zoom keys, lalu Type the keys. Masukkan SDK key dan SDK secret, ketuk Save the keys, lalu Restart now.",
          "Di bawah Join with a link, tempel tautan atau ketik ID rapat Zoom atau kode Meet, lalu ketuk Join. TV menampilkan rapat, dan ponsel Anda menampilkan kontrolnya.",
        ],
      },
      { type: "visual", name: "get-started" },
      {
        type: "p",
        text: "Setelah panggilan pertama ruangan, TV kembali ke screensaver dan Get started hilang dari halaman ruangan. Kalender, kontrol TV, layar meja, papan pintu, dan dasbor masing-masing bisa ditambahkan nanti: semuanya ada di Options (opsi), lalu Settings (pengaturan).",
      },
      {
        type: "warning",
        text: "Terus terang, proyek ini belum mencoba langkah mulai cepat ini pada perangkat keras sungguhan. Langkah ini dijalankan di container Debian 13 setiap kali ada perubahan, sampai alamat tampil di TV dan Get started tampil di halaman ruangan.",
      },
      { type: "h2", text: "Beberapa ruangan: konfigurasi yang disiapkan" },
      {
        type: "p",
        text: "Untuk banyak ruangan, siapkan dasbor Croom lebih dulu: konfigurasi setiap ruangan meminta alamat dasbor dan sebuah token. Beri setiap Pi alamat tetap di router Anda (reservasi DHCP), supaya layar lain selalu bisa menemukannya. Lalu, di terminal di Pi sebagai pengguna desktop, ambil perangkat lunaknya dan buat file konfigurasi ruangan:",
      },
      {
        type: "code",
        text: "sudo apt update && sudo apt install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\ncp deploy/rooms/room-1.yaml ~/room.yaml\nnano ~/room.yaml",
      },
      {
        type: "p",
        text: "Di file itu, isi nama ruangan dan ganti tiga nilai REPLACE: alamat dasbor di port 3001, token pendaftaran dari halaman Provisioning di dasbor, dan alamat Google Calendar ruangan. Jika alamat kalender dibiarkan apa adanya, ruangan hanya bekerja dengan tautan yang diketik sampai Anda menambahkannya di Settings. Lalu instal dan jalankan ruangan:",
      },
      {
        type: "code",
        text: "sudo bash installer/install.sh --config ~/room.yaml\nsudo systemctl start croom",
      },
      {
        type: "p",
        text: "Installer memerlukan 10 sampai 20 menit. Jalankan dengan sudo dari akun pengguna desktop, karena layanan berjalan sebagai pengguna itu. Setelah layanan berjalan, screensaver ruangan memenuhi TV dengan nama ruangan, statusnya, dan jam.",
      },
      {
        type: "p",
        text: "Lalu buka http://croom-room-1.local:8080, atau alamat IP Pi diikuti :8080, di laptop atau ponsel yang berada di jaringan kantor. Ketuk Options, lalu Settings: pertama kali, Anda diminta memilih PIN 4 sampai 8 digit, yang membuka semua pengaturan ruangan. Terus terang, percobaan bergabung yang pertama mungkin ditolak. Zoom menolak ruangan sebagai tamu otomatis sampai kunci Zoom-nya ada di perangkat, dan Google Meet mengharuskan ruangan login satu kali sebagai pengguna Google Workspace miliknya sendiri. Masing-masing punya panduan sendiri, begitu juga Google Calendar.",
      },
      { type: "h2", text: "Arahkan layar meja dan papan pintu ke perangkat" },
      {
        type: "p",
        text: "Kedua layar itu tidak disambungkan dengan kabel ke Pi: masing-masing hanya perlu browser, daya, dan jaringan. Untuk layar meja di Raspberry Pi kedua dengan layar sentuh, clone repositori di Pi itu seperti di atas dan jalankan perintah ini dengan alamat Pi ruangan:",
      },
      {
        type: "code",
        text: "sudo bash installer/install-kiosk.sh --url http://<device>:8080/",
      },
      {
        type: "p",
        text: "Halaman ruangan lalu terbuka layar penuh setiap kali login, dengan keyboard di layar miliknya sendiri. Di halaman itu, ketuk Options, lalu Settings, lalu Software, dan ketuk Allow di samping Pi baru di bawah Devices waiting to join. Di tablet, atur halaman awal browser kiosk ke alamat yang sama. Untuk pintu, atur halaman awal sebuah layar kecil ke alamat itu dengan akhiran /sign, misalnya http://10.0.0.21:8080/sign. Gunakan alamat IP di layar-layar itu: banyak tablet tidak bisa menemukan nama .local.",
      },
      {
        type: "warning",
        text: "Halaman ruangan memang sengaja terbuka di jaringan lokal, lewat HTTP biasa. Siapa pun yang bisa menjangkau port 8080 dapat mengendalikan rapat dan membaca judulnya. Hanya Settings yang dilindungi PIN. Tempatkan ruangan di jaringan yang Anda percayai.",
      },
    ],
    faq: [
      {
        q: "Raspberry Pi dan sistem apa yang diperlukan?",
        a: "Raspberry Pi 4 dengan 4 GB atau Pi 5, yang menjalankan Raspberry Pi OS 64-bit dengan desktop, Bookworm atau Trixie. Atau PC (x86-64) dengan Debian 13 atau Ubuntu 24.04 LTS, diinstal tanpa desktop: instalasi itu hanya diverifikasi di container, dan PC tidak punya switch laptop.",
      },
      {
        q: "Apakah ruangan bergabung ke rapat dengan sendirinya?",
        a: "Tidak. Tidak ada yang bergabung ke rapat atau keluar dari rapat dengan sendirinya. Seseorang menekan Join now, yang ditawarkan mulai sepuluh menit sebelum pemesanan.",
      },
      {
        q: "Bisakah ruangan bergabung ke Microsoft Teams atau Webex?",
        a: "Belum. Ruangan bergabung ke Zoom dan Google Meet. Untuk panggilan lain, Laptop mode bisa meminjamkan kamera dan TV ruangan ke laptop di meja, di ruangan yang dilengkapi switch USB-nya.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "connect-meeting-room-google-calendar",
    topic: "google-calendar",
    title: "Cara menghubungkan ruang rapat ke Google Calendar",
    metaTitle: "Cara menghubungkan ruang rapat ke Google Calendar",
    description:
      "Tampilkan pemesanan Google Calendar ruang rapat di layarnya: resource ruangan, satu akun layanan dan kuncinya, berbagi tiap kalender, lalu pemeriksaan.",
    intro:
      "Croom membaca kalender Google Workspace milik setiap ruangan, sehingga pemesanan tampil di layar meja dan papan pintu, dan Join now bergabung ke rapatnya. Bagian Google dikerjakan sekali untuk semua ruangan dan memakan waktu sekitar 30 menit. Bagian perangkat memakan waktu sekitar lima menit per ruangan.",
    body: [
      { type: "h2", text: "Buat ruangan sebagai resource" },
      {
        type: "p",
        text: "Anda memerlukan super admin Google Workspace, atau seseorang yang bisa mengelola Buildings and resources dan membuat project Google Cloud.",
      },
      {
        type: "steps",
        items: [
          "Buka konsol Admin di admin.google.com, lalu Directory, lalu Buildings and resources, lalu Manage resources.",
          "Di bawah Buildings, tekan Add building satu kali dan isi nama, alamat, dan lantainya.",
          "Di bawah Resources, tekan Add new resource untuk setiap ruangan. Pilih kategori Meeting space (room) dan jenis Conference room, lalu beri nama yang sama dengan yang dipakai perangkat, misalnya Room 1.",
          "Buka setiap ruangan dan salin Resource email-nya, yang berakhiran @resource.calendar.google.com. Inilah alamat kalender ruangan.",
        ],
      },
      { type: "h2", text: "Buat satu akun layanan dan kuncinya" },
      {
        type: "steps",
        items: [
          "Buka konsol Cloud di console.cloud.google.com, buat project baru bernama Croom, dan pastikan project itu terpilih.",
          "Buka APIs & Services, lalu Library, cari Google Calendar API, dan tekan Enable.",
          "Buka IAM & Admin, lalu Service accounts. Tekan Create service account, beri nama croom-rooms, tekan Create and continue, lewati bagian peran, dan tekan Done.",
          "Buka akun itu, masuk ke Keys, tekan Add key, lalu Create new key, dan pilih JSON. Sebuah file terunduh. Ganti namanya menjadi google-service-account.json.",
          "Salin email akun itu. Akhirannya .iam.gserviceaccount.com.",
        ],
      },
      {
        type: "tip",
        text: "Jika Google mengatakan pembuatan kunci tidak diizinkan, berarti kebijakan organisasi Disable service account key creation sedang aktif, dan itu bawaan untuk organisasi Google Cloud yang lebih baru. Di IAM & Admin, lalu Organization policies, matikan penerapannya untuk project Croom dan buat kuncinya lagi.",
      },
      {
        type: "warning",
        text: "Kunci ini adalah kata sandi untuk kalender ruangan. Jangan kirim lewat email atau chat, salin langsung ke perangkat, dan hapus salinan hasil unduhan sesudahnya.",
      },
      { type: "h2", text: "Bagikan setiap kalender ruangan" },
      {
        type: "steps",
        items: [
          "Satu kali saja, di konsol Admin, buka Apps, lalu Google Workspace, lalu Calendar, lalu Sharing settings. Di bawah External sharing options for secondary calendars pilih Share all information, and outsiders can change calendars. Kalender ruangan terhitung sebagai kalender sekunder, dan akun layanan adalah alamat dari luar.",
          "Buka calendar.google.com. Di samping Other calendars tekan +, pilih Browse resources, dan centang ruangan-ruangannya.",
          "Untuk setiap ruangan, buka Settings and sharing. Di bawah Share with specific people or groups, tambahkan email akun layanan dan atur izinnya ke Make changes to events.",
        ],
      },
      {
        type: "p",
        text: "Make changes to events adalah izin tambahan yang diperlukan untuk memesan dari layar. Ruangan yang dibagikan dengan See all event details tetap menampilkan pemesanannya, tetapi tidak bisa dipesan dari papan pintu atau meja: yang dipesan di sana tertahan di perangkat sampai pengaturan berbaginya diubah.",
      },
      { type: "h2", text: "Masukkan kunci ke perangkat dari Settings" },
      {
        type: "steps",
        items: [
          "Di layar meja, atau di browser laptop pada alamat halaman ruangan, ketuk Options, lalu Settings, masukkan PIN, dan buka Calendar.",
          "Masukkan alamat kalender ruangan.",
          "Berikan kuncinya dengan Upload dari laptop, atau dengan From USB stick, dengan file .json di folder teratas flashdisk yang dicolokkan ke Pi ruangan. Sesudahnya halaman hanya menampilkan milik siapa kunci itu dan kapan disimpan.",
          "Halaman menampilkan Saved: applies after a restart. Ketuk Restart now.",
        ],
      },
      { type: "h2", text: "Periksa hasilnya" },
      {
        type: "p",
        text: "Buka Settings, lalu Check, dan ketuk Calendar. Jawabannya menyebut akun yang dipakai untuk terhubung, kalender ruangan, dan pemesanan berikutnya, serta mengatakan apakah papan pintu dan halaman ruangan bisa memesan di kalender ini. Pemeriksaan yang sama bisa dijalankan dari terminal di Pi:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-calendar -c /etc/croom/config.yaml",
      },
      {
        type: "p",
        text: "Lalu buat acara percobaan di Google Calendar beberapa menit dari sekarang, dengan ruangan ditambahkan di bawah Rooms dan sebuah tautan Google Meet atau Zoom. Dalam satu menit halaman ruangan mencantumkannya di bawah Today, dan sepuluh menit sebelum mulai halaman itu menampilkan Join now.",
      },
    ],
    faq: [
      {
        q: "Apakah ini bisa tanpa Google Workspace?",
        a: "Panduan ini memerlukannya: setiap ruangan adalah resource ruangan di konsol Admin Google Workspace. Sebagai gantinya, ruangan bisa membaca kotak surat ruangan Microsoft 365. Ruangan lalu menampilkan pemesanan dan bergabung ke rapatnya, tetapi tidak bisa memesan dari layarnya sendiri, dan jalur itu hanya diuji dengan simulasi. Langkah-langkahnya ada di docs/reference.md dalam repositori.",
      },
      {
        q: "Apa yang bisa dilakukan kunci itu?",
        a: "Kunci itu hanya bisa membaca dan memesan di kalender yang Anda bagikan kepadanya. Kunci tetap di perangkat ruangan. Untuk mencabut aksesnya, hapus kunci itu di halaman Keys akun layanan di konsol Cloud.",
      },
      {
        q: "Apa yang terjadi saat Google tidak bisa dijangkau?",
        a: "Ruangan menyimpan salinan lokal jadwal harinya dan tetap bekerja. Pemesanan yang dibuat di layarnya disimpan di perangkat dan dikirim ke Google Calendar begitu Google bisa dijangkau lagi.",
      },
      {
        q: "Mengapa sebuah pemesanan tidak muncul di layar ruangan?",
        a: "Ruangan tidak ditambahkan ke acara, ruangan menolaknya karena waktu itu sudah terisi, atau acaranya lebih dari 7 hari lagi. Pemesanan yang dibatalkan tidak pernah tampil.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "conference-room-join-google-meet",
    topic: "google-meet",
    title: "Cara membuat ruang rapat bergabung ke Google Meet tanpa ada orang yang login",
    metaTitle: "Bergabung ke Google Meet dari perangkat ruang rapat",
    description:
      "Google Meet menolak tamu otomatis. Beri setiap ruangan pengguna Workspace sendiri, jaga agar sesinya tidak kedaluwarsa, dan login sekali dari meja.",
    intro:
      "Google Meet menolak tamu yang datang lewat browser otomatis, padahal begitulah cara perangkat ruangan bergabung. Jalan keluarnya adalah memberi setiap ruangan pengguna Google Workspace miliknya sendiri dan login satu kali. Setelah itu, orang di ruangan cukup menekan Join now.",
    body: [
      { type: "h2", text: "Mengapa Meet menolak tamu otomatis" },
      {
        type: "p",
        text: "Meet menerima browser seseorang sebagai tamu. Meet menolak browser yang sama ketika browser itu dikendalikan perangkat lunak, dengan pesan “You can't join this video call”, karena browser yang dikendalikan memberi tahu bahwa dirinya otomatis. Croom tidak pernah menyamarkan browsernya untuk mengakali hal itu. Sebagai gantinya, ruangan bergabung dalam keadaan login sebagai pengguna Workspace, dari profil browser yang disimpan di perangkat. Ruangan yang sudah login bergabung ke rapat organisasi Anda tanpa perlu meminta izin masuk, dan meminta izin bergabung ke rapat pihak lain dengan namanya sendiri.",
      },
      { type: "h2", text: "Satu pengguna Workspace per ruangan" },
      {
        type: "steps",
        items: [
          "Di konsol Admin buka Directory, lalu Users, lalu Add new user. Misalnya: nama depan Room, nama belakang 1, email utama room1@example.com.",
          "Buat sendiri kata sandi yang kuat, jangan biarkan Google membuatkan kata sandi yang harus diganti saat login pertama.",
          "Ulangi untuk setiap ruangan. Nama tampilan adalah yang dilihat host saat ruangan bergabung, jadi samakan dengan nama ruangan.",
        ],
      },
      {
        type: "p",
        text: "Ini memakan satu lisensi pengguna Workspace per ruangan; lisensi edisi apa pun bisa dipakai. Satu akun bersama untuk semua ruangan memang lebih murah, tetapi semua ruangan akan muncul dengan satu nama di panggilan dan tidak ada yang bisa membedakan ruangan mana yang mana.",
      },
      { type: "h2", text: "Sesi yang tidak kedaluwarsa" },
      {
        type: "steps",
        items: [
          "Di Directory, lalu Organizational units, buat unit bernama Meeting rooms. Pilih pengguna ruangan di daftar pengguna dan pindahkan ke unit itu dengan Change organizational unit.",
          "Di Security, lalu Access and data control, lalu Google session control, pilih unit Meeting rooms dan atur durasi sesi web agar tidak pernah kedaluwarsa, atau pilihan terlama yang tersedia.",
          "Di Security, lalu Authentication, lalu 2-Step Verification, untuk unit yang sama: izinkan pengguna mengaktifkannya, tetapi jangan wajibkan, supaya login satu kali itu hanya perlu kata sandi.",
        ],
      },
      {
        type: "warning",
        text: "Tanpa pengaturan sesi itu, Google mengeluarkan ruangan dari akunnya menurut jadwal Google sendiri dan seseorang harus login lagi di setiap ruangan. Jika sebuah ruangan ter-logout setiap sekitar dua minggu, berarti pengaturan itu tidak diterapkan pada unit Meeting rooms.",
      },
      { type: "h2", text: "Login satu kali, dari meja dan tampil di TV" },
      {
        type: "steps",
        items: [
          "Di layar meja ketuk Options, lalu Settings, masukkan PIN, dan buka Meetings. Jika ruangan belum punya folder login, ketuk Use /var/lib/croom/meet-profile, lalu Restart now.",
          "Ketuk Sign in to Google (login ke Google). Halaman login Google memenuhi TV, dan meja menampilkan touchpad layar penuh dengan Type on the TV, Done, dan Cancel.",
          "Gunakan touchpad untuk mengeklik kolom email di TV, lalu Type on the TV untuk memasukkan alamat ruangan, misalnya room1@example.com. Masukkan kata sandi dan setujui permintaan Google dengan cara yang sama.",
          "Saat Google menampilkan akunnya, ketuk Done. Meja menampilkan Signed in as, disertai alamatnya, dan TV kembali ke screensaver.",
        ],
      },
      {
        type: "p",
        text: "Cancel, atau 15 menit tanpa sentuhan, tidak mengubah apa pun. Login ditolak selama ruangan sedang dalam rapat. Jika meja tidak bisa dipakai, login yang sama bisa dijalankan dari terminal, lewat VNC, dengan layanan ruangan dihentikan lebih dulu. Di sini pi adalah pengguna yang menjalankan layanan:",
      },
      {
        type: "code",
        text: "sudo -u pi DISPLAY=:0 /opt/croom/venv/bin/croom --sign-in-meet -c /etc/croom/config.yaml",
      },
      { type: "h2", text: "Uji hasilnya" },
      {
        type: "p",
        text: "Mulai rapat dari akun di organisasi Anda sendiri, ketik kode atau tautannya di layar meja, dan tekan Join. Ruangan masuk ke panggilan dalam sekitar lima belas detik, dan tidak ada yang perlu mengizinkannya masuk. Untuk rapat yang diselenggarakan organisasi lain atau akun Google pribadi, ruangan meminta bergabung dengan namanya sendiri, dan host punya lima menit untuk mengizinkannya masuk.",
      },
      {
        type: "p",
        text: "Satu batasan yang perlu diketahui: label tombol berbahasa Inggris yang dicari ruangan di halaman panggilan Meet belum dikonfirmasi pada perangkat ruangan sungguhan. Kontrol yang tombolnya tidak ditemukan akan disembunyikan, bukan ditekan secara keliru.",
      },
    ],
    faq: [
      {
        q: "Apa yang bisa dilakukan ruangan dalam panggilan Meet dari meja?",
        a: "Bisukan, kamera, angkat tangan, subtitel, tata letak, reaksi, daftar peserta dengan Pin, chat, dan tindakan host. Meja hanya menampilkan apa yang ditawarkan Meet kepada ruangan pada saat itu.",
      },
      {
        q: "Di mana sesi login disimpan?",
        a: "Di perangkat ruangan, di /var/lib/croom/meet-profile, yang hanya dimiliki pengguna layanan ruangan dan tidak ada yang lain. Untuk mencabut akses sebuah ruangan, tangguhkan penggunanya di konsol Admin.",
      },
      {
        q: "Halaman ruangan mengatakan login sudah kedaluwarsa atau belum pernah dilakukan. Lalu bagaimana?",
        a: "Yang muncul adalah halaman login Google, bukan rapatnya. Lakukan Sign in to Google lagi di Settings, lalu Meetings.",
      },
      {
        q: "Google meminta ponsel atau faktor kedua saat login. Mengapa?",
        a: "2-Step Verification diwajibkan untuk pengguna ruangan. Atur unit Meeting rooms agar mengizinkan tetapi tidak mewajibkannya, tunggu beberapa menit, dan coba lagi.",
      },
    ],
    updated: "2026-11-28",
  },
  {
    slug: "join-zoom-meetings-raspberry-pi",
    topic: "zoom",
    title: "Cara bergabung ke rapat Zoom dari Raspberry Pi",
    metaTitle: "Cara bergabung ke rapat Zoom dari Raspberry Pi",
    description:
      "Zoom memblokir tamu otomatis di klien webnya. Bergabunglah dari ruangan Raspberry Pi lewat Meeting SDK Zoom: aplikasi, tinjauan Zoom, file kredensial.",
    intro:
      "Ruangan Croom bergabung ke Zoom lewat Meeting SDK milik Zoom, jalur yang didukung Zoom untuk klien buatan sendiri. Rapat di akun Zoom Anda sendiri langsung berfungsi begitu kunci aplikasi SDK ada di perangkat. Rapat yang diselenggarakan akun lain perlu tinjauan Zoom lebih dulu, dan itu memakan waktu berminggu-minggu.",
    body: [
      { type: "h2", text: "Mengapa klien web publik menolak ruangan" },
      {
        type: "p",
        text: "Perangkat ruangan tidak punya orang di depan keyboard, jadi browsernya dikendalikan perangkat lunak. Klien web publik Zoom menjawab browser seperti itu dengan “Automated bots aren't allowed to join this meeting”. Itu kebijakan Zoom, bukan masalah tata letak halaman, dan Croom tidak menyamarkan browsernya untuk mengakalinya. Ruangan tanpa file kredensial akan beralih ke klien web itu, dan Zoom memblokirnya.",
      },
      { type: "h2", text: "Buat aplikasi Meeting SDK" },
      {
        type: "steps",
        items: [
          "Login ke App Marketplace di marketplace.zoom.us sebagai pemilik akun, atau sebagai admin yang perannya punya izin Zoom for developers. Buka Develop dan pilih Build App.",
          "Pilih General App dan tekan Create. Zoom sudah melebur jenis aplikasi Meeting SDK yang lama ke dalam General App.",
          "Di Basic Information, beri nama, misalnya Croom rooms, dan pilih Admin-managed.",
          "Buka Features dan tab Embed di dalamnya, aktifkan Meeting SDK, lalu simpan. Biarkan tiga tombol geser di bawahnya tetap mati.",
          "Di Scopes, tambahkan user:read:zak:admin. Alur pembuatan tidak mau lanjut jika halaman Scopes kosong.",
          "Di App Credentials, salin Client ID dan Client Secret untuk Development.",
        ],
      },
      { type: "h2", text: "Yang langsung berfungsi dengan akun Anda sendiri" },
      {
        type: "p",
        text: "Pasangan kunci Development langsung bisa bergabung ke rapat yang diselenggarakan di akun Zoom Anda sendiri. Jika hanya rapat seperti itu yang diikuti ruangan Anda, masukkan kedua kunci ke perangkat dan berhenti di sini.",
      },
      { type: "h2", text: "Yang ditambahkan tinjauan Zoom" },
      {
        type: "p",
        text: "Zoom mengizinkan aplikasi SDK bergabung ke rapat yang diselenggarakan akun lain hanya setelah Zoom meninjau aplikasi itu dan, sejak Maret 2026, hanya sebagai pengguna Zoom yang sudah login. Untuk rapat dengan pelanggan dan vendor, Anda perlu tiga hal lagi:",
      },
      {
        type: "list",
        items: [
          "Tinjauan. Pilih Request to publish untuk aplikasinya, isi listing dan sebuah Technical Design Document singkat, pilih audiens External Zoom users, lalu kirim. Setelah disetujui, atur aplikasi ke Unlisted dan gunakan Client ID dan Client Secret untuk Production.",
          "Sebuah aplikasi Server-to-Server OAuth dengan scope user:read:zak:admin dan user:read:token:admin, dalam keadaan aktif. Salin Account ID, Client ID, dan Client Secret-nya.",
          "Satu pengguna Zoom untuk setiap ruangan, berjenis Basic, dengan nama ruangan sebagai nama tampilannya.",
        ],
      },
      {
        type: "p",
        text: "Perkiraan waktunya: tinjauan memakan waktu berminggu-minggu, dan Zoom meminta developer mengajukan setidaknya sebulan sebelumnya. Zoom menghendaki halaman dokumentasi, privasi, dan ketentuan berada di domain terverifikasi milik Anda, serta video demo atau sesi langsung yang memperlihatkan ruangan bergabung. Setiap organisasi mengajukan aplikasinya sendiri; tidak ada aplikasi Croom bersama. Contoh pengajuan lengkap yang bisa ditiru ada di deploy/zoom-marketplace/ dalam repositori.",
      },
      {
        type: "warning",
        text: "Jalur untuk host luar belum diverifikasi pada rapat sungguhan yang diselenggarakan akun lain. Jika Zoom masih menolak setelah persetujuan, jalan cadangannya adalah otorisasi OAuth milik aplikasi SDK itu sendiri, yang belum dibuat.",
      },
      { type: "h2", text: "File kredensial" },
      {
        type: "p",
        text: "Salin deploy/rooms/zoom-credentials.example.json menjadi zoom-credentials.json. Selalu isi sdk_client_id dan sdk_client_secret, dan isi account_id, s2s_client_id, s2s_client_secret, dan room_user untuk rapat luar. Keempatnya satu paket: isi semuanya atau tidak sama sekali. Setiap ruangan mendapat filenya sendiri, karena room_user berbeda.",
      },
      {
        type: "steps",
        items: [
          "Di layar meja ketuk Options, lalu Settings, masukkan PIN, dan buka Meetings.",
          "Berikan filenya dengan upload dari laptop atau dari flashdisk di Pi ruangan, atau ketuk Type the keys untuk kedua kunci SDK.",
          "Ketuk Restart now.",
          "Buka Check dan ketuk Zoom keys. Jawabannya diakhiri dengan Ready.",
        ],
      },
      {
        type: "p",
        text: "Pemeriksaan yang sama bisa dijalankan dari terminal di Pi:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-zoom -c /etc/croom/config.yaml",
      },
    ],
    faq: [
      {
        q: "Apakah setiap ruangan perlu lisensi Zoom berbayar?",
        a: "Tidak. Pengguna Zoom milik ruangan adalah pengguna Basic, yang gratis di akun berbayar. Pengguna itu tidak pernah menjadi host apa pun.",
      },
      {
        q: "Apakah aplikasinya menjadi publik setelah tinjauan Zoom?",
        a: "Tidak. Ditinjau bukan berarti publik. Anda mengatur aplikasi ke Unlisted setelah disetujui. Aplikasi itu tidak punya layar atau login sendiri, jadi tidak berguna tanpa kredensial di perangkat Anda.",
      },
      {
        q: "Apa yang bisa dilakukan ruangan dalam rapat Zoom dari meja?",
        a: "Bisukan, kamera, angkat tangan, reaksi, subtitel, tampilan galeri atau pembicara, sembunyikan tampilan diri, peserta, chat (hanya baca), kontrol host, dan Magnify untuk memperbesar layar yang dibagikan sampai 4 kali. Label tombol yang dicarinya dibaca dari file klien web Zoom 6.5.0, belum dari rapat sungguhan; kontrol yang tombolnya tidak ditemukan akan disembunyikan, bukan ditekan secara keliru.",
      },
      {
        q: "Di mana kode sandi rapat dimasukkan?",
        a: "Kode sandi bisa ada di tautan, di teks undangan yang ditempel ke pemesanan, atau diketik di kolom Passcode yang muncul di layar meja untuk ID rapat saja atau tautan tanpa kode sandi.",
      },
    ],
    updated: "2026-11-28",
  },
  {
    slug: "meeting-room-door-sign-free-or-busy",
    topic: "door-sign",
    title: "Cara menampilkan apakah ruang rapat tersedia di layar dekat pintu",
    metaTitle: "Tampilkan status ruang rapat di layar dekat pintu",
    description:
      "Pasang papan di dekat pintu ruang rapat: browser apa pun di /sign, status hijau, kuning jingga, dan merah, pemesanan di pintu, dan bilah lampu SMT1019.",
    intro:
      "Setiap ruangan Croom menyediakan halaman papan pintu yang menunjukkan apakah ruangan tersedia, siapa yang memakainya, dan sampai kapan. Layar kecil apa pun yang punya browser bisa menampilkannya. Di panel dinding SMT1019, sebuah aplikasi juga menyalakan tepi panel dengan warna status.",
    body: [
      { type: "h2", text: "Browser apa pun di /sign" },
      {
        type: "steps",
        items: [
          "Pasang layar kecil di dekat pintu, di jaringan yang bisa menjangkau perangkat ruangan. Layar itu hanya perlu daya dan jaringan, lewat PoE atau Wi-Fi.",
          "Atur halaman awal browsernya ke alamat perangkat ruangan di port 8080, diikuti /sign. Misalnya: http://10.0.0.21:8080/sign.",
        ],
      },
      {
        type: "p",
        text: "Papan menampilkan nama ruangan, nama organisasi di samping logo, jam dan tanggal, serta tiga pemesanan berikutnya hari ini; This week menampilkan tujuh hari ke depan. Halaman ini tidak meminta login: memang hanya ditujukan untuk jaringan kantor. Tombol-tombolnya memerlukan layar sentuh.",
      },
      { type: "h2", text: "Warna dan artinya" },
      {
        type: "list",
        items: [
          "Hijau: tersedia. Tidak ada yang berlangsung sekarang dan tidak ada yang mulai dalam sepuluh menit. Chip menampilkan, misalnya, Free until 1:00 PM.",
          "Kuning jingga: segera mulai. Sebuah pemesanan mulai dalam sepuluh menit.",
          "Merah: sedang dipakai atau sudah dipesan. Sebuah rapat atau pemesanan sedang berlangsung, misalnya Booked until 2:00 PM.",
          "Abu-abu: Sign not connected. Papan tidak bisa menjangkau perangkat ruangan.",
        ],
      },
      {
        type: "p",
        text: "Status ditampilkan dengan tiga cara sekaligus, supaya terbaca dari lorong: garis berwarna di tepi kiri, chip berwarna penuh di bawah nama ruangan, dan garis yang mengelilingi pemesanan yang sedang berlangsung.",
      },
      { type: "h2", text: "Memesan di pintu" },
      {
        type: "p",
        text: "Pemesanan memerlukan ruangan yang terhubung ke Google Calendar, dengan kalender yang dibagikan sedemikian rupa sehingga ruangan bisa mengubah acara. Ruangan yang membaca kalender Microsoft 365 menampilkan pemesanannya, dan menampilkan tulisan Book this room in Outlook di tempat tombol-tombol itu semestinya berada. Tidak ada yang perlu login atau PIN di papan.",
      },
      {
        type: "steps",
        items: [
          "Untuk langsung memakai ruangan yang tersedia, ketuk Use now. Ketik nama Anda atau nama rapat, pilih durasi, dan ketuk Start. Papan berubah merah.",
          "Untuk memesan lebih awal, ketuk Book. Pilih harinya, hari ini atau salah satu dari enam hari berikutnya, lalu jam mulai yang masih kosong. Pilihan jam tersedia setiap 15 menit dari 8:00 AM sampai 6:00 PM, kecuali jam pemesanan sudah diubah.",
          "Ketik nama, pilih How long, dari 15 menit sampai 4 jam, dan ketuk Book.",
        ],
      },
      {
        type: "p",
        text: "Pemesanan masuk ke kalender Google ruangan. Pemesanan yang dibuat di layar ruangan dan belum mulai punya Cancel di sampingnya. End now hanya ada di layar meja, supaya tidak ada orang di lorong yang mengakhiri rapat. Pemesanan yang dibuat di Google Calendar diubah di Google.",
      },
      {
        type: "tip",
        text: "Judul rapat bersifat publik: judul tampil di papan pintu. Untuk rapat rahasia, gunakan judul yang netral.",
      },
      { type: "h2", text: "Panel dinding SMT1019 dan bilah lampunya" },
      {
        type: "p",
        text: "SMT1019 adalah panel dinding PoE 10,1 inci yang menjalankan Android 14. Aplikasi Croom Door Sign menampilkan halaman yang sama dalam layar penuh dan menyalakan bilah LED di sekeliling panel: hijau saat tersedia, kuning saat sebuah pemesanan mulai dalam sepuluh menit, merah saat dipakai, dan mati saat papan tidak terhubung.",
      },
      {
        type: "p",
        text: "Jika dipasang sebagai device owner panel, aplikasi ini memungkinkan ruangan me-reboot panel, mengganti Wi-Fi-nya, dan memperbarui aplikasi dari Settings di layar meja. Untuk itu perlu factory reset, APK rilis lewat USB, dan beberapa perintah adb, sekitar 30 menit per panel; android/door-sign/README.md dalam repositori memuat perintahnya. Aplikasi ini juga bisa berfungsi sebagai kamera ONVIF untuk UniFi Protect, yang secara bawaan mati.",
      },
      {
        type: "warning",
        text: "Me-reboot, memperbarui, dan memindahkan panel dari Settings sejauh ini baru diverifikasi dengan simulasi Android, belum pada panel sungguhan. Pembaruan aplikasi tidak bisa dibatalkan, karena Android hanya memasang versi yang lebih baru.",
      },
      { type: "h2", text: "Pilihan di bawah Options" },
      {
        type: "p",
        text: "Tampilan papan dipilih di layar meja di bawah Options, lalu Door sign, tanpa PIN. Semua papan pintu ruangan itu mengikuti dalam beberapa detik.",
      },
      {
        type: "list",
        items: [
          "Door sign background: delapan foto Austin, Texas di bawah lapisan biru tua, atau Plain, yang menyisakan biru tuanya saja.",
          "Your pictures: foto Anda sendiri, begitu ruangan memilikinya. Anda menambahkannya di bawah Settings, lalu Door sign pictures, di balik PIN, di laptop atau ponsel yang berada di jaringan kantor: JPEG, PNG, atau WebP, paling banyak dua belas. Sejauh ini baru dijalankan dengan file gambar di browser komputer, belum pada Raspberry Pi, panel dinding, atau ponsel.",
          "Football scores: sebuah strip di bagian bawah untuk Texas, Michigan, Texas A&M, dan Missouri, semuanya mati secara bawaan. Selama ada yang aktif, perangkat ruangan membaca feed jadwal publik ESPN.",
        ],
      },
    ],
    faq: [
      {
        q: "Apakah layar di pintu harus panel SMT1019?",
        a: "Tidak. Layar kecil apa pun yang punya browser bisa menampilkan papan. Bilah lampu adalah milik SMT1019; di tablet Android lain aplikasi menampilkan papan tanpa lampu.",
      },
      {
        q: "Bisakah seseorang mengakhiri rapat dari pintu?",
        a: "Tidak. End now hanya ada di layar sentuh meja.",
      },
      {
        q: "Apa yang ditampilkan papan saat perangkat ruangan mati?",
        a: "Papan menjadi abu-abu dan menampilkan Sign not connected, dan bilah lampu panel padam. Papan pulih sendiri begitu perangkat ruangan menjawab lagi.",
      },
      {
        q: "Apakah layar di pintu perlu akses internet?",
        a: "Tidak. Layar itu hanya perlu menjangkau perangkat ruangan di port 8080, lewat HTTP biasa. Perangkat ruanganlah yang berhubungan dengan Google.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "control-lg-samsung-tv-from-meeting-table",
    topic: "tv-control",
    title: "Cara mengendalikan TV ruangan dari meja rapat",
    metaTitle: "Mengendalikan TV ruangan dari meja rapat",
    description:
      "Pasangkan TV ruangan dari layar meja: LG, Samsung, Sony, Roku TV, Fire TV, atau Google TV. Find TVs, menyalakan TV sebelum rapat, remote, dan touchpad.",
    intro:
      "Ruangan Croom mengendalikan TV-nya lewat jaringan. Dari layar meja Anda menemukan TV, melakukan pairing satu kali, lalu mendapat daya, input, volume, remote lengkap, dan touchpad. Enam jenis TV bisa dikendalikan; layar HDMI lain tetap menampilkan rapat.",
    body: [
      { type: "h2", text: "TV mana saja, dan apa yang bisa dilakukan meja dengan masing-masing" },
      { type: "visual", name: "tv-brands" },
      { type: "h2", text: "Yang perlu diaktifkan di setiap TV" },
      {
        type: "list",
        items: [
          "LG webOS: LG Connect Apps aktif, dan Mobile TV On (sebagian TV menyebutnya Turn on via Wi-Fi) aktif kecuali Quick Start+ sudah aktif. Cari di Settings, General, Devices; versi webOS terbaru biasanya menaruhnya di TV Management atau External Devices.",
          "Samsung Tizen: Power On with Mobile aktif, di pengaturan jaringan TV. Jika TV terus meminta izin untuk Croom, atur Access Notification ke First Time Only di Device Connection Manager.",
          "Sony Bravia: IP control, dengan Authentication diatur ke Normal and Pre-Shared Key, dan Remote start.",
          "Roku TV: Control by mobile apps diatur ke Enabled, dan Fast TV start.",
          "Fire TV: ADB debugging, di Settings, My Fire TV, Developer options.",
          "Google TV: tidak ada yang perlu diaktifkan di TV.",
          "Semuanya: TV dan Pi ruangan berada di jaringan lokal yang sama, dan alamat TV direservasi di router supaya tidak berubah.",
        ],
      },
      { type: "h2", text: "Find TVs dan pairing" },
      {
        type: "steps",
        items: [
          "Nyalakan TV dan siapkan remote bawaannya di dekat Anda.",
          "Di layar meja ketuk Options, lalu TV, lalu Find TVs (cari TV). TV di jaringan yang bisa dikenalinya muncul dalam daftar setelah beberapa detik.",
          "Ketuk Connect di samping TV ruangan. Ruangan menyimpan mereknya, alamatnya, dan alamat MAC yang berhasil ditemukannya, lalu memulai pairing.",
          "Lakukan pairing. Pada LG atau Samsung, setujui permintaan Croom dengan remote bawaan TV, dalam satu menit. Pada Fire TV, centang Always allow from this computer, lalu Allow. Untuk Sony atau Google TV, ketik di meja kode yang ditampilkan TV. Roku TV tidak meminta apa pun.",
          "Ketuk Change TV dan buka Connection settings. Periksa TV MAC address dan Room Pi input, yaitu HDMI 1 kecuali Anda mengubahnya, lalu ketuk Save connection.",
        ],
      },
      {
        type: "p",
        text: "Tidak perlu mengedit file konfigurasi atau restart. Jika alamat MAC tidak berhasil ditemukan, masukkan alamat yang tertera di pengaturan jaringan TV untuk koneksi aktifnya. Meja tetap bisa terhubung tanpa alamat itu, tetapi menyalakan TV memerlukannya.",
      },
      { type: "h2", text: "Menyalakan TV sebelum rapat" },
      {
        type: "p",
        text: "LG atau Samsung dinyalakan dengan pesan Wake-on-LAN, itulah sebabnya alamat MAC-nya penting. Empat jenis lainnya juga diperintahkan menyala lewat koneksinya sendiri, dan itu berfungsi selama TV tetap berada di jaringan saat standby. Secara bawaan ruangan menyalakan TV saat perangkat lunaknya mulai berjalan dan sebelum setiap kali bergabung. Sebelum bergabung, ruangan juga memindahkan TV ke input Pi ruangan, bahkan dari siaran TV atau sebuah aplikasi, kecuali pada Samsung. Proses bergabung menunggu TV sampai 15 detik, lalu lanjut tanpa TV. TV yang dimatikan dari meja tetap mati sampai seseorang menyalakannya atau proses bergabung berikutnya dimulai.",
      },
      { type: "h2", text: "Remote" },
      {
        type: "p",
        text: "Buka dengan Options, lalu TV, atau dengan TV di bilah atas saat rapat: Power, Input, Home, Menu, volume dan Mute, tombol saluran, d-pad bundar dengan OK, Back, Exit, Info, dan Guide, tombol angka, serta tombol pemutaran dan tombol warna. Power meminta ketukan kedua untuk mematikan TV. Input menampilkan daftar input TV, dengan input Pi ruangan ditandai Croom. Menyalakan TV memakan waktu sampai sekitar 23 detik.",
      },
      { type: "h2", text: "Touchpad" },
      {
        type: "p",
        text: "Di bawah tombol-tombol itu ada tiga mode. Pointer mengubah d-pad menjadi trackpad untuk kursor TV itu sendiri, di LG. Room Pi mouse menggerakkan mouse virtual di Pi di belakang TV, untuk mengeklik dialog di TV saat panggilan. Full-screen touchpad memberikan seluruh layar meja untuk salah satunya. Satu jari menggerakkan, satu ketukan mengeklik, dua jari menggulir, dan tekan tahan lalu geser untuk menyeret.",
      },
      { type: "h2", text: "Yang tidak bisa dilaporkan sebagian TV" },
      {
        type: "p",
        text: "Kontrol Samsung memakai koneksi lokal, tanpa akun SmartThings. Lewat koneksi itu TV tidak melaporkan secara andal input yang sedang dipakai, volumenya, atau apakah suaranya dibisukan. Jadi Input membuka menu sumber di TV, bukan berpindah langsung, Mute menyalakan atau mematikan suara secara bergantian, dan ruangan tidak bisa memilih sendiri input HDMI sebelum bergabung. Pointer disembunyikan pada TV Samsung.",
      },
      {
        type: "p",
        text: "Hanya LG yang punya pointer untuk kursor TV itu sendiri. Roku TV dan Fire TV tidak melaporkan volumenya atau apakah suaranya dibisukan; tombol volume tetap berfungsi. Fire TV atau Google TV tidak bisa memberi tahu input mana yang sedang ditampilkannya, jadi ruangan memindahkannya setiap kali bergabung. Jika Pi ruangan tidak muncul, coba soket berikutnya di Connection settings.",
      },
      {
        type: "warning",
        text: "Terus terang soal pengujian: tidak satu pun dari keenamnya pernah dijalankan dengan TV sungguhan oleh proyek ini. Remote, pairing, dan touchpad diverifikasi dengan TV simulasi dan mouse simulasi. Setiap ruangan memastikan sendiri TV-nya saat pertama kali dipakai.",
      },
    ],
    faq: [
      {
        q: "Apakah memakai HDMI-CEC?",
        a: "Tidak. Semua kontrol TV dilakukan lewat jaringan, itulah sebabnya TV dan Pi ruangan harus berada di jaringan lokal yang sama.",
      },
      {
        q: "Find TVs tidak menampilkan apa pun. Apa yang perlu saya periksa?",
        a: "Pastikan TV menyala, LG Connect Apps aktif untuk TV LG, dan TV serta Pi ruangan berada di jaringan yang sama. Firewall di Pi yang memblokir UDP masuk akan menyembunyikan semua TV.",
      },
      {
        q: "TV terus meminta pairing ulang. Lalu bagaimana?",
        a: "TV sudah melupakan meja, misalnya setelah di-reset. Ketuk Forget TV, lalu Pair, dan setujui permintaan baru di TV dengan remote bawaannya.",
      },
      {
        q: "Siapa yang bisa memakai remote?",
        a: "Siapa pun di jaringan yang bisa membuka halaman ruangan: seperti bagian lain halaman itu, remote tidak meminta login. Tempatkan ruangan di jaringan yang Anda percayai.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "meeting-room-dashboard-raspberry-pi",
    topic: "dashboard",
    title: "Cara memantau semua ruang rapat dari satu dasbor di Raspberry Pi",
    metaTitle: "Dasbor ruang rapat di Raspberry Pi",
    description:
      "Jalankan dasbor Croom di Raspberry Pi tersendiri: semua ruangan dalam satu tampilan, instalasi satu perintah, token pendaftaran, backup tiap malam.",
    intro:
      "Dasbor Croom adalah satu Raspberry Pi kecil yang selalu menyala di jaringan kantor, tempat setiap ruangan melapor. Satu perintah memasangnya, dan perintah yang sama memperbaruinya. Sediakan waktu sekitar 30 menit, sebagian besar untuk menunggu Pi mengunduh dan membangun dasbornya.",
    body: [
      { type: "h2", text: "Yang ditampilkannya" },
      {
        type: "p",
        text: "Dasbor menampilkan semua ruangan dalam satu tampilan: perangkat ruangan mana yang online, statusnya, dan rapatnya. Di bawah setiap ruangan, dasbor mencantumkan layar meja dan papan pintu ruangan itu, sebagaimana dilaporkan ruangan. Halaman Provisioning membuat token pendaftaran yang diperlukan setiap ruangan. Ruangan tetap bisa bergabung ke panggilan saat dasbor mati. Ruangan hanya tampil Offline sampai dasbor kembali.",
      },
      { type: "h2", text: "Yang Anda perlukan" },
      {
        type: "list",
        items: [
          "Raspberry Pi 4 atau Pi 5 dengan 4 GB atau lebih, adaptor daya resminya, kabel Ethernet, dan kartu microSD 32 GB. Host Docker 64-bit lain juga bisa.",
          "Komputer dengan Raspberry Pi Imager dan SSH. Pi dasbor tidak perlu layar atau keyboard.",
          "Login ke router Anda, untuk mereservasi alamat Pi.",
        ],
      },
      {
        type: "tip",
        text: "Taruh dasbor di Pi tersendiri, bukan di perangkat ruangan. Pi ruangan sibuk saat panggilan, dan paling dulu dicabut atau diinstal ulang.",
      },
      { type: "h2", text: "Siapkan Pi" },
      {
        type: "steps",
        items: [
          "Di Raspberry Pi Imager pilih Raspberry Pi OS Lite (64-bit). Isi hostname croom, nama pengguna dan kata sandi yang Anda simpan, dan zona waktu Anda, lalu aktifkan SSH. Lewati Wi-Fi dan gunakan kabel.",
          "Nyalakan Pi, tunggu dua menit, lalu login dari komputer Anda dengan ssh pi@croom.local, dengan nama pengguna Anda sebagai pengganti pi.",
          "Ketik hostname -I untuk melihat alamat Pi, lalu reservasi alamat itu di router Anda (reservasi DHCP). Alamat ini dimasukkan ke konfigurasi setiap ruangan.",
        ],
      },
      { type: "h2", text: "Instalasi satu perintah" },
      {
        type: "code",
        text: "sudo apt install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nsudo bash installer/install-dashboard.sh --admin-email you@example.com",
      },
      {
        type: "p",
        text: "Installer memasang Docker, menyalin kode ke /opt/croom-dashboard, menulis nilai-nilai rahasia satu kali ke sebuah file privat, membangun dan menjalankan dasbor beserta database PostgreSQL-nya, dan menyiapkan backup tiap malam. Proses membangun memakan waktu sekitar sepuluh menit di Pi. Baris-baris terakhir menampilkan alamat dasbor, email admin, dan kata sandi yang hanya ditampilkan kali ini, jadi segera salin. Lalu buka dasbor dari komputer di jaringan kantor, login, dan ganti kata sandi di Settings.",
      },
      {
        type: "p",
        text: "Untuk memperbarui nanti, jalankan installer lagi. Installer mengambil kode terbaru, membangun ulang, dan menjalankan ulang; perangkat, pengguna, dan token tetap ada.",
      },
      {
        type: "code",
        text: "sudo bash /opt/croom-dashboard/installer/install-dashboard.sh",
      },
      { type: "h2", text: "Token pendaftaran" },
      {
        type: "steps",
        items: [
          "Di Provisioning, ketik nama ruangan dan tekan Generate Token.",
          "Salin token yang tampil di bawah Enrollment Token ke konfigurasi ruangan itu, bersama alamat dasbor di port 3001, misalnya http://10.0.0.50:3001.",
          "Instal atau restart ruangan. Ruangan muncul di Devices sebagai online dalam satu menit.",
        ],
      },
      {
        type: "p",
        text: "Satu token hanya berlaku sekali, dan selama 24 jam. Ruangan menukarnya dengan kunci miliknya sendiri, yang disimpannya di perangkat dan sejak itu dipakainya untuk membuktikan identitasnya. Jika sebuah perangkat diinstal ulang, buat token baru untuknya. Untuk ruangan yang sudah berjalan, alamat dasbor dan token juga ada di layar meja, di Settings, lalu AI & dashboard.",
      },
      { type: "h2", text: "Backup" },
      {
        type: "p",
        text: "Backup berjalan sendiri setiap malam pukul 02.30 ke /var/backups/croom-dashboard, hanya bisa dibaca root, dan backup 14 hari disimpan. Untuk membuat backup sekarang juga:",
      },
      {
        type: "code",
        text: "sudo systemctl start croom-dashboard-backup.service",
      },
      { type: "h2", text: "HTTP biasa di jaringan kantor" },
      {
        type: "warning",
        text: "Dasbor memakai HTTP biasa, tanpa TLS. Dasbor ditujukan untuk jaringan kantor: tidak ada yang bisa dijangkau dari internet kecuali Anda meneruskan port, dan proses penyiapan tidak pernah meminta Anda melakukannya. HTTPS tidak tersedia secara bawaan.",
      },
      { type: "h2", text: "Di belakang single sign-on, atau di Kubernetes" },
      {
        type: "p",
        text: "Reverse proxy milik Anda sendiri bisa menaruh TLS dan login organisasi Anda di depan dasbor. Ini gerbang kedua: orang login ke proxy, lalu ke dasbor itu sendiri. Panduannya ada di deploy/dashboard/single-sign-on.md dalam repositori, dan kedua contohnya hanya dijalankan dengan simulasi.",
      },
      {
        type: "p",
        text: "Organisasi yang menjalankan Kubernetes bisa menginstal dasbor dengan chart Helm di deploy/kubernetes/croom-dashboard, sebagai pengganti Docker Compose. Terus terang, chart itu sudah di-render dan dicek terhadap skema Kubernetes, dan belum pernah diinstal di cluster sungguhan.",
      },
    ],
    faq: [
      {
        q: "Apakah ruangan berhenti bekerja saat dasbor mati?",
        a: "Tidak. Ruangan tetap bergabung ke panggilan. Ruangan hanya tampil Offline di dasbor sampai dasbor kembali. Setelah listrik padam, dasbor menyala kembali sendiri dalam sekitar satu menit.",
      },
      {
        q: "Apakah ada versi dasbor yang di-hosting?",
        a: "Tidak. Tidak ada cloud Croom dan tidak ada akun. Dasbor berjalan di Raspberry Pi atau host Docker milik Anda sendiri, di jaringan Anda sendiri.",
      },
      {
        q: "Saya lupa kata sandi admin. Lalu bagaimana?",
        a: "Hapus pengguna admin dari database dan restart dasbor: saat mulai berikutnya, admin dibuat lagi dari file pengaturan privat. deploy/dashboard/README.md dalam repositori memuat dua perintahnya.",
      },
      {
        q: "Apa pengaruh pembaruan pada database?",
        a: "Setiap kali mulai, dasbor lebih dulu memperbarui tabel yang dibuat versi lama, tanpa menghapus satu baris pun, lalu membuat tabel yang belum ada. Setelah pembaruan dari versi tanpa kunci perangkat, setiap ruangan mendaftar ulang satu kali, dengan token baru; pengguna, ruangan, dan riwayatnya tetap ada.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "room-camera-tv-for-teams-webex-laptop",
    topic: "laptop-mode",
    title: "Cara memakai kamera dan TV ruangan untuk panggilan Teams atau Webex dari laptop",
    metaTitle: "Kamera dan TV ruangan untuk panggilan Teams atau Webex",
    description:
      "Ruangan Croom tidak bergabung ke Teams atau Webex. Laptop mode meminjamkan kamera, speakerphone, dan TV ruangan ke laptop di meja dan memesan ruangannya.",
    intro:
      "Ruangan Croom bergabung ke Zoom dan Google Meet. Ruangan tidak bergabung ke Microsoft Teams atau Webex. Untuk panggilan itu, Laptop mode menyerahkan kamera, mikrofon, dan speaker ruangan ke laptop di meja dan menampilkan laptop di TV, tanpa ada yang perlu mencabut peralatan ruangan.",
    body: [
      { type: "h2", text: "Yang dilakukan Laptop mode" },
      {
        type: "p",
        text: "Logitech MeetUp milik ruangan, yaitu kamera, mikrofon, dan speaker dalam satu perangkat USB, biasanya menjadi milik Pi di belakang TV. Saat seseorang mengetuk Laptop di layar meja, MeetUp berpindah ke kabel USB di meja dan TV berpindah ke input HDMI laptop. Laptop menjalankan panggilan di aplikasinya sendiri, dengan MeetUp sebagai kamera, mikrofon, dan speakernya. Saat pemesanan berakhir, atau seseorang mengetuk Back to room, semuanya berpindah kembali dan Join now berfungsi seperti semula.",
      },
      {
        type: "p",
        text: "Selama MeetUp dipakai laptop, ruangan menolak bergabung ke rapat dan menampilkan: The camera is on the laptop: press Back to room first. Pembingkaian kamera dan volume ruangan menjadi urusan laptop selama waktu itu.",
      },
      { type: "h2", text: "Switch USB dan relay yang diperlukan" },
      {
        type: "list",
        items: [
          "Raspberry Pi sebagai komputer ruangan. PC tidak punya header GPIO untuk relay, jadi tidak punya switch laptop.",
          "Switch berbagi USB ATEN US234: MeetUp di salah satu port perangkatnya, Pi ruangan di port komputer 1, dan kabel ke meja di port komputer 2.",
          "Relay di GPIO 17 Pi ruangan (pin header 11), disambungkan ke kedua kontak tombol remote US234. Ruangan menekan tombol itu lewat relay, dan tombol itu tetap bisa ditekan dengan tangan.",
          "Kabel HDMI dari meja ke satu input TV tersendiri, untuk gambar dari laptop.",
        ],
      },
      {
        type: "p",
        text: "Memasang relay berarti membuka rumah tombol remote dan menyolder satu kabel ke setiap kontak. Skema pengkabelannya ada di docs/superpowers/specs/2026-10-27-laptop-switch-design.md dalam repositori.",
      },
      {
        type: "warning",
        text: "Terus terang: Laptop mode belum pernah dijalankan pada ATEN US234 dan relay sungguhan. Semua pengujian sejauh ini memakai switch simulasi, dan id USB MeetUp, 046d:0866, masih perlu dikonfirmasi. Jalankan Test the switch sebelum Anda mengandalkannya.",
      },
      { type: "h2", text: "Mengaktifkannya" },
      {
        type: "steps",
        items: [
          "Di layar meja ketuk Options, lalu Settings, masukkan PIN, dan buka Laptop switch. Aktifkan Laptop mode dan ketuk Restart now.",
          "Kembali di Laptop switch, ketuk Test the switch. Pengujian ini memindahkan MeetUp ke laptop lalu kembali, dan melaporkan apa yang dilihatnya.",
          "Di Options, lalu TV, buka Connection settings dan pilih Laptop input, yaitu input HDMI selain input Pi ruangan. Jika dibiarkan Not set, Laptop mode tidak menyentuh TV.",
        ],
      },
      {
        type: "p",
        text: "Dari terminal di Pi, dengan layanan ruangan dihentikan karena layanan itu memegang pin tersebut, perintah ini menampilkan pin dan di mana MeetUp berada sekarang:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-laptop -c /etc/croom/config.yaml",
      },
      { type: "h2", text: "Memulai dan mengakhirinya dari meja" },
      {
        type: "steps",
        items: [
          "Colokkan kabel USB laptop milik ruangan ke laptop Anda, dan juga kabel HDMI TV jika Anda ingin menampilkan layar Anda.",
          "Di layar utama meja, ketuk Laptop. Jika pemesanan Anda sedang berlangsung, perpindahan terjadi dengan satu ketukan. Jika ruangan tersedia, pilih durasi di bawah Use a laptop for dan ketuk Switch to laptop.",
          "Meja menampilkan The camera, microphones and speaker are on the laptop until, disertai jam berakhirnya.",
          "Di Teams, atau aplikasi Anda yang lain, buka pengaturan audio dan video dan pilih Logitech MeetUp sebagai kamera, mikrofon, dan speaker.",
          "Setelah selesai, ketuk Back to room. Ini juga terjadi dengan sendirinya saat pemesanan berakhir.",
        ],
      },
      { type: "h2", text: "Pemesanan yang ditahannya" },
      {
        type: "p",
        text: "Jika ada pemesanan yang sedang berlangsung, Laptop mode memakainya: ruangan mengambil kembali MeetUp saat pemesanan berakhir, dan mengikuti jam berakhirnya jika seseorang menggesernya di Google Calendar. Jika tidak ada pemesanan, Laptop mode memesan ruangan dengan nama Laptop mulai menit ini selama durasi yang Anda pilih, sehingga papan pintu dan Google Calendar menunjukkan ruangan terpakai. Back to room hanya mengakhiri pemesanan yang dibuat Laptop mode sendiri; pemesanan yang dibuat orang lain tidak pernah disentuh. Ruangan tanpa kalender Google meminjamkan MeetUp tanpa batas waktu dan tanpa pemesanan.",
      },
    ],
    faq: [
      {
        q: "Bisakah ruangan bergabung langsung ke rapat Teams atau Webex?",
        a: "Tidak. Bergabung ke Teams dan Webex tidak didukung. Pemesanan Teams atau Webex tetap tampil di papan pintu dan meja, supaya semua orang tahu ruangan terpakai, tetapi tidak punya tombol Join.",
      },
      {
        q: "Bagaimana jika ruangan tidak punya switch USB?",
        a: "Maka tidak ada tombol Laptop. Bergabunglah dari laptop Anda dengan kamera dan mikrofonnya sendiri atau dengan headset. Untuk menampilkan layar Anda, colokkan kabel HDMI TV jika ruangan punya, dan pilih inputnya dengan TV, lalu Input di meja.",
      },
      {
        q: "TV tidak menampilkan laptop saya. Lalu bagaimana?",
        a: "Ketuk TV di meja dan gunakan Input untuk memilih input laptop. Ruangan tidak bisa memindahkannya untuk Anda jika Laptop input belum diatur, jika TV tidak menjawab, atau pada TV Samsung.",
      },
    ],
    updated: "2026-11-29",
  },
  // TRANSLATE: English placeholder
  {
    slug: "mini-pc-conference-room-system-debian-ubuntu",
    topic: "pc-room",
    title: "How to use a mini PC as the conference room computer, with Debian or Ubuntu",
    metaTitle: "A Mini PC as the Conference Room Computer: Debian, Ubuntu",
    description:
      "Put a mini PC behind the room's TV in place of a Raspberry Pi: Debian 13 or Ubuntu 24.04 LTS with no desktop, one installer, and what is not yet verified.",
    intro:
      "The room computer behind the TV can be an ordinary PC, such as a mini PC or a NUC, in place of the Raspberry Pi. The room software is the same on both. To be honest from the start: a PC has not been tried in a room yet. The PC install is verified in containers only, so treat the first PC room as a trial.",
    body: [
      { type: "h2", text: "What you need" },
      {
        type: "list",
        items: [
          "A PC with a 64-bit Intel or AMD processor (x86-64), such as a mini PC or a NUC, and an HDMI cable to the room's TV.",
          "Debian 13 (trixie) or Ubuntu 24.04 LTS (noble), installed without a desktop environment. Any other system, and any other release of these two, is refused. macOS and Windows are not supported.",
          "A USB camera and speakerphone. Croom is built on the Logitech MeetUp; any USB camera and speakerphone joins meetings.",
          "Your phone or laptop on the same network and, for the first call, a Google account for the room or the keys of a Zoom Meeting SDK app.",
        ],
      },
      { type: "h2", text: "Install the system without a desktop" },
      {
        type: "steps",
        items: [
          "For Debian 13: in Debian's installer, untick the desktop at Software selection, and keep SSH server and standard system utilities.",
          "For Ubuntu 24.04 LTS: install Ubuntu Server, not the desktop edition.",
          "Make one user account during the install. The room runs as that account.",
          "Plug in the TV over HDMI and the camera and speakerphone over USB, and connect the PC to the network.",
        ],
      },
      {
        type: "p",
        text: "Why without a desktop: the installer adds the one the TV's browser opens on. A PC that already starts a desktop of its own, such as GNOME's or KDE's, is refused with the words This PC already starts a desktop of its own, and nothing on it is changed.",
      },
      { type: "h2", text: "Install Croom" },
      {
        type: "p",
        text: "For one room, there is no file to edit. Sign in as the account you made, at the keyboard or over SSH, get the repository and run the installer. Without a name, the room is named after the machine:",
      },
      {
        type: "code",
        text: "sudo apt-get install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nsudo bash installer/install.sh --name \"Board room\"\nsudo reboot",
      },
      {
        type: "p",
        text: "Debian installs no sudo when root is given a password. On such a PC, become root and run the installer with the name of the room's user instead:",
      },
      {
        type: "code",
        text: "apt-get install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nbash installer/install.sh --user <name>\nreboot",
      },
      {
        type: "p",
        text: "After the restart, the TV shows Set up this room and the address of the room page, with a QR code beside it. A PC installed without a desktop answers for no .local name, so the TV shows the address in numbers alone. Open it on your phone or laptop: everything else is under Options, then Settings, as on a Raspberry Pi. For several rooms, give each PC a prepared config, as the Raspberry Pi guide describes.",
      },
      { type: "h2", text: "What the installer does on a PC" },
      {
        type: "steps",
        items: [
          "It checks the PC, and changes nothing on one it cannot set up. The system must be Debian 13 or Ubuntu 24.04 LTS, started by systemd, with no desktop of its own, and every package the room needs must be installable. Each refusal ends with Nothing was changed.",
          "It fetches the room's software: the system packages, the room software as a release, the meeting browser, and the room's config and keys. If this step stops, nothing was enabled and the PC starts as it did before. Run the installer again.",
          "Only then it sets the PC up to start the room. The room's user is signed in at boot, straight into a bare desktop with no panel and no icons, the TV is set to 1920 by 1080 at 60 Hz, and the room's two services are enabled.",
        ],
      },
      {
        type: "p",
        text: "Running the installer again is safe at any point, and it is also how a PC is updated by hand.",
      },
      { type: "h2", text: "What differs from a Raspberry Pi" },
      {
        type: "list",
        items: [
          "No laptop switch. A PC has no GPIO header for the relay, so Settings, then Laptop switch says why, with no fields and no Test the switch.",
          "No VNC and no Start Croom icon. Sign the room in to Google from the table, under Settings, then Meetings, then Sign in to Google.",
          "Keys by upload only. A bare desktop mounts no USB stick by itself, so From USB stick finds none: use Upload from a laptop.",
          "Settings, then Network may have nothing to show. A PC installed without a desktop sets its network up without NetworkManager, and the installer leaves that alone. With NetworkManager installed and managing the interface, the page works as on a Pi.",
          "After a software update from Settings, if the TV stays blank, run the installer again. Only the installer adds the system libraries a newer meeting browser may come to need.",
          "The screens still say TV Pi, Room Pi mouse and Touch Pi. Those are names on the page, not checks of the hardware.",
        ],
      },
      {
        type: "p",
        text: "If the room's service ever stops, start it over SSH:",
      },
      {
        type: "code",
        text: "sudo systemctl start croom",
      },
      { type: "h2", text: "The table screen on a PC" },
      {
        type: "p",
        text: "A second PC can be the table screen, on Debian 13 only. Ubuntu is refused there, because its Chromium is a snap. Clone the repository on it and run this with the room computer's address, then restart it once:",
      },
      {
        type: "code",
        text: "sudo bash installer/install-kiosk.sh --url http://<device>:8080/",
      },
      {
        type: "p",
        text: "The room page then opens full screen at every start. It runs at 1.5 times scale, chosen for a 1920 by 1200 touch panel, and there is no setting for that yet: on a touch screen of another size the page may not fit.",
      },
      { type: "h2", text: "What is verified, and what is not" },
      {
        type: "p",
        text: "Everything here was run in disposable Debian 13 and Ubuntu 24.04 containers, at every change: the refusals, the packages, the install as a release, the services' unit files, the room page, the door sign and the TV page answering on port 8080, and the TV's browser opening on a desktop with no screen. Nothing was run on real PC hardware.",
      },
      {
        type: "warning",
        text: "Not verified, because a container cannot show it: the sign-in at boot, the picture on a real TV, a real camera, microphone and speaker, sound over HDMI, the virtual mouse, a real Zoom or Google Meet call, Sign in to Google, a software update from Settings, and what the PC does after a power cut. The installer changes no power setting: set the PC's firmware to start when power returns.",
      },
    ],
    faq: [
      {
        q: "Can I use a PC that already has a desktop, such as Ubuntu Desktop?",
        a: "No. The installer refuses a PC that already starts a desktop of its own, and changes nothing on it. Install Debian 13 without a desktop, or Ubuntu Server 24.04 LTS.",
      },
      {
        q: "Does it work on Windows, macOS or another Linux?",
        a: "No. On a PC, Croom is installed on Debian 13 or Ubuntu 24.04 LTS, 64-bit. Any other system, and any other release of these two, is refused. macOS and Windows are not supported.",
      },
      {
        q: "Is a PC a better room computer than a Raspberry Pi?",
        a: "Nobody knows yet. The room software has run in real rooms on a Raspberry Pi. On a PC nothing has been tried on real hardware, and a PC has no laptop switch. Choose a PC if you have one to spare and are willing to say how it went.",
      },
      {
        q: "How is a PC room updated?",
        a: "From the table screen, under Options, then Settings, then Software, as on a Raspberry Pi, or by running the installer again on the PC. An update from Settings has not been verified on a PC yet.",
      },
    ],
    updated: "2026-11-29",
  },
  // TRANSLATE: English placeholder
  {
    slug: "microsoft-365-room-calendar-meeting-room-display",
    topic: "microsoft-365-calendar",
    title: "How to show a Microsoft 365 room calendar on a meeting room's screens",
    metaTitle: "Show a Microsoft 365 Room Calendar on Meeting Room Screens",
    description:
      "Let a Croom room read a Microsoft 365 room mailbox: an app registration, read access to the room mailboxes only, four values in Settings, and the check.",
    intro:
      "A Croom room can read the bookings of a Microsoft 365 room mailbox in place of a Google calendar. They show on the table screen, the door sign and the TV, and Join now joins those with a Zoom or Google Meet link. To be honest from the start: this is verified against a stand-in for Microsoft Graph only, never against a real tenant.",
    body: [
      { type: "h2", text: "What a Microsoft 365 room does, and does not" },
      {
        type: "list",
        items: [
          "It shows the room mailbox's bookings for the week, with every occurrence of a recurring meeting, and checks the calendar every 15 seconds.",
          "Join now joins a booking that has a Zoom or Google Meet link. A Zoom or Meet link typed into the invitation wins over the Teams meeting Outlook attaches.",
          "A booking that has only a Teams or Webex link is shown as a booking and is not offered to join. The room joins Zoom and Google Meet.",
        ],
      },
      // Booking: the one block of this guide's body that says what a Microsoft 365 room cannot book. Change it when the reference does.
      {
        type: "p",
        text: "The room reads this calendar and does not book in it. Use now, Book room and End now need Google Calendar, so a Microsoft 365 room has none of them. Its screens say Book this room in Outlook: booking here needs Google Calendar. People book the room in Outlook.",
      },
      {
        type: "p",
        text: "While Microsoft cannot be reached, the room keeps the last bookings it read and says Calendar offline since, with the time. It keeps them in memory only, so a room that restarts while Microsoft is out of reach has no bookings to show until it answers.",
      },
      { type: "h2", text: "Register the application" },
      {
        type: "p",
        text: "This is done once, in the Microsoft Entra admin center. Microsoft's own page, Register an application, has the portal's current labels.",
      },
      {
        type: "steps",
        items: [
          "Open Identity, then Applications, then App registrations, then New registration. Name it, for example Croom rooms, choose Accounts in this organizational directory only, leave the redirect URI empty, and press Register.",
          "On the app's Overview, copy the Application (client) ID and the Directory (tenant) ID.",
          "Open Certificates & secrets, then New client secret. Copy the secret's Value at once: it is shown only then. The Secret ID beside it is not the secret.",
        ],
      },
      {
        type: "warning",
        text: "Do not add the Microsoft Graph application permission Calendars.Read under API permissions. Granted there, it lets the application read every mailbox's calendar in the organization. The permission is given for the room mailboxes only, in the next step.",
      },
      { type: "h2", text: "Let it read the room mailboxes, and no others" },
      {
        type: "p",
        text: "Microsoft's way to give an application a permission on some mailboxes only is RBAC for Applications in Exchange Online. It takes a member of the Organization Management role group. In Exchange Online PowerShell, after Connect-ExchangeOnline:",
      },
      {
        type: "code",
        text: "New-ServicePrincipal -AppId <Application ID> -ObjectId <Object ID of the enterprise application> -DisplayName \"Croom rooms\"\nSet-Mailbox -Identity room1@example.com -CustomAttribute1 \"CroomRoom\"\nNew-ManagementScope -Name \"Croom rooms\" -RecipientRestrictionFilter \"CustomAttribute1 -eq 'CroomRoom'\"\nNew-ManagementRoleAssignment -App <Application ID> -Role \"Application Calendars.Read\" -CustomResourceScope \"Croom rooms\"\nTest-ServicePrincipalAuthorization -Identity <Application ID> -Resource room1@example.com\nTest-ServicePrincipalAuthorization -Identity <Application ID> -Resource someone.else@example.com",
      },
      {
        type: "list",
        items: [
          "The first line makes the application known to Exchange. Both IDs are from Entra's Enterprise applications page, not from App registrations, whose Object ID is a different one.",
          "The next two mark the room mailboxes Croom reads and make a scope of them. Run the Set-Mailbox line once for each room.",
          "The fourth gives read-only access to the calendars of those mailboxes.",
          "The last two prove it: InScope is True for a room, and False for anybody else's mailbox.",
        ],
      },
      {
        type: "tip",
        text: "Microsoft says a change to an application's permissions can take from 30 minutes to 2 hours to apply. If the room's check fails right after this step, wait and try again.",
      },
      { type: "h2", text: "Keep the invitation in the room's calendar" },
      {
        type: "p",
        text: "A room mailbox, as Exchange makes it, deletes the text of each invitation and replaces its subject with the organizer's name. The room then shows the organizer's name for every meeting and finds no Zoom or Meet link to join. To keep both, for each room:",
      },
      {
        type: "code",
        text: "Set-CalendarProcessing -Identity room1@example.com -DeleteComments $false -DeleteSubject $false -AddOrganizerToSubject $false",
      },
      { type: "h2", text: "Put the values on the room" },
      {
        type: "steps",
        items: [
          "On the table screen, or in a laptop's browser at the room page's address, which is easier for pasting, tap Options, then Settings, enter the PIN and open Calendar.",
          "Under Calendar, choose Microsoft 365. The page then shows the Microsoft 365 settings in place of Google's.",
          "Enter the Directory (tenant) ID, the Application (client) ID and the Room mailbox, such as room1@example.com.",
          "For Client secret, tap Type the secret and paste the secret's Value. It is never shown again: the page says only when it was saved.",
          "Tap Save, then Restart now.",
        ],
      },
      { type: "h2", text: "Check it" },
      {
        type: "p",
        text: "Open Settings, then Check, and tap Calendar. It signs in, names the room mailbox and lists the next seven days' bookings with the link each has. For a Teams meeting it says Teams link (the room does not join Teams). When the calendar is not read, it says why: the tenant, the client ID or the secret refused, with Microsoft's code, or the room mailbox not found or not open to this application, which is the Exchange step. The same check runs from a terminal on the room computer:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-calendar -c /etc/croom/config.yaml",
      },
      {
        type: "p",
        text: "Then read the first days' bookings on the room's screens against Outlook. Nobody has yet run a room against Microsoft 365, so this first comparison matters.",
      },
      {
        type: "warning",
        text: "A client secret expires on the date chosen when it was made, and the calendar stops being read that day. Make a new one and save it in Settings before then. National clouds, such as US Government and China, are not supported.",
      },
    ],
    faq: [
      // Booking: the one answer about booking in a Microsoft 365 calendar. Change it with the block above.
      {
        q: "Can people book the room at the door sign or the table?",
        a: "Not with a Microsoft 365 calendar. The room reads it and does not book in it, and its screens say Book this room in Outlook. Booking from the room's screens needs Google Calendar.",
      },
      {
        q: "Will the room join a Teams meeting from the calendar?",
        a: "No. A booking that has only a Teams link is shown as a booking, with no Join button. If a Zoom or Google Meet link is typed into the invitation, the room joins that one.",
      },
      {
        q: "What can the application read?",
        a: "Only the calendars of the room mailboxes you put in its scope, and it never writes. The role is Application Calendars.Read because the room needs each invitation's text to find its Zoom or Meet link and passcode.",
      },
      {
        q: "Where is the client secret kept?",
        a: "On the room computer, in /etc/croom/microsoft-credentials.json, readable by the room's user only. It is never written to the config file, never logged, and never shown again.",
      },
      {
        q: "How are private meetings shown?",
        a: "A room mailbox clears the private mark of an invitation unless RemovePrivateProperty is set to false with Set-CalendarProcessing. A booking that still carries the mark is shown as Private meeting on the room's screens.",
      },
    ],
    updated: "2026-11-29",
  },
  // TRANSLATE: English placeholder
  {
    slug: "small-meeting-room-huddle-room-setup",
    topic: "quick-start",
    title: "How to set up a small meeting room or huddle room for video calls",
    metaTitle: "Small Meeting Room or Huddle Room Setup for Video Calls",
    description:
      "Set up one small meeting room with a Raspberry Pi, a TV and a USB camera: one command, no dashboard, no config file, then a first Zoom or Meet call.",
    intro:
      "A small meeting room or huddle room needs little: a TV, a camera with a microphone, and something that joins the call. With Croom, that is a Raspberry Pi behind the TV, with your phone as the remote. This is the quick start for one room: no dashboard, no table screen, no door sign, no calendar and no file to edit.",
    body: [
      { type: "h2", text: "What a small room needs" },
      {
        type: "list",
        items: [
          "A room computer: a Raspberry Pi 4 (4 GB) or Pi 5 with Raspberry Pi OS, 64-bit, with the desktop. A PC with Debian 13 or Ubuntu 24.04 LTS can take its place; that install is verified in containers only.",
          "A TV on its HDMI port.",
          "A USB camera with a microphone, and a speaker: the camera's own, or the TV's.",
          "Your network. The room computer and your phone or laptop must be on the same one.",
          "For the first call, one of two: a Google account for the room, to join Google Meet, or the keys of a Zoom Meeting SDK app, to join Zoom.",
        ],
      },
      {
        type: "p",
        text: "Without either, the room starts and shows its pages, but it joins no call. Google Meet refuses a guest that arrives through an automated browser, and Zoom blocks one in its web client. Croom does not disguise its browser to get around that. The project's rooms use a Google Workspace user; a personal Google account has not been tried.",
      },
      { type: "h2", text: "Install: one command" },
      {
        type: "p",
        text: "On the room computer, signed in as its usual user, with a keyboard or over SSH:",
      },
      {
        type: "code",
        text: "curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash\nsudo reboot",
      },
      {
        type: "p",
        text: "That is the whole install. It takes several minutes: it downloads the room software and a browser. The installer writes the room's config itself: one room, no dashboard, no calendar, no TV control. Without a name, the room is named after the machine. To name it, give the first line this ending instead:",
      },
      {
        type: "code",
        text: "| sudo bash -s -- --name \"Huddle room\"",
      },
      {
        type: "tip",
        text: "To read the script before you run it as root, clone the repository and run installer/install.sh from there with the same --name option, then restart.",
      },
      { type: "h2", text: "What you see" },
      { type: "visual", name: "first-run-tv" },
      {
        type: "steps",
        items: [
          "After the restart, the TV shows Set up this room and an address in large type, such as http://192.168.1.20:8080, with the same address as a QR code beside it.",
          "Open the address on your phone or laptop, or point your phone's camera at the code. This is the room page.",
          "On a new room, the room page shows Get started: Sign in to Google, Add Zoom keys, Choose a Settings PIN, Connect a calendar and Pair the TV. Each row says where it stands now, and a tap opens the screen that does it.",
        ],
      },
      { type: "visual", name: "get-started" },
      {
        type: "p",
        text: "If the TV shows nothing new a few minutes after the restart, look at the room software on the room computer:",
      },
      {
        type: "code",
        text: "sudo systemctl status croom\nsudo journalctl -u croom -n 50",
      },
      { type: "h2", text: "The first call" },
      {
        type: "steps",
        items: [
          "With Google Meet: tap Sign in to Google. The first time, you choose a PIN of 4 to 8 digits. Google's sign-in page opens on the TV, your phone becomes a touchpad for it, and Type on the TV brings up a keyboard. Sign in as the room's Google account, then tap Done.",
          "With Zoom: tap Add Zoom keys, then Type the keys. Enter the SDK key and the SDK secret, tap Save the keys, then Restart now.",
          "Under Join with a link, paste a link or type a Zoom meeting ID or a Meet code, and tap Join.",
          "During the call, your phone shows the meeting's controls: mute, camera and Leave.",
        ],
      },
      {
        type: "p",
        text: "A Meet call hosted by someone else may ask its host to let the room in. Zoom meetings on your own account work with the two keys alone; meetings hosted by another account also need Zoom's review of your app. After the room's first call, the TV goes back to its screensaver and Get started leaves the room page, for good.",
      },
      { type: "h2", text: "What to add next" },
      {
        type: "list",
        items: [
          "A calendar, so that the room shows its bookings and Join now: Options, then Settings, then Calendar.",
          "TV control, for power, input, volume and a remote: Options, then TV, then Find TVs.",
          "A table screen: any tablet's browser at the same address.",
          "A door sign: any small screen with a browser at the same address ending in /sign.",
          "The dashboard, to watch several rooms: it is installed on another machine.",
        ],
      },
      { type: "h2", text: "Good to know" },
      {
        type: "warning",
        text: "The room's pages are open on your network, over plain HTTP. Anyone who can reach the room computer on port 8080 can join and leave a meeting from it. Settings is the one part behind the PIN. Put the room on a network you trust.",
      },
      {
        type: "warning",
        text: "To be honest, the project has not yet tried the quick start on real hardware. It is run in a Debian 13 container at every change, up to the address on the TV and Get started on the room page. The room software it installs has run in real rooms on a Raspberry Pi.",
      },
    ],
    faq: [
      {
        q: "Do I need a dashboard, a table screen or a calendar first?",
        a: "No. Each of those is a next step, not something you need before the first call. Everything Get started listed stays under Options, then Settings.",
      },
      {
        q: "Can the room join Microsoft Teams or Webex?",
        a: "No. The room joins Zoom and Google Meet. For another call, join from your own laptop with its camera and microphone.",
      },
      {
        q: "I forgot the Settings PIN. What now?",
        a: "It is reset on the room computer, at its keyboard or over SSH: delete the file /var/lib/croom/settings-pin.json with sudo. The next person to open Settings chooses a new PIN.",
      },
      {
        q: "How do I update the room later?",
        a: "Open Options, then Settings, then Software, or run the installer again. Running it again updates the software and keeps your settings.",
      },
    ],
    updated: "2026-11-29",
  },
  // TRANSLATE: English placeholder
  {
    slug: "meeting-room-settings-updates-rollback-no-terminal",
    topic: "settings-updates",
    title: "How to change a room's settings, update it and roll it back from the table screen",
    metaTitle: "Room Settings, Updates and Rollback from the Table Screen",
    description:
      "Look after a Croom room with no terminal: Settings behind a PIN, saving with an undo, updates that go back by themselves, and Wi-Fi with a safety net.",
    intro:
      "After the install, a Croom room is looked after from its table screen. Options, then Settings holds every room setting that used to take SSH: the config, the keys, the Google sign-in, the checks, the log, restarts, software updates and Wi-Fi. The same pages work in a laptop's browser at the room page's address.",
    body: [
      { type: "h2", text: "The PIN" },
      {
        type: "steps",
        items: [
          "On the table screen, tap Options, then Settings. The first time, it asks you to choose a PIN of 4 to 8 digits and to enter it again.",
          "After that it asks for the PIN, and stays unlocked for 5 minutes after the last thing done in it. The top bar counts down, for example Locks in 4 min.",
          "Tap Lock to end it at once. Leaving Settings for the idle screen or a meeting, or reloading the page, ends it too.",
        ],
      },
      {
        type: "p",
        text: "Five wrong PINs lock the pad for 10 minutes. Security changes the PIN: the current one, then the new one twice. The everyday controls stay outside the PIN: Camera framing, Mic level, the Screensaver, the Door sign's look, the TV remote and Key click.",
      },
      { type: "h2", text: "The pages" },
      {
        type: "list",
        items: [
          "Room: the room's name, location and company, and the time zone.",
          "Calendar: Google Calendar, Microsoft 365 or none, with the chosen one's settings and its key.",
          "Meetings: the platforms, the Zoom SDK keys, and Sign in to Google.",
          "Devices: the speaker, the microphone and the camera, and the camera preset names.",
          "Laptop switch, and AI & dashboard: Laptop mode, auto framing, and the dashboard's address and enrollment token.",
          "Network: a card per device, with Change Wi-Fi.",
          "Check: one button each for Calendar, TV, Laptop switch, Google sign-in, Zoom keys and Dashboard.",
          "Logs: the room software's log, newest first, as All or Warnings and errors.",
          "Software: a card per device, with its version, the newest on GitHub, Update and Reboot.",
        ],
      },
      {
        type: "tip",
        text: "The screens call the room computer the TV Pi and a table screen the Touch Pi, whatever the computers are.",
      },
      { type: "h2", text: "Saving, restarting and the undo" },
      {
        type: "p",
        text: "Every field is checked before anything is written. A refused value says why beside it, and nothing is saved. A setting the room applies at once, such as the booking hours, says Saved. Any other says Saved: applies after a restart, and the page shows Restart now.",
      },
      {
        type: "p",
        text: "After Restart now, the room is watched for 2 minutes. If it does not answer and a saved change was waiting for the restart, the config the room last started with is put back and the room restarts again. The page then says Your last change was undone: the room did not start with it. A change is undone once only. The five versions before each save are kept beside the config file.",
      },
      { type: "h2", text: "Update the room" },
      {
        type: "steps",
        items: [
          "Open Options, then Settings, then Software. Each device has a card with its version, the newest on GitHub and the changes between.",
          "Tap Update on a device's card, or Update all. Update all updates the room computer last, because its update restarts the room.",
          "Follow the progress on the card. The room computer builds the new version beside the running one, then moves to it in one step and restarts the room.",
          "The table screen's Pi installs the new version and restarts by itself. A door sign panel set up as its device owner installs the newest release of its app without asking.",
        ],
      },
      {
        type: "p",
        text: "Versions are commits of the main branch on GitHub. The room computer asks GitHub for the newest one, without an account, and keeps the answer 10 minutes. When GitHub does not answer, Software says Can't check for updates right now, and everything else works. An update is refused during a meeting, and while a saved change waits for a restart: Restart now first, then update.",
      },
      { type: "h2", text: "What goes back by itself, and Switch back to" },
      {
        type: "list",
        items: [
          "The room computer: if the room does not answer within 3 minutes of an update, it goes back to the version before, restarts, and says the update was undone because the room did not start with it.",
          "A build that fails, or is cut off by the power, never touched the running version.",
          "The table screen's Pi: if it has not checked in with the new version within 5 minutes of its restart, it switches back and restarts again.",
          "The door sign panel: there is no going back, because Android installs only a newer version.",
        ],
      },
      {
        type: "p",
        text: "The room computer keeps the two newest versions. Switch back to, on its card, goes to the one before by hand.",
      },
      { type: "h2", text: "Wi-Fi with a safety net" },
      {
        type: "p",
        text: "Change Wi-Fi on a device's card moves that device to another network. The device keeps the network it is on, joins the new one, and within 90 seconds must do its job there: a table screen or a door sign must reach the room computer, and the room computer its gateway and its table screen. Otherwise it goes back to the old network and says why. WPA-Enterprise and WEP networks are refused, and so is a Wi-Fi change during a meeting.",
      },
      { type: "h2", text: "When a terminal is still needed" },
      {
        type: "p",
        text: "The first install is a command, and a forgotten PIN is reset only at the room computer, at its keyboard or over SSH. No restart is needed: the next person to open Settings chooses a new PIN.",
      },
      {
        type: "code",
        text: "sudo rm /var/lib/croom/settings-pin.json",
      },
      {
        type: "warning",
        text: "To be honest about testing: saving and the undo, software updates and rollback, and Wi-Fi with its safety net are tested against stand-ins for the system's own tools, GitHub and Android, not yet on a room's own devices. The Settings pages are plain HTTP on the office network, so the PIN and an uploaded key cross it unencrypted.",
      },
    ],
    faq: [
      {
        q: "What if an update breaks the room?",
        a: "The room computer goes back by itself: if the room does not answer within 3 minutes, it returns to the version before and restarts. You can also go back by hand with Switch back to on its card. A door sign panel's app update cannot be undone.",
      },
      {
        q: "Can I update during a meeting?",
        a: "No. Restart, reboot, update, Wi-Fi changes and the Google sign-in are refused during a meeting, with the words Leave the meeting first. Before it moves to a new version, an update also waits for a meeting in progress to end, up to 30 minutes.",
      },
      {
        q: "Do the same pages work from a laptop?",
        a: "Yes. Open the room page's address, for example http://10.0.0.21:8080, in a laptop's browser on the office network, then Options, then Settings. It is easier for pasting keys. Only the on-screen keyboard is missing.",
      },
      {
        q: "Who can open Settings?",
        a: "Anyone on the network who knows the PIN. The rest of the room page takes no sign-in. Five wrong PINs lock the pad for 10 minutes.",
      },
      {
        q: "Does this work when the room computer is a PC?",
        a: "The same pages are there. A software update from Settings has not been verified on a PC, and Network may say the PC's network is set up another way. If the TV stays blank after an update on a PC, run the installer again.",
      },
    ],
    updated: "2026-11-29",
  },
];
