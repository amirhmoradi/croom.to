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
];
