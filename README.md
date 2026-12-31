# Heroes — Portal Akademik Siswa

Dibuat oleh [Lalu Arif Trasna Ashari](https://github.com/LALUARIFTA) · [Portofolio](https://porto.laluarif.site/)

Template frontend berbahasa Indonesia untuk portal akademik. Dashboard dapat dibuka tanpa login dan sudah berisi jadwal, nilai, kehadiran, tugas, pesan, serta notifikasi contoh.

**[Buka demo GitHub Pages](https://laluarifta.github.io/heroes_portal_akademik_dashboard_siswa-/)**

## Pratinjau

![Pratinjau dashboard Heroes: jadwal pelajaran, nilai terbaru, kalender tugas dan ujian, serta profil siswa](docs/images/dashboard-preview.png)

## Jalankan secara lokal

Gunakan Node.js 24 LTS. Setelah mengklon repositori atau membuat salinan lewat **Use this template**:

```bash
npm ci
npm run dev
```

Untuk melihat hasil yang akan dipublikasikan:

```bash
npm run build
npm run preview
```

## Struktur proyek

```text
├── index.html                  # Kerangka dashboard
├── src/
│   ├── main.js                  # Navigasi, interaksi, penyimpanan, dan grafik
│   ├── data/demo.js             # Profil dan data akademik contoh
│   ├── styles/dashboard.css     # Gaya khusus dashboard
│   └── assets/images/           # Avatar dan ilustrasi antarmuka
├── docs/images/                 # Pratinjau untuk README
├── .github/workflows/pages.yml  # Build dan publikasi GitHub Pages
└── dist/                        # Hasil build, tidak disimpan di Git
```

## Kustomisasi dan publikasi

- Ubah profil dan data contoh di `src/data/demo.js`. Kalender demo menampilkan Desember 2026 agar sesuai dengan data contoh. Warna dan tipografi dapat diubah di `tailwind.config.js` dan `src/styles/dashboard.css`.
- Perubahan pengunjung hanya tersimpan di browser melalui `localStorage`. Pesan dan notifikasi adalah simulasi; tidak ada akun, pengiriman pesan, atau basis data. Gunakan **Reset Data Default** pada menu profil untuk memulihkan data awal. Jangan masukkan data siswa sungguhan.
- Untuk menerbitkan salinan di GitHub, pilih **Settings → Pages → Source → GitHub Actions**, lalu push ke `main` atau jalankan workflow **Deploy GitHub Pages** dari tab **Actions**. Untuk hosting statis lain, unggah isi `dist/`.

Dibangun dengan HTML, JavaScript, Vite, Tailwind CSS, Chart.js, dan Lucide.
