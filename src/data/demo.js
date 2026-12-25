export function createDemoData() {
  return {
    profile: {
      fullName: 'Clara Wijaya',
      firstName: 'Clara',
      role: 'Siswa • XII IPA 1',
      studentId: 'DEMO-0842',
      email: 'clara.wijaya@example.com',
      luckyNumber: 27,
      classRank: 2,
      vacationDays: 187,
      totalYearDays: 300,
      avatarUrl: '',
      emailNotif: true,
      pushNotif: true,
      weeklyDigest: true
    },
    marks: [
      { id: 'm1', subject: 'Fisika', unit: 'Ujian – UNIT 8', score: 5.0, badge: '5', date: '2026-12-23', teacher: 'Pak Hendra Kusuma', status: 'Lulus', note: 'Penguasaan konsep gelombang elektromagnetik sangat kuat.' },
      { id: 'm2', subject: 'Matematika', unit: 'Kuis – Kalkulus Integral', score: 5.5, badge: '5+', date: '2026-12-22', teacher: 'Bu Ratna Dewi', status: 'Lulus', note: 'Penyelesaian soal aplikasi luas daerah sangat rapi.' },
      { id: 'm3', subject: 'Kimia', unit: 'Praktikum – Titrasi Asam Basa', score: 4.0, badge: '4', date: '2026-12-20', teacher: 'Pak Budi Santoso', status: 'Lulus', note: 'Laporan praktikum lengkap, perhatikan ketelitian pipet.' },
      { id: 'm4', subject: 'Geografi', unit: 'Proyek – Peta Tematik GIS', score: 6.0, badge: '6', date: '2026-12-19', teacher: 'Bu Sari Wulandari', status: 'Sempurna', note: 'Analisis spasial sangat detail dan presentasi meyakinkan.' },
      { id: 'm5', subject: 'Bahasa Inggris', unit: 'Esai – Academic Writing', score: 4.5, badge: '4.5', date: '2026-12-17', teacher: 'Ms. Nadia Putri', status: 'Lulus', note: 'Argumen terstruktur baik, variasi kosakata akademik meningkat.' },
      { id: 'm6', subject: 'Biologi', unit: 'Ujian – Genetika Molekuler', score: 5.0, badge: '5', date: '2026-12-15', teacher: 'Bu Lestari Pratama', status: 'Lulus', note: 'Pemahaman sintesis protein sangat tepat.' },
      { id: 'm7', subject: 'Fisika', unit: 'Tugas – Dinamika Rotasi', score: 4.5, badge: '4.5', date: '2026-12-11', teacher: 'Pak Hendra Kusuma', status: 'Lulus', note: 'Diagram gaya bebas jelas dan sistematis.' },
      { id: 'm8', subject: 'Matematika', unit: 'Ujian Tengah Semester', score: 5.0, badge: '5', date: '2026-12-08', teacher: 'Bu Ratna Dewi', status: 'Lulus', note: 'Konsisten di peringkat 2 kelas.' },
      { id: 'm9', subject: 'Kimia', unit: 'Kuis – Termokimia', score: 3.5, badge: '3.5', date: '2026-12-04', teacher: 'Pak Budi Santoso', status: 'Remedial', note: 'Perlu latihan tambahan pada hukum Hess.' },
      { id: 'm10', subject: 'Sejarah', unit: 'Presentasi – Reformasi', score: 5.2, badge: '5.2', date: '2026-12-02', teacher: 'Pak Agus Wijaya', status: 'Lulus', note: 'Sumber referensi primer sangat baik.' }
    ],
    timetable: [
      { id: 't1', day: 'Jumat', subject: 'Geografi', start: '07:30', end: '08:15', room: '219', teacher: 'Bu Sari Wulandari', topic: 'Sistem Informasi Geografis' },
      { id: 't2', day: 'Jumat', subject: 'Fisika', start: '08:25', end: '09:10', room: '128', teacher: 'Pak Hendra Kusuma', topic: 'Induksi Elektromagnetik' },
      { id: 't3', day: 'Jumat', subject: 'Fisika', start: '09:20', end: '10:05', room: '128', teacher: 'Pak Hendra Kusuma', topic: 'Lab Virtual Gelombang' },
      { id: 't4', day: 'Jumat', subject: 'Kimia', start: '10:15', end: '11:00', room: '10', teacher: 'Pak Budi Santoso', topic: 'Kesetimbangan Larutan' },
      { id: 't5', day: 'Jumat', subject: 'Pendidikan Jasmani', start: '11:15', end: '12:00', room: 'Gym', teacher: 'Pak Dimas Prakoso', topic: 'Bola Basket & Kebugaran' },
      { id: 't6', day: 'Jumat', subject: 'Matematika', start: '12:10', end: '12:55', room: '204', teacher: 'Bu Ratna Dewi', topic: 'Integral Parsial' },
      { id: 't7', day: 'Jumat', subject: 'Geografi', start: '13:05', end: '13:50', room: '219', teacher: 'Bu Sari Wulandari', topic: 'Penginderaan Jauh' },
      { id: 't8', day: 'Senin', subject: 'Matematika', start: '07:30', end: '09:00', room: '204', teacher: 'Bu Ratna Dewi', topic: 'Turunan Fungsi Trigonometri' },
      { id: 't9', day: 'Senin', subject: 'Biologi', start: '09:15', end: '10:45', room: 'Lab 2', teacher: 'Bu Lestari Pratama', topic: 'Bioteknologi Modern' },
      { id: 't10', day: 'Senin', subject: 'Bahasa Inggris', start: '11:00', end: '12:30', room: '112', teacher: 'Ms. Nadia Putri', topic: 'Critical Reading & Essay' },
      { id: 't11', day: 'Selasa', subject: 'Kimia', start: '07:30', end: '09:00', room: '10', teacher: 'Pak Budi Santoso', topic: 'Reaksi Redoks & Elektrokimia' },
      { id: 't12', day: 'Selasa', subject: 'Sejarah', start: '09:20', end: '10:50', room: '105', teacher: 'Pak Agus Wijaya', topic: 'Sejarah Kontemporer Asia' },
      { id: 't13', day: 'Rabu', subject: 'Fisika', start: '07:30', end: '09:00', room: '128', teacher: 'Pak Hendra Kusuma', topic: 'Fisika Kuantum Dasar' },
      { id: 't14', day: 'Rabu', subject: 'Matematika', start: '09:20', end: '10:50', room: '204', teacher: 'Bu Ratna Dewi', topic: 'Distribusi Peluang' },
      { id: 't15', day: 'Kamis', subject: 'Biologi', start: '08:00', end: '09:30', room: 'Lab 2', teacher: 'Bu Lestari Pratama', topic: 'Evolusi & Ekologi' },
      { id: 't16', day: 'Kamis', subject: 'Bahasa Inggris', start: '10:00', end: '11:30', room: '112', teacher: 'Ms. Nadia Putri', topic: 'Public Speaking Workshop' }
    ],
    homeworks: [
      { id: 'h1', title: 'Analisis Peta Topografi Wilayah', subject: 'Geografi', type: 'Tugas', dueDate: '2026-12-08', status: 'Selesai', priority: 'Sedang', description: 'Buat analisis kontur dan kemiringan lereng dari peta RBI.' },
      { id: 'h2', title: 'Ujian Bab 8: Gelombang & Optik', subject: 'Fisika', type: 'Ujian', dueDate: '2026-12-19', status: 'Berlangsung', priority: 'Tinggi', description: 'Ujian tertulis 25 soal pilihan ganda dan 5 uraian.' },
      { id: 'h3', title: 'Latihan Soal Integral Tentu', subject: 'Matematika', type: 'Tugas', dueDate: '2026-12-19', status: 'Berlangsung', priority: 'Tinggi', description: 'Kerjakan halaman 142 nomor 1–15 lengkap dengan langkah.' },
      { id: 'h4', title: 'Tes Praktikum Titrasi', subject: 'Kimia', type: 'Tes', dueDate: '2026-12-30', status: 'Belum Dimulai', priority: 'Tinggi', description: 'Bawa jas lab dan lembar pengamatan praktikum.' },
      { id: 'h5', title: 'Esai Argumentatif Teknologi Hijau', subject: 'Bahasa Inggris', type: 'Tugas', dueDate: '2026-12-27', status: 'Berlangsung', priority: 'Sedang', description: 'Minimal 600 kata dengan 3 referensi akademik.' },
      { id: 'h6', title: 'Kuis Cepat Genetika Mendel', subject: 'Biologi', type: 'Tes', dueDate: '2026-12-22', status: 'Selesai', priority: 'Rendah', description: 'Kuis online berdurasi 20 menit di kelas.' },
      { id: 'h7', title: 'Ujian Akhir Semester Sejarah', subject: 'Sejarah', type: 'Ujian', dueDate: '2026-12-29', status: 'Belum Dimulai', priority: 'Tinggi', description: 'Mencakup bab 4 hingga bab 7 semester ganjil.' }
    ],
    attendances: [
      { id: 'a1', date: '2026-12-25', subject: 'Geografi', session: '07:30 – 08:15', status: 'Hadir', note: 'Tepat waktu' },
      { id: 'a2', date: '2026-12-25', subject: 'Fisika', session: '08:25 – 10:05', status: 'Hadir', note: 'Aktif dalam diskusi lab' },
      { id: 'a3', date: '2026-12-24', subject: 'Biologi', session: '08:00 – 09:30', status: 'Hadir', note: 'Hadir penuh' },
      { id: 'a4', date: '2026-12-23', subject: 'Matematika', session: '09:20 – 10:50', status: 'Hadir', note: 'Tepat waktu' },
      { id: 'a5', date: '2026-12-22', subject: 'Kimia', session: '07:30 – 09:00', status: 'Izin', note: 'Mengikuti olimpiade sains tingkat kota' },
      { id: 'a6', date: '2026-12-21', subject: 'Bahasa Inggris', session: '11:00 – 12:30', status: 'Hadir', note: 'Presentasi kelompok' },
      { id: 'a7', date: '2026-12-18', subject: 'Pendidikan Jasmani', session: '11:15 – 12:00', status: 'Sakit', note: 'Surat keterangan dokter dilampirkan' }
    ],
    messages: [
      { id: 'msg1', sender: 'Pak Hendra Kusuma', role: 'Guru Fisika', subject: 'Hasil Ujian UNIT 8 & Apresiasi', date: '2026-12-25 09:15', status: 'Belum Dibaca', body: 'Halo Clara, selamat atas nilai 5 pada Ujian UNIT 8 Fisika! Persiapan kamu untuk soal interferensi sangat matang. Terus pertahankan ya.' },
      { id: 'msg2', sender: 'Bu Ratna Dewi', role: 'Wali Kelas XII IPA 1', subject: 'Pengumuman Peringkat Sementara', date: '2026-12-24 14:30', status: 'Belum Dibaca', body: 'Clara, berdasarkan rekap nilai sementara semester ini, kamu berada di peringkat ke-2 kelas dengan rata-rata 4.82. Tetap semangat menjelang ujian akhir!' },
      { id: 'msg3', sender: 'Pak Budi Santoso', role: 'Guru Kimia', subject: 'Jadwal Lab Titrasi Minggu Depan', date: '2026-12-23 11:05', status: 'Dibaca', body: 'Jangan lupa membawa jas lab dan buku catatan praktikum untuk tes titrasi pada tanggal 30 Desember di Ruang 10.' },
      { id: 'msg4', sender: 'Ms. Nadia Putri', role: 'Guru Bahasa Inggris', subject: 'Feedback Draft Esai Akademik', date: '2026-12-21 16:40', status: 'Dibaca', body: 'Draft paragraf pendahuluan kamu sudah sangat baik. Silakan perkuat bagian kesimpulan sebelum pengumpulan akhir.' },
      { id: 'msg5', sender: 'Panitia OSN Heroes', role: 'Koordinator Lomba', subject: 'Undangan Pelatihan Tim Fisika', date: '2026-12-19 08:20', status: 'Dibaca', body: 'Pelatihan intensif tim Fisika diadakan setiap hari Rabu pukul 15:00 di Ruang 128.' }
    ],
    alerts: [
      { id: 'al1', title: 'Nilai Fisika UNIT 8 telah dipublikasikan', category: 'Akademik', priority: 'Tinggi', date: '2026-12-25 09:10', read: false, detail: 'Pak Hendra Kusuma baru saja mengunggah nilai Ujian UNIT 8 (Skor: 5).' },
      { id: 'al2', title: 'Tenggat Esai Bahasa Inggris dalam 2 hari', category: 'Tugas', priority: 'Tinggi', date: '2026-12-25 08:00', read: false, detail: 'Pastikan unggah dokumen PDF sebelum 27 Desember pukul 23:59.' },
      { id: 'al3', title: 'Perubahan ruang Kimia ke Lab 10', category: 'Jadwal', priority: 'Sedang', date: '2026-12-24 17:20', read: false, detail: 'Kelas Kimia hari Jumat dipindahkan ke Ruang 10 untuk persiapan praktikum.' },
      { id: 'al4', title: 'Pendaftaran Ekstrakurikuler Robotika dibuka', category: 'Info', priority: 'Rendah', date: '2026-12-23 13:00', read: false, detail: 'Siswa kelas X–XII dapat mendaftar melalui portal kegiatan sebelum 5 Januari.' },
      { id: 'al5', title: 'Rekap kehadiran bulan Desember tersedia', category: 'Kehadiran', priority: 'Rendah', date: '2026-12-20 10:15', read: true, detail: 'Tingkat kehadiran kamu saat ini mencapai 94%.' }
    ]
  };
}
