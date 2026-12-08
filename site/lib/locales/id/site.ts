import type { SiteCopy } from "@/lib/site-copy";

// Indonesian, addressed as "Anda". The same promises as the English text, no more and no less.
// The room's screens follow the room's language, English by default. Names of buttons and screens stay in English,
// as a room shows them until its language is changed, with the word the Indonesian screens show beside them
// (src/croom/control/static/i18n-id.js): keep the two the same.

export const SITE_ID: SiteCopy = {
  ui: {
    langMenu: "Pilih bahasa",
    share: "Bagikan",
    shareCopied: "Tautan disalin",
    shareLang: (name: string) => `Salin tautan situs ini versi ${name}`,
    breadcrumb: "Jejak halaman",
    /** On the small pages that send an address of the previous site to its new place. */
    moved: "Halaman ini sudah pindah.",
  },
  nav: {
    guides: "Panduan",
    compare: "Perbandingan",
    hardware: "Perangkat keras",
    why: "Mengapa Croom",
    privacy: "Privasi",
    contact: "Kontak",
    menu: "Menu",
    close: "Tutup menu",
    github: "GitHub",
    githubLabel: "Croom di GitHub",
    /** The name in a few words, under the logo in the navigation bar. */
    nameShort: "ruang rapat milik Anda sendiri",
  },
  hero: {
    title: "Ruang rapat yang berjalan di Raspberry Pi",
    lead: "Masuk ke ruangan, tekan Join now (gabung sekarang), dan panggilan langsung tampil di TV. Croom adalah perangkat lunak gratis dan open source untuk ruang rapat Zoom dan Google Meet, di perangkat keras milik Anda.",
    pills: ["Gratis dan open source", "Tanpa akun Croom", "Berjalan di jaringan Anda", "Zoom dan Google Meet"],
    ctaSetup: "Siapkan ruangan",
    ctaCode: "Lihat kodenya di GitHub",
    tableAlt: "Layar meja Room 1. Rapat mulai 6 menit lagi, dengan tombol Join now dan pemesanan hari ini di sampingnya.",
    signAlt: "Papan pintu Room 1, dengan chip merah In use (sedang dipakai) dan pemesanan hari ini.",
    chipsLabel: "Tiga status yang ditampilkan papan pintu",
    chips: { free: "Tersedia", soon: "Segera mulai", busy: "Dipakai" },
  },
  /** The marks of every grid and table: what works, what is only tested against a stand-in, what is not there. */
  marks: {
    works: "Berfungsi",
    partly: "Sebagian",
    standIn: "Hanya simulasi",
    notYet: "Belum",
    yes: "Ya",
    no: "Tidak",
    legendTitle: "Arti tanda-tandanya",
    legend: {
      works: "Sudah berjalan di ruangan sungguhan.",
      partly: "Berfungsi, dengan batasan.",
      standIn: "Diuji di container atau dengan simulasi. Belum dicoba pada yang sungguhan.",
      no: "Belum dibuat, atau tidak didukung.",
    },
  },
  landing: {
    startTitle: "Satu ruangan dalam tiga langkah",
    startLead: "Tanpa dasbor, tanpa layar meja, dan tanpa file yang perlu diedit.",
    needsLabel: "Yang Anda perlukan",
    /** Four things, each under its picture: the room computer, the TV, the camera, the phone. */
    needs: ["Raspberry Pi atau PC", "TV", "Kamera USB dengan mikrofon", "Ponsel atau laptop Anda"],
    /** Three steps: the command, the TV, the phone. */
    start: [
      { title: "Jalankan satu perintah", body: "Di komputer ruangan. Lalu restart komputer itu." },
      { title: "Baca alamatnya di TV", body: "TV menampilkan alamat halaman ruangan, disertai kode QR." },
      { title: "Buka di ponsel Anda", body: "Ikuti Get started di sana, lalu bergabunglah ke panggilan pertama Anda." },
    ],
    startCommandLabel: "Perintah instalasi",
    startTvAlt: "TV sebuah ruangan baru. Tertulis Set up this room, dengan alamat halaman ruangan dalam huruf besar dan kode QR di sampingnya.",
    startPhoneAlt: "Halaman ruangan di ponsel. Daftar Get started: Sign in to Google, Add Zoom keys, Choose a Settings PIN, Connect a calendar, Pair the TV.",
    firstCallTitle: "Untuk panggilan pertama, salah satu dari dua hal ini",
    firstCall: ["Akun Google untuk ruangan, untuk bergabung ke Google Meet.", "Kunci sebuah aplikasi Zoom Meeting SDK, untuk bergabung ke Zoom."],
    startNote: "Terus terang, proyek ini belum mencoba langkah mulai cepat ini pada perangkat keras sungguhan. Langkah ini dijalankan di container Debian 13 setiap kali ada perubahan.",
    startMore: "Semua langkah, dalam satu halaman",
    roomTitle: "Bagian-bagian sebuah ruangan",
    room: {
      caption: "Komputer ruangan tersambung dengan kabel ke TV dan kamera. Layar lainnya menjangkaunya lewat jaringan Anda, dan masing-masing opsional.",
      wired: "Tersambung kabel",
      network: "Jaringan Anda",
      optional: "Opsional",
      talksTo: "Berhubungan dengan",
      computer: {
        title: "Komputer ruangan",
        body: "Raspberry Pi atau PC di belakang TV. Komputer ini bergabung ke panggilan saat seseorang menekan Join now.",
      },
      tv: {
        title: "TV",
        body: "Rapat, dan screensaver di antara rapat.",
        alt: "TV di antara rapat: nama ruangan, jam, dan rapat berikutnya yang mulai 6 menit lagi.",
      },
      camera: { title: "Kamera, mikrofon, speaker", body: "Kamera USB dan speakerphone apa pun." },
      table: {
        title: "Layar meja",
        body: "Join now, kontrol rapat, dan semua pengaturan, yang dilindungi PIN. Tablet, atau browser apa pun.",
        alt: "Layar meja saat rapat Zoom: Mute, Turn camera off, Raise hand, Reactions, kontrol kamera, volume speaker, dan tombol merah Leave.",
      },
      sign: {
        title: "Papan pintu",
        body: "Hijau saat tersedia, kuning jingga sepuluh menit sebelum pemesanan, merah saat dipakai.",
        alt: "Papan pintu saat ruangan dipakai: garis merah di sisi layar, chip merah In use, dan pemesanan hari ini.",
      },
      dashboard: { title: "Dasbor", body: "Semua ruangan dalam satu tampilan, di komputer milik Anda sendiri." },
    },
    trustTitle: "Tidak ada perantara antara ruangan Anda dan rapatnya",
    trust: [
      { title: "Tanpa server Croom", body: "Ruangan berhubungan dengan Zoom, Google, dan dasbor Anda sendiri." },
      { title: "Tanpa akun Croom, tanpa biaya lisensi", body: "Tidak ada yang dibayar per ruangan, per bulan, atau per pengguna." },
      { title: "Setiap baris kodenya terbuka", body: "Satu repositori, dengan lisensi Apache 2.0." },
      { title: "Kunci tetap di ruangan", body: "Di perangkat, dan hanya bisa dibaca oleh akun pengguna milik ruangan itu sendiri." },
    ],
    featuresTitle: "Yang bisa dilakukannya",
    features: [
      { title: "Zoom, lewat jalur yang didukung", body: "Croom bergabung lewat Meeting SDK milik Zoom sendiri, bukan lewat browser yang menyamar." },
      { title: "Google Meet, dengan identitasnya sendiri", body: "Setiap ruangan bergabung sebagai pengguna Google Workspace miliknya sendiri, jadi Meet mengizinkannya masuk." },
      { title: "Pesan di depan pintu", body: "Use now, Book, Cancel, dan End now ada di layar ruangan itu sendiri, dan dicatat ke kalender ruangan." },
      { title: "TV adalah bagian dari ruangan", body: "Croom menemukan TV di jaringan, menyalakannya sebelum rapat, dan memberi meja sebuah remote serta touchpad." },
      { title: "Kamera yang memuat semua orang", body: "Gerakan kiri-kanan, atas-bawah, zoom, tiga preset, dan Frame people, untuk kamera yang bisa digerakkan." },
      { title: "Pengaturan tanpa terminal", body: "Kunci, pemeriksaan, log, Wi-Fi, dan login Google ada di layar meja, dilindungi PIN." },
      { title: "Pembaruan yang membatalkan dirinya sendiri", body: "Ruangan diperbarui dari meja. Komputer ruangan dan Raspberry Pi di meja kembali sendiri ke versi sebelumnya jika versi baru tidak mau berjalan." },
      { title: "Laptop pun bisa dipakai", body: "Untuk panggilan Webex, atau rapat Teams yang tidak bisa diikuti ruangan, Laptop mode meminjamkan kamera dan TV ruangan ke laptop di meja." },
      { title: "Catatan rapat, saat Anda membutuhkannya", body: "Ringkasan, keputusan, dan tindak lanjut dari rapat di ruangan, atau dari panggilan di server Jitsi Meet Anda sendiri, oleh layanan AI pilihan Anda. Hanya diuji dengan simulasi." },
    ],
    worksTitle: "Yang sudah berfungsi hari ini, dan yang belum",
    works: {
      /** Five groups, in the order of WORKS (lib/works.ts), each with as many rows. A row with nothing to add has no note. */
      groups: [
        {
          title: "Rapat",
          rows: [
            { name: "Zoom, di akun Anda sendiri" },
            { name: "Zoom, diselenggarakan akun lain", note: "Aplikasi Meeting SDK Anda harus lolos tinjauan Zoom. Belum diverifikasi pada rapat sungguhan." },
            { name: "Google Meet", note: "Ruangan login ke akun Google miliknya sendiri. Hanya dicoba dengan akun Google Workspace." },
            { name: "Jitsi Meet, di server yang Anda tentukan", note: "Dicoba dengan server yang dihosting sendiri di container. Belum di ruangan sungguhan." },
            { name: "BigBlueButton, di server yang Anda tentukan", note: "Hanya diuji dengan simulasi. Belum dengan server sungguhan atau di ruangan sungguhan." },
            { name: "La Suite Meet, di server yang Anda tentukan", note: "Hanya diuji dengan simulasi. Belum dalam panggilan di server sungguhan atau di ruangan sungguhan." },
            { name: "Microsoft Teams", note: "Lewat Azure Communication Services, yang disiapkan dan dibayar organisasi Anda sendiri. Diuji dengan simulasi, belum pernah di rapat sungguhan." },
            { name: "Webex", note: "Gunakan Laptop mode." },
          ],
        },
        {
          title: "Kalender",
          rows: [
            { name: "Google Calendar", note: "Menampilkan, bergabung, dan memesan. Perlu Google Workspace." },
            { name: "Microsoft 365", note: "Menampilkan pemesanan dan bergabung ke rapatnya. Memesan dari layar ruangan jika ruangan diizinkan menulis ke kotak surat ruangan." },
            { name: "Server kalender Anda sendiri (CalDAV)", note: "Menampilkan pemesanan, bergabung ke rapatnya, dan memesan. Dicoba dengan Radicale dan Nextcloud di container. Belum di ruangan sungguhan." },
            { name: "Tanpa kalender", note: "Bergabung dengan tautan atau ID rapat." },
          ],
        },
        {
          title: "Komputer ruangan",
          rows: [
            { name: "Raspberry Pi 5" },
            { name: "Raspberry Pi 4 (4 GB)" },
            { name: "PC dengan Debian 13 atau Ubuntu 24.04 LTS", note: "Instalasinya diverifikasi di container. Tanpa switch laptop." },
          ],
        },
        {
          title: "Kontrol TV dari meja",
          rows: [
            { name: "LG webOS" },
            { name: "Samsung Tizen" },
            { name: "Sony Bravia" },
            { name: "Roku TV" },
            { name: "Fire TV" },
            { name: "Google TV" },
          ],
        },
        {
          title: "Sistem Anda sendiri",
          rows: [
            { name: "Sistem gedung, lewat MQTT", note: "Dicoba dengan Mosquitto dan Home Assistant di container. Belum pernah dengan sistem gedung sungguhan." },
            { name: "Prometheus, Grafana, dan peringatan", note: "Dari dasbor. Dicoba di container dengan ruangan simulasi, belum pernah dengan sekumpulan ruangan sungguhan." },
            { name: "Pembaruan dari mirror Anda sendiri", note: "Dicoba dengan Forgejo di container. Belum pernah dengan mirror sungguhan milik organisasi." },
          ],
        },
      ],
      tvNote: "Layar HDMI apa pun bisa menampilkan rapat. Kontrol dari meja hanya untuk enam jenis TV ini.",
      network: "Halaman ruangan terbuka di jaringan Anda, tanpa login. Hanya Settings yang dilindungi PIN. Halamannya tersedia lewat HTTP biasa dan lewat HTTPS: setiap ruangan punya otoritas sertifikatnya sendiri, dan sebuah layar terlindungi setelah layar itu memercayai otoritas tersebut. Aplikasi papan pintu belum memakai HTTPS, dan HTTPS belum dicoba pada perangkat sungguhan. Tempatkan ruangan di jaringan yang Anda percayai.",
      closing: "Terus terang, Croom masih muda. Sebagian besarnya dibuat dan dijalankan di ruang rapat sungguhan, di Raspberry Pi, di fork asalnya. Proyek ini sendiri belum memverifikasinya pada perangkat keras sungguhan.",
    },
    faqTitle: "Pertanyaan umum",
    faq: [
      { q: "Apakah Croom benar-benar gratis?", a: "Ya. Perangkat lunaknya gratis dan open source dengan lisensi Apache 2.0. Anda membayar perangkat kerasnya. Tidak ada akun Croom, tidak ada langganan, dan tidak ada versi berbayar." },
      { q: "Akun apa saja yang saya perlukan?", a: "Untuk Croom sendiri, tidak ada. Untuk bergabung ke Google Meet, ruangan memerlukan akun Google miliknya sendiri: ruangan proyek ini memakai pengguna Google Workspace, dan akun pribadi belum dicoba. Untuk bergabung ke Zoom, ruangan memerlukan kunci sebuah aplikasi Meeting SDK, yang dibuat dengan akun developer Zoom. Untuk bergabung ke Jitsi Meet, ruangan memerlukan nama server Anda di Settings, dan tidak memerlukan akun kecuali server itu meminta token. Memesan dari layar ruangan memerlukan kalender yang boleh ditulisi ruangan: Google Workspace, atau kotak surat ruangan Microsoft 365 (hanya diuji dengan simulasi)." },
      { q: "Apakah ruangan mendengarkan atau merekam?", a: "Tidak, kecuali Anda mengaktifkannya. Kamera dan mikrofon dipakai oleh rapat. Jika catatan rapat diaktifkan di Settings, seseorang di ruangan bisa meminta ruangan membuat catatan dari satu rapat: TV memberitahukannya, suaranya dikirim ke layanan pengenalan suara yang Anda pilih dan tidak ke tempat lain, dan suara itu dihapus begitu sudah menjadi kata-kata." },
      { q: "Amankah dipasang di jaringan kantor saya?", a: "Halaman ruangan terbuka bagi siapa pun di jaringan yang sama, supaya layar meja dan papan pintu tidak perlu login. Pengaturan dilindungi PIN. Halamannya tersedia lewat HTTP biasa dan lewat HTTPS, dengan sertifikat dari otoritas sertifikat milik ruangan itu sendiri: layar yang memercayai otoritas itu terlindungi dari orang yang menyadap jaringan. Hal itu belum dicoba pada perangkat sungguhan. Tempatkan ruangan di jaringan yang Anda percayai, seperti halnya printer." },
    ],
    guidesTitle: "Panduan",
    guidesAll: "Semua panduan",
    originTitle: "Dibangun di Prancis, secara terbuka",
    originBody: "Croom berawal sebagai cara untuk berhenti menyewa ruang rapat dari perusahaan yang menjual rapatnya. Croom dibuat oleh orang-orang yang memakainya.",
    originBy: "Dibangun oleh",
    supportTitle: "Bantu menjadikannya lebih baik",
    supportBody: "Sudah mencoba Croom dengan TV, kamera, atau panel yang belum kami coba? Ceritakan hasilnya kepada kami.",
    supportIssue: "Buka issue",
    supportContributing: "Baca panduan kontribusi",
    cta: "Siapkan ruangan",
    backHome: "Kembali ke beranda",
  },
  hardware: {
    title: "Perangkat keras untuk ruangan Croom",
    lead: "Croom adalah perangkat lunak. Komponennya Anda beli sendiri, dan sebagian besar bisa berupa sesuatu yang sudah Anda miliki.",
    needTitle: "Yang Anda perlukan",
    /** Two lists of four, each line under its picture: one room, then what several rooms add. */
    one: {
      title: "Satu ruangan",
      note: "Cukup untuk panggilan pertama.",
      items: [
        "Raspberry Pi 4 (4 GB) atau 5, atau PC",
        "TV, atau layar HDMI apa pun",
        "Kamera USB dengan mikrofon",
        "Ponsel atau laptop Anda, sebagai remote",
      ],
    },
    fleet: {
      title: "Beberapa ruangan",
      note: "Tambahkan yang diperlukan tiap ruangan.",
      items: [
        "Layar meja: tablet, atau Raspberry Pi kedua dengan layar sentuh",
        "Papan pintu: layar kecil apa pun yang punya browser",
        "Dasbor: komputer 64-bit apa pun yang menjalankan Docker",
        "File konfigurasi untuk setiap ruangan",
      ],
    },
    firstCall: "Untuk panggilan pertamanya, ruangan juga memerlukan akun Google miliknya sendiri, atau kunci sebuah aplikasi Zoom Meeting SDK.",
    tableTitle: "Ruangan acuan",
    tableLead: "Ruangan tempat Croom dibuat dan dijalankan, dan apa lagi yang bisa dipakai di tiap posisi.",
    colPart: "Komponen",
    colReference: "Yang dipakai ruangan acuan",
    colOther: "Apa lagi yang bisa dipakai",
    /** Seven rows: room device, camera and sound, TV, table screen, door sign, dashboard, Laptop mode. */
    rows: [
      {
        part: "Perangkat ruangan",
        reference: "Raspberry Pi 5, atau Raspberry Pi 4 dengan memori 4 GB, yang menjalankan Raspberry Pi OS 64-bit dengan desktop (Bookworm atau Trixie).",
        other: "PC (x86-64) dengan Debian 13 atau Ubuntu 24.04 LTS, diinstal tanpa desktop. Hanya diverifikasi di container, belum pada perangkat keras PC sungguhan.",
      },
      {
        part: "Kamera, mikrofon, dan speaker",
        reference: "Logitech MeetUp. Kontrol kamera Croom dibangun dengan perangkat ini.",
        other: "Kamera USB dan speakerphone apa pun bisa bergabung ke rapat. Gerakan kiri-kanan, atas-bawah, zoom, dan Frame people memerlukan kamera yang bisa digerakkan.",
      },
      {
        part: "TV",
        reference: "Smart TV LG webOS atau Samsung Tizen, supaya meja bisa menyalakannya, mengganti inputnya, dan mengatur volumenya.",
        other: "Sony Bravia, Roku TV, Fire TV, atau Google TV: lihat tabel di bawah. Layar HDMI lain apa pun bisa menampilkan rapat, tetapi tidak bisa dikendalikan dari meja.",
      },
      {
        part: "Layar meja",
        reference: "Raspberry Pi kedua dengan layar sentuh 10,1 inci.",
        other: "Tablet atau laptop apa pun yang punya browser. Atau PC dengan Debian 13 dan layar sentuh, hanya diverifikasi di container.",
      },
      {
        part: "Papan pintu",
        reference: "Panel dinding PoE SMT1019 dengan Android 14, yang menjalankan aplikasi Door Sign. Bilah LED-nya menyala dengan warna status.",
        other: "Layar kecil apa pun yang punya browser. Bilah LED hanya ada di panel dinding.",
      },
      {
        part: "Dasbor",
        reference: "Raspberry Pi 4 atau 5 dengan memori 4 GB atau lebih, tersendiri.",
        other: "Komputer 64-bit apa pun yang menjalankan Docker. Atau Kubernetes, dengan chart Helm yang belum pernah diinstal di cluster sungguhan. Satu ruangan saja tidak memerlukan dasbor.",
      },
      {
        part: "Laptop mode",
        reference: "Switch USB ATEN US234 dan relay yang disambungkan ke Raspberry Pi. PC tidak punya switch laptop.",
        other: "Tidak perlu dipasang jika semua panggilan di ruangan itu memakai Zoom, Google Meet, atau server Jitsi Meet Anda.",
      },
    ],
    tvTitle: "TV yang bisa dikendalikan dari meja",
    tvLead: "Layar HDMI apa pun bisa menampilkan rapat. Enam jenis TV ini juga bisa dinyalakan dan dikendalikan dari meja, lewat jaringan Anda.",
    costTitle: "Berapa biayanya",
    costParas: [
      "Perangkat lunaknya gratis. Tidak ada lisensi per ruangan, per bulan, atau per pengguna, dan tidak ada versi berbayar.",
      "Anda membayar perangkat kerasnya, satu kali. Halaman biaya mencantumkan setiap komponen beserta harganya, dan membandingkan totalnya dengan sistem ruangan berlisensi.",
    ],
  },
  /** The table of TV brands (the hardware page and the TV guide). The brands' names are in lib/tv-brands.ts. */
  tvGrid: {
    caption: "Yang bisa dilakukan meja dengan tiap jenis TV",
    colTv: "TV",
    colOn: "Nyalakan",
    colInput: "Ganti input",
    colVolume: "Volume",
    colPointer: "Pointer TV",
    colTested: "Diuji",
    samsungInput: "Input membuka menu sumber milik TV itu sendiri.",
    tested: "Tidak satu pun dari keenamnya pernah dijalankan dengan TV sungguhan oleh proyek ini. Setiap ruangan memastikan sendiri TV-nya saat pertama kali dipakai.",
  },
  why: {
    title: "Mengapa Croom ada",
    lead: "Ruang rapat seharusnya bisa dipakai untuk rapat apa pun, di perangkat keras milik Anda.",
    sections: [
      {
        title: "Ruangan tidak semestinya menjadi milik satu platform",
        paras: [
          "Kebanyakan sistem ruangan dijual oleh perusahaan yang juga menjual rapatnya. Harganya ribuan dolar per ruangan, lalu masih ada lisensi setiap bulan. Sistem itu juga mengikat ruangan pada satu platform.",
          "Menurut kami itu terbalik. Ruangan itu milik Anda. Ruangan itu seharusnya bisa bergabung ke rapat tempat Anda diundang.",
        ],
      },
      {
        title: "Raspberry Pi sudah cukup",
        paras: [
          "Bergabung ke rapat video bukan pekerjaan berat. Sebuah Raspberry Pi di belakang TV sanggup melakukannya. Tambahkan kamera dengan mikrofon dan browser di meja, dan Anda sudah punya ruangan.",
        ],
      },
      {
        title: "Terbuka, supaya Anda bisa membaca dan memperbaikinya",
        paras: [
          "Di ruang rapat ada kamera dan mikrofon. Anda semestinya bisa membaca apa yang dilakukan perangkat lunak di baliknya. Setiap baris kode Croom terbuka untuk umum, dengan lisensi Apache 2.0.",
          "Jika ada yang tidak cocok dengan ruangan Anda, Anda bisa mengubahnya, atau meminta orang yang bisa. Tidak ada yang harus menunggu vendor.",
        ],
      },
      {
        title: "Terus terang, Croom masih muda",
        paras: [
          "Croom tidak bergabung ke Webex, dan belum pernah bergabung ke rapat Teams sungguhan: bergabung ke Teams hanya diuji dengan simulasi. Halaman ruangan tidak meminta login, dan HTTPS hanya melindungi layar yang memercayai otoritas sertifikat milik ruangan itu sendiri, jadi ruangan sebaiknya berada di jaringan yang Anda percayai.",
          "Sebagian besar Croom dibuat dan dijalankan di ruang rapat sungguhan, di Raspberry Pi. Proyek ini sendiri belum memverifikasinya pada perangkat keras sungguhan. Bagian-bagian yang lebih baru hanya diuji di container atau dengan simulasi: langkah mulai cepat, PC sebagai komputer ruangan, kontrol TV, kalender Microsoft 365, Jitsi Meet, bergabung ke Microsoft Teams, dan catatan rapat. Beranda menandai mana yang mana.",
        ],
      },
      {
        title: "Siapa yang membangunnya",
        paras: [
          "Croom dibangun di Prancis oleh Amir Moradi, secara terbuka: setiap perubahan terbuka untuk umum.",
          "Croom berdiri di atas karya orang lain, yang diberi ucapan terima kasih di repositori. Siapkan satu ruangan, ceritakan hasilnya kepada kami, dan Anda ikut membangunnya.",
        ],
      },
    ],
  },
  privacy: {
    title: "Privasi dan keamanan",
    updated: "Diperbarui 8 Desember 2026",
    lead: "Situs ini tidak menyimpan apa pun tentang Anda. Ruangan Croom tidak punya cloud di belakangnya. Berikut yang dilakukan masing-masing.",
    /** The first section is shown in a highlighted box. */
    sections: [
      {
        title: "Situs ini",
        items: [
          "Tidak memasang cookie.",
          "Tidak punya analitik, iklan, atau pelacakan.",
          "Tidak memuat apa pun dari situs lain. Font, gambar, dan skrip semuanya berasal dari croom.to.",
          "Menyimpan satu hal di browser Anda: bahasa yang Anda pilih. Tidak ada lagi yang disimpan.",
        ],
      },
      {
        title: "Formulir kontak",
        paras: [
          "Formulir kontak mengirim apa yang Anda ketik, dan waktu Anda mengirimnya, kepada orang-orang yang merawat proyek ini. Tidak ada yang ditambahkan: tanpa cookie, tanpa pengenal, tanpa detail tentang browser Anda.",
          "Pesan itu melewati sebuah relay kecil di contact.croom.to. Itulah satu-satunya alamat di luar croom.to yang boleh dihubungi situs ini, dan hanya saat Anda menekan Kirim pesan.",
        ],
      },
      {
        title: "Dengan siapa ruangan berkomunikasi",
        paras: [
          "Tidak ada server Croom, tidak ada akun, dan tidak ada telemetri dari kami. Ruangan tidak pernah melapor kepada kami. Ruangan berhubungan dengan:",
        ],
        items: [
          "Zoom, untuk bergabung ke rapat Zoom.",
          "Google, untuk kalender ruangan dan untuk Google Meet.",
          "Server Jitsi Meet, hanya jika Anda menentukannya: ruangan memuat halaman rapatnya dari server itu, dan tidak dari server lain.",
          "Server BigBlueButton, hanya jika Anda menentukannya: ruangan memuat halaman rapat dari server-server itu, dan tidak dari server lain. Baru diuji dengan simulasi.",
          "Server La Suite Meet, hanya jika Anda menentukannya: ruangan memuat halaman panggilan dari server-server itu, dan tidak dari server lain; suara dan gambar panggilan dikirim ke server LiveKit yang disebut panggilan itu. Baru diuji dengan simulasi.",
          "Server kalender Anda sendiri (CalDAV), hanya jika ruangan membaca kalendernya di sana.",
          "Microsoft, hanya jika ruangan membaca kalender Microsoft 365.",
          "Azure Communication Services milik Microsoft, hanya jika Anda mengaktifkan bergabung ke rapat Teams, dengan kunci milik organisasi Anda sendiri. Pustaka panggilan Microsoft, yang menjalankan rapat di halaman ruangan, mengirim data penggunaannya sendiri ke Microsoft.",
          "Layanan pengenalan suara dan model bahasa yang Anda pilih, hanya selama ruangan membuat catatan, dan saat seseorang menekan Check di Settings. Catatan rapat mati secara bawaan, dan hanya diuji dengan simulasi layanan tersebut.",
          "Relay email yang Anda tentukan, hanya saat seseorang di meja meminta catatan rapat dikirim lewat email ke penyelenggara pemesanan. Pengiriman catatan lewat email mati secara bawaan, dan hanya diuji dengan simulasi server email.",
          "Folder atau webhook yang Anda tentukan untuk catatan rapat, hanya saat seseorang di meja mencentangnya: teks catatan, tidak pernah tautannya dan tidak pernah suara. Mati secara bawaan, dan diuji dengan simulasi, serta sekali dengan Nextcloud dan penerima webhook di dalam kontainer.",
          "Broker MQTT yang Anda tentukan, hanya jika Anda menyalakan sistem gedung: apakah ruangan sedang dipesan dan dipakai, berapa orang di dalamnya selama penghitungan menyala, dan kapan pemesanan berikutnya dimulai (judulnya hanya jika Anda mengizinkan). Tidak pernah gambar atau suara. Mati secara bawaan, dan diuji dengan simulasi broker, serta sekali dengan Mosquitto dan Home Assistant di dalam kontainer.",
          "Helpdesk yang Anda tentukan (GLPI, Zammad, alamat email, atau webhook), hanya jika Anda menyalakan Laporkan masalah, dan hanya saat seseorang di meja menekan Kirim: nama, lokasi, dan alamat ruangan, perangkat lunaknya, apa yang sedang dilakukannya, layar meja dan papan pintunya, masalah yang telah dicatatnya, nomor aset yang Anda berikan, zona waktunya, berapa banyak peringatan dan galat yang dihitung lognya dalam sehari terakhir (tidak pernah satu baris pun darinya), serta catatan orang itu, jika ia menulisnya. Tidak pernah gambar atau suara, dan tidak ada yang diucapkan, ditampilkan, atau disebut dalam rapat. Periksa, di Pengaturan, juga menghubungi helpdesk, tanpa mengirim apa pun tentang keadaan ruangan. Mati secara bawaan, dan hanya diuji dengan simulasi.",
          "Dasbor Anda sendiri, jika Anda menjalankannya. Dasbor tidak meneruskan apa pun, kecuali Anda memberinya webhook untuk peringatan: lalu dasbor mengirim ke webhook itu nama ruangan, dan kapan ruangan itu offline atau kembali.",
          "GitHub, atau mirror yang Anda tentukan, untuk mencari versi Croom yang lebih baru.",
          "Feed publik ESPN, hanya jika Anda mengaktifkan skor football di papan pintu. Secara bawaan fitur ini mati.",
        ],
      },
      {
        title: "Kamera dan mikrofon",
        paras: [
          "Kamera dan mikrofon dipakai oleh rapat, di halaman rapat itu sendiri. Croom tidak merekam atau mentranskripsi rapat, kecuali catatan rapat diaktifkan di Settings ruangan dan seseorang di ruangan lalu memulainya untuk satu rapat itu.",
          "Catatan rapat mati sampai Anda mengaktifkannya. Selama ruangan membuat catatan, TV dan layar mejanya memberitahukannya, dan dalam panggilan ruangan memberi tahu peserta lain lewat namanya dan di obrolan. Ruangan hanya mencatat panggilan di server Jitsi Meet yang Anda kelola, tidak pernah panggilan Zoom, Google Meet, atau Teams. Ruangan lalu mengirim suara rapat itu ke layanan pengenalan suara yang Anda pilih, dan kata-katanya ke model bahasa yang Anda pilih, dan tidak ke pihak lain. Jika keduanya berjalan di jaringan Anda sendiri, tidak ada yang keluar dari jaringan itu. Jika Anda memilih layanan yang dihosting, layanan itu menerima suara atau kata-katanya dan menyimpannya menurut ketentuannya sendiri, dan layar meja menyebutkan namanya sebelum siapa pun memulai. Dalam panggilan yang ditranskripsi sendiri oleh server Jitsi Meet Anda, dan jika Anda juga mengaktifkannya, ruangan tidak mengirim suara apa pun: ruangan mengambil baris-baris dari server itu sendiri, masing-masing dengan nama yang diketik orangnya di panggilan, dan ke mana server mengirim suara diatur di server, bukan oleh ruangan, dan layanan transkripsi yang dipakainya mungkin berada di luar jaringan Anda.",
          "Suara dihapus begitu sudah diubah menjadi kata-kata. Kata-kata dan catatannya tetap di komputer ruangan selama 24 jam, kecuali Anda mengatur waktu lain, dan hanya bisa dibaca dengan tautan yang ditampilkan layar meja selama rapat. Setelah itu semuanya dihapus. Tidak ada yang dikirim ke kami, dan tidak ada yang dikirim ke dasbor Anda. Jika seseorang di meja memintanya, catatan juga dikirim lewat email ke penyelenggara pemesanan: salinan itu milik penyelenggara, dan ruangan tidak bisa menghapusnya. Jika ia mencentangnya, catatan juga dikirim ke folder atau webhook yang Anda tentukan: salinan itu milik organisasi Anda, dan ruangan juga tidak bisa menghapusnya.",
          "Jika Anda mengaktifkan Auto framing (pembingkaian otomatis) atau penghitungan orang, komputer ruangan juga melihat sendiri gambar kamera, untuk mencari di mana orang berada atau berapa banyak. Yang disimpan hanya angka, tidak pernah gambar.",
          "Di panel dinding SMT1019, aplikasi Door Sign bisa berfungsi sebagai kamera untuk UniFi Protect. Fitur ini mati secara bawaan, dan tetap mati sampai Anda mengaktifkannya.",
        ],
      },
      {
        title: "Di jaringan Anda",
        paras: [
          "Halaman ruangan terbuka bagi siapa pun di jaringan yang sama. Ini memang disengaja: layar meja dan papan pintu tidak perlu login.",
          "Artinya juga, siapa pun yang bisa menjangkau perangkat ruangan di port 8080 dapat mengendalikan rapat, serta membaca judulnya, tautannya, dan siapa saja pesertanya. Hanya Settings (pengaturan) yang dilindungi PIN, sepanjang 4 sampai 8 digit.",
          "Perangkat memakai HTTP biasa dan HTTPS. Untuk HTTPS, setiap ruangan membuat otoritas sertifikatnya sendiri, tanpa layanan dari luar: layar yang memercayainya berkomunikasi dengan ruangan secara terenkripsi, dan layar yang tidak memercayainya mendapat peringatan dari browsernya. Aplikasi papan pintu masih memakai HTTP biasa, dan HTTPS belum dicoba pada perangkat sungguhan. Tempatkan ruangan di jaringan yang Anda percayai, seperti halnya printer.",
          "Dasbor juga memakai HTTP biasa. Reverse proxy milik Anda sendiri bisa menaruh TLS dan login organisasi Anda di depannya. Itu tidak melindungi halaman ruangan di port 8080.",
        ],
      },
      {
        title: "Kunci",
        paras: [
          "Kunci kalender atau kata sandi server kalender Anda sendiri, kunci Zoom, kunci Azure Communication Services untuk Teams, kunci server Jitsi Meet yang memintanya, kunci layanan catatan rapat dan kata sandi relay email, kata sandi atau rahasia folder atau webhook tujuan pengiriman catatan, kata sandi broker MQTT, kunci helpdesk untuk Laporkan masalah, kunci pairing TV, kunci dasbor milik ruangan itu sendiri, dan kunci otoritas sertifikat milik ruangan itu sendiri untuk HTTPS tetap di perangkat ruangan, dan hanya bisa dibaca oleh akun pengguna milik ruangan itu sendiri. Kunci itu tidak dikirim kepada kami, karena memang tidak ada tempat untuk mengirimnya.",
        ],
      },
      {
        title: "Cara memeriksanya sendiri",
        items: [
          "Kode sumbernya terbuka: perangkat lunak ruangan, aplikasi papan pintu, dasbor, dan situs ini.",
          "Pasang ruangan di jaringan yang bisa Anda pantau, dan lihat apa saja yang dihubunginya.",
          "Kebijakan keamanan situs ini melarang browser Anda terhubung ke mana pun selain croom.to dan relay kontak.",
        ],
      },
    ],
    source: "Kode sumber",
  },
  contact: {
    title: "Kontak",
    lead: "Ada pertanyaan, catatan soal perangkat keras, atau ide? Tulis kepada orang-orang yang merawat Croom.",
    required: "wajib diisi",
    name: "Nama",
    namePlaceholder: "Nama Anda",
    email: "Email",
    emailPlaceholder: "you@example.com",
    type: "Tentang apa?",
    typePlaceholder: "Pilih salah satu",
    /** The six values the relay accepts, in the order of the list. */
    types: {
      general: "Pertanyaan umum",
      technical: "Bantuan teknis",
      enterprise: "Kebutuhan perusahaan",
      partnership: "Kemitraan",
      contribution: "Berkontribusi pada proyek",
      other: "Lainnya",
    },
    organization: "Organisasi",
    organizationPlaceholder: "Nama organisasi Anda",
    subject: "Subjek",
    subjectPlaceholder: "Beberapa kata",
    message: "Pesan",
    messagePlaceholder: "Ceritakan lebih lanjut",
    check: (a: number, b: number) => `Pemeriksaan keamanan: berapa ${a} + ${b}?`,
    checkPlaceholder: "Jawabannya",
    checkHelp: "Ini untuk mencegah spam otomatis.",
    submit: "Kirim pesan",
    sending: "Mengirim…",
    note: "Formulir ini mengirim apa yang Anda ketik kepada orang-orang yang merawat proyek ini, dan tidak ada yang lain.",
    successTitle: "Pesan terkirim",
    successBody: "Terima kasih sudah menulis. Kami menjawab lewat email.",
    errorTitle: "Pesan tidak terkirim",
    errorCheck: "Itu bukan jawaban yang benar untuk pemeriksaan keamanan. Ini soal yang baru.",
    errorGeneric: "Ada yang tidak beres di perjalanan. Coba lagi nanti, atau gunakan salah satu cara lain di bawah ini.",
    otherTitle: "Cara lain menghubungi kami",
    discussionsTitle: "GitHub Discussions",
    discussionsBody: "Pertanyaan, ide, dan obrolan umum tentang Croom, secara terbuka.",
    issuesTitle: "Laporkan masalah",
    issuesBody: "Menemukan bug, atau mencoba perangkat keras yang belum kami coba? Buka issue di GitHub.",
  },
  guidesUi: {
    title: "Panduan",
    lead: "Siapkan ruangan langkah demi langkah: Raspberry Pi, kalender, Zoom, Google Meet, Jitsi Meet, papan pintu, TV, dan dasbor.",
    read: "Baca panduan",
    faqTitle: "Pertanyaan umum",
    related: "Baca juga",
    cta: "Dapatkan Croom di GitHub",
    ctaNote: "Gratis dan open source. Tanpa akun Croom, dan tidak ada yang dibayar per ruangan.",
    updated: (date: string) => `Diperbarui ${date}`,
    allGuides: "Semua panduan",
  },
  compareUi: {
    title: "Croom dibandingkan sistem ruang rapat lain",
    lead: "Perbandingan dalam bahasa sederhana dan sudah dicek faktanya, dengan sistem ruangan yang paling banyak dipakai: berapa biaya sebuah ruangan, rapat mana yang bisa diikutinya, dan kapan sistem lain lebih cocok.",
    read: "Baca perbandingan",
    verdictTitle: "Ringkasnya",
    tableTitle: "Berdampingan",
    criterion: "Kriteria",
    edgeCroom: "Unggul: Croom",
    edgeOther: (name: string) => `Unggul: ${name}`,
    chooseOther: (name: string) => `Kapan ${name} lebih cocok`,
    chooseCroom: "Kapan Croom lebih cocok",
    sourcesTitle: "Sumber",
    checked: (date: string) =>
      `Fakta dicek pada ${date} di halaman publik masing-masing penerbit. Produk bisa berubah: jika ada yang sudah tidak tepat di sini, beri tahu kami di GitHub dan kami akan memperbaikinya.`,
    disclosure: "Ditulis oleh orang-orang yang membuat Croom. Kami berusaha faktual dan adil: setiap pernyataan tentang produk lain disertai tautan ke sumbernya.",
    allComparisons: "Semua perbandingan",
    related: "Perbandingan lain",
  },
  footer: {
    tagline: "Ruang rapat yang berjalan di Raspberry Pi. Gratis dan open source.",
    /** One line that explains the name. */
    name: "Croom: ruang rapat milik Anda sendiri",
    builtBy: "Dibangun di Prancis oleh",
    icons: "Ikon",
    typeface: "Huruf",
    /** A small link to the repository's ACKNOWLEDGEMENTS.md: the site itself names nobody else. */
    acknowledgements: "Ucapan terima kasih",
    source: "Kode sumber",
    /** Followed by a link to Cachety. */
    licenseSite: "Kode situs AGPL-3.0, dari",
    licenseCroom: "Croom sendiri Apache-2.0",
  },
  notFound: {
    message: "Halaman ini tidak ada.",
    back: "Kembali ke Croom",
  },
};
