import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "real-hardware": {
    title: "Dicek pada perangkat keras sungguhan",
    body: "Langkah mulai cepat, PC sebagai komputer ruangan, kontrol TV, kalender Microsoft 365 dan pemesanan di dalamnya, paket sistem, dan image kartu SD hanya diuji di container atau dengan simulasi. Begitu juga HTTPS di halaman ruangan, layar ruangan dalam bahasa lain, bergabung ke Microsoft Teams, Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk, dan Element Call, catatan rapat dan pengirimannya, kalender di server Anda sendiri (CalDAV), status ruangan untuk sistem gedung (MQTT), pelaporan masalah, pembaruan dari mirror, serta angka dan peringatan dasbor. Sebagian juga sudah dicoba dengan server sungguhan di container: Jitsi Meet, dan cara ruangan memberi tahu panggilan Jitsi Meet bahwa ia sedang membuat catatan; CalDAV dengan Radicale dan Nextcloud; MQTT dengan Mosquitto dan Home Assistant; mirror di Forgejo; angka dan peringatan dengan Prometheus, Grafana, dan ntfy; laporan masalah yang dikirim ke GLPI dan Zammad; catatan rapat yang dikirim ke Nextcloud dan ke penerima webhook; serta layanan catatan rapat di komputer Anda sendiri. Ruangan juga sudah bergabung ke panggilan sungguhan di container, dengan kamera dan mikrofon tiruan: di BigBlueButton 4.0.2 dengan Greenlight 3.9, bersama moderator di browser kedua; di Nextcloud Talk, tanpa orang lain dalam panggilan; dan di Element Call, dengan akunnya sendiri dan sebagai tamu, sendirian. La Suite Meet 1.39 sungguhan menjawab permintaan bergabung dan ruang tunggu sebagaimana ruangan membacanya, tetapi ruangan belum pernah bergabung ke panggilan di sana. Teams hanya diuji dengan simulasi. Image kartu SD belum pernah dijalankan di Raspberry Pi, belum ada ruangan yang pernah ikut rapat Teams sungguhan atau panggilan tempat orang sungguhan saling mendengar, di platform mana pun, dan belum ada ruangan yang pernah membuat catatan dengan mikrofon sungguhan. Langkah berikutnya adalah memastikan masing-masing di ruangan sungguhan.",
  },
  "zoom-outside-hosts": {
    title: "Rapat Zoom yang diselenggarakan akun lain, dicek pada rapat sungguhan",
    body: "Jalurnya sudah dibuat: aplikasi Meeting SDK Anda sendiri, yang disetujui lewat tinjauan Zoom. Jalur ini belum diverifikasi pada rapat sungguhan yang diselenggarakan akun luar.",
  },
  "ai-with-your-provider": {
    title: "Lebih banyak bantuan AI di ruangan, dengan penyedia pilihan Anda",
    body: "Catatan rapat sudah tersedia: ringkasan, keputusan, dan tindak lanjut dari rapat yang diadakan di ruangan, atau dari panggilan di server Jitsi Meet Anda sendiri, dengan layanan AI pilihan Anda atau model yang Anda hosting sendiri, disimpan di ruangan atau juga dikirim lewat email ke penyelenggara rapat. Berikutnya: subtitel langsung dan terjemahan. Mati kecuali Anda menyalakannya, dan layar meja menyebutkan apa yang dikirim ke mana sebelum siapa pun memulai.",
  },
  "door-sign-https": {
    title: "HTTPS untuk aplikasi papan pintu",
    body: "Halaman ruangan bisa disajikan lewat HTTPS, dan layar meja bisa diatur untuk memakainya. Aplikasi papan pintu masih berbicara dengan ruangan lewat HTTP biasa.",
  },
  "la-suite-meet": {
    title: "La Suite Meet",
    body: "Bergabung ke panggilan di La Suite Meet, layanan video open source yang dibangun pemerintah Prancis untuk para pegawainya, di server yang Anda hosting sendiri atau server yang Anda tentukan.",
  },
  "settings-in-more-languages": {
    title: "Settings dalam lebih banyak bahasa",
    body: "Papan pintu, halaman TV, dan layar sehari-hari di meja mengikuti bahasa ruangan. Settings, dan pesan yang ditulis perangkat lunak ruangan, masih dalam bahasa Inggris.",
  },
  "nextcloud-talk": {
    title: "Nextcloud Talk",
    body: "Bergabung ke panggilan Nextcloud Talk di server Nextcloud Anda sendiri, dari ruangan.",
  },
  "element-call": {
    title: "Element Call",
    body: "Bergabung ke rapat Element Call, panggilan video jaringan Matrix, di server yang Anda kelola.",
  },
  "jitsi-own-transcripts": {
    title: "Catatan dari transkripsi server Jitsi Anda sendiri",
    body: "Jika server Jitsi Meet Anda sudah mentranskripsi panggilannya, ruangan bisa memakai teks itu untuk catatannya alih-alih merekam panggilan itu lagi.",
  },
  "signed-releases": {
    title: "Rilis bertanda tangan dan daftar isinya",
    body: "Tanda tangan untuk memeriksa setiap versi, dan software bill of materials (SBOM) yang mencantumkan setiap paket di dalamnya, bagi mereka yang mengaudit apa yang berjalan di ruangan mereka.",
  },
  "notes-to-your-tools": {
    title: "Catatan rapat dikirim ke alat Anda sendiri",
    body: "Saat ini catatan disimpan di ruangan dan bisa dikirim lewat email ke penyelenggara rapat. Berikutnya: mengirimnya ke Nextcloud, La Suite Docs, Outline, atau ruang chat pilihan Anda, yang disebutkan di meja sebelum siapa pun mulai.",
  },
  "report-a-problem": {
    title: "Laporkan masalah dari meja",
    body: "Tombol di meja yang membuka tiket di helpdesk Anda, seperti GLPI atau Zammad, dengan status ruangan terlampir.",
  },
};

const COPY: RoadmapCopy = {
  nav: "Rencana",
  title: "Yang akan datang",
  lead: "Apa yang berikutnya, apa yang sedang kami pertimbangkan, dan apa yang sudah dilakukan sebuah ruangan. Terus terang, tidak ada tanggal: Croom dibuat oleh orang-orang yang memakainya.",
  next: "Berikutnya",
  idea: "Ide yang sedang dipertimbangkan",
  shipped: "Yang dilakukan ruangan hari ini",
  suggest: "Usulkan ide",
  suggestBody: "Ada yang kurang? Buka issue di GitHub. Ide dalam bahasa apa pun kami terima.",
  meta: {
    title: "Rencana: yang akan datang di Croom",
    description: "Yang berikutnya untuk Croom, ruang rapat open source di Raspberry Pi: cek di perangkat keras sungguhan, panggilan di server Anda, rilis bertanda tangan, dan AI.",
  },
};

export default { items: ITEMS, copy: COPY };
