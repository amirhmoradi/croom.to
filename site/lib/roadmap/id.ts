import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "https": {
    title: "HTTPS di halaman ruangan",
    body: "Saat ini halaman ruangan memakai HTTP biasa, jadi ruangan sebaiknya berada di jaringan yang Anda percayai. Dengan HTTPS di perangkat, layar meja dan papan pintu juga akan terlindungi di jaringan bersama.",
  },
  "real-hardware": {
    title: "Dicek pada perangkat keras sungguhan",
    body: "Langkah mulai cepat, PC sebagai komputer ruangan, kontrol TV, kalender Microsoft 365 dan pemesanan di dalamnya, paket sistem, dan image kartu SD hanya diuji di container atau dengan simulasi. Image kartu SD belum pernah dijalankan di Raspberry Pi. Langkah berikutnya adalah memastikan masing-masing di ruangan sungguhan.",
  },
  "zoom-outside-hosts": {
    title: "Rapat Zoom yang diselenggarakan akun lain, dicek pada rapat sungguhan",
    body: "Jalurnya sudah dibuat: aplikasi Meeting SDK Anda sendiri, yang disetujui lewat tinjauan Zoom. Jalur ini belum diverifikasi pada rapat sungguhan yang diselenggarakan akun luar.",
  },
  "self-hosted-meetings": {
    title: "Rapat di layanan yang Anda hosting sendiri",
    body: "Bergabung ke Jitsi Meet, supaya panggilan itu sendiri bisa berjalan di server milik Anda. Saat ini ruangan bergabung ke Zoom dan Google Meet, yang panggilannya berjalan di server mereka.",
  },
  "ai-with-your-provider": {
    title: "Bantuan AI di ruangan, dengan penyedia pilihan Anda",
    body: "Catatan dan ringkasan setelah rapat, subtitel langsung dan terjemahan, dengan layanan AI pilihan Anda atau model yang Anda hosting sendiri. Mati kecuali Anda menyalakannya, dan halamannya akan menyebutkan apa yang dikirim ke mana.",
  },
  "teams-webex": {
    title: "Microsoft Teams dan Webex",
    body: "Bergabung ke rapat Teams dan Webex dari ruangan itu sendiri. Saat ini, panggilan itu ditangani Laptop mode.",
  },
  "screens-in-more-languages": {
    title: "Layar ruangan dalam lebih banyak bahasa",
    body: "Layar meja, papan pintu, dan halaman TV dalam bahasa selain Inggris.",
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
    description: "Yang berikutnya untuk Croom, ruang rapat open source di Raspberry Pi: HTTPS di halaman ruangan, Jitsi Meet, dan bantuan AI dengan penyedia pilihan Anda.",
  },
};

export default { items: ITEMS, copy: COPY };
