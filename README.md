# SAPA KELUARGA — Aplikasi Pendataan Kesehatan Keluarga (Next.js PWA + Laravel + PostgreSQL)

Aplikasi berbasis web **Progressive Web App (PWA)** yang mobile-friendly untuk mempermudah **Kader** mengumpulkan data kesehatan keluarga di lapangan serta memudahkan **Petugas Puskesmas** memantau, memverifikasi, dan mengekspor data yang telah dikumpulkan.

## Struktur Proyek

```text
Kader/
├── backend/                   # REST API Laravel 10 (PHP 8.1+) + PostgreSQL
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/Api/
│   │   │   ├── Middleware/
│   │   │   ├── Requests/
│   │   │   └── Resources/
│   │   ├── Models/            # Pengguna, Keluarga, AnggotaKeluarga, KesehatanLingkungan, RiwayatVerifikasi, TokenAksesPribadi
│   │   └── Services/          # AutentikasiService, KeluargaService
│   ├── database/
│   │   ├── migrations/        # Seluruh tabel & kolom berbahasa Indonesia
│   │   └── seeders/           # DataAwalSeeder (akun demo & contoh data keluarga)
│   ├── routes/api.php
│   └── tests/Feature/         # Pengujian otomatis autentikasi, peran, & pendataan
└── frontend/                  # Next.js (template Vristo) + PWA + Mobile Bottom Nav
    ├── components/Layouts/    # Header, Sidebar, DefaultLayout, BlankLayout, MobileBottomNav
    ├── pages/                 # index (Login/Redirect), masuk, daftar, kader/*, puskesmas/*, profil
    ├── public/                # manifest.webmanifest, sw.js, offline.html, icons/
    └── src/
        ├── components/        # Auth, Kader, Puskesmas, Common
        ├── context/           # AuthContext (sesi & sinkronisasi offline)
        ├── hooks/             # usePwaInstall
        ├── services/          # apiClient, autentikasiService, keluargaService, offlineQueueService
        ├── types/             # pendataan.ts
        └── utils/             # labelPendataan.ts
```

## Struktur Database PostgreSQL (Bahasa Indonesia)

1. **`pengguna`**: `id`, `nama_lengkap`, `email`, `kata_sandi`, `google_id`, `foto_profil`, `no_hp`, `peran` (`kader` | `petugas_puskesmas`), `wilayah_tugas`, `status_aktif`, `email_terverifikasi_pada`, `token_ingat`, `dibuat_pada`, `diperbarui_pada`.
2. **`reset_kata_sandi`**: `email`, `token`, `dibuat_pada`.
3. **`token_akses_pribadi`**: penyimpanan token Sanctum (`dibuat_pada`, `diperbarui_pada`).
4. **`keluarga`**: `id`, `id_kader`, `nomor_kk`, `nama_kepala_keluarga`, `alamat_lengkap`, `rt`, `rw`, `dusun_lingkungan`, `desa_kelurahan`, `kecamatan`, `kabupaten_kota`, `kode_pos`, `no_hp_keluarga`, `koordinat_lat`, `koordinat_lng`, `status_ekonomi`, `kepemilikan_jkn`, `tanggal_pendataan`, `status_verifikasi`, `catatan_kader`, `catatan_petugas`, `id_petugas_verifikator`, `diverifikasi_pada`, `dibuat_pada`, `diperbarui_pada`, `dihapus_pada`.
5. **`anggota_keluarga`**: `id`, `id_keluarga`, `nik`, `nama_lengkap`, `hubungan_keluarga`, `jenis_kelamin`, `tempat_lahir`, `tanggal_lahir`, `golongan_darah`, `status_perkawinan`, `pendidikan_terakhir`, `pekerjaan`, `kepemilikan_bpjs`, `nomor_bpjs`, `status_hamil`, `status_balita`, `status_lansia`, `riwayat_penyakit`, `status_vaksin_imunisasi`, `dibuat_pada`, `diperbarui_pada`.
6. **`kesehatan_lingkungan`**: `id`, `id_keluarga`, `sumber_air_bersih`, `akses_air_layak`, `ketersediaan_jamban`, `jenis_jamban`, `pembuangan_limbah`, `pengelolaan_sampah`, `kondisi_ventilasi`, `kondisi_lantai`, `ada_perokok_dalam_rumah`, `catatan_lingkungan`, `dibuat_pada`, `diperbarui_pada`.
7. **`riwayat_verifikasi`**: `id`, `id_keluarga`, `id_pengguna`, `aksi`, `status_sebelumnya`, `status_sesudahnya`, `catatan`, `dibuat_pada`, `diperbarui_pada`.

## Cara Menjalankan

### 1. Persiapan Database PostgreSQL
Buat database PostgreSQL baru:
```sql
CREATE DATABASE kader_keluarga;
```
Sesuaikan `backend/.env` (port `5432` untuk PostgreSQL 10 atau `5444` untuk PostgreSQL 17, username `postgres`, dan password Anda).

### 2. Menjalankan Backend (Laravel)
Pastikan menggunakan PHP 8.1+ (disarankan **PHP 8.4.28** yang sudah terpasang melalui `winget`) dengan ekstensi `pdo_pgsql` dan `pgsql` aktif, pada port **8000** (jangan gunakan port `5432` karena itu port PostgreSQL):

- **Cara cepat di Git Bash / MINGW64:**
  ```bash
  ./start-backend.sh
  ```
- **Cara cepat di PowerShell / CMD:**
  ```powershell
  .\start-backend.bat
  ```
- **Atau manual dari dalam folder `backend/` (Git Bash baru):**
  ```bash
  cd backend
  php artisan serve --port=8000
  ```

### 3. Menjalankan Frontend (Next.js PWA)
Sesuaikan `frontend/.env.local` jika perlu, lalu jalankan `./start-frontend.sh` (Git Bash) atau `.\start-frontend.bat` (PowerShell/CMD), atau:
```bash
cd frontend
npm run dev
```
Untuk menguji fitur PWA secara optimal (`manifest.webmanifest` & Service Worker), jalankan mode produksi:
```bash
cd frontend
npm run build
npm run start
```

### 4. Mengaktifkan Login Email Google di HP
Agar tombol **"Lanjutkan dengan Email Google di HP"** menampilkan pemilih akun email yang sudah login di perangkat Android/iOS pengguna:
1. Buat OAuth 2.0 Client ID (Web Application) di Google Cloud Console dengan Authorized JavaScript Origin `http://localhost:3000` (dan domain produksi Anda).
2. Isi `GOOGLE_CLIENT_ID=<client-id>` di `backend/.env`.
3. Isi `NEXT_PUBLIC_GOOGLE_CLIENT_ID=<client-id>` di `frontend/.env.local`.

### 5. Akun Demo Awal (Hasil Seeder)
- **Kader**: `kader@posyandu.id` / `Kader123!`
- **Petugas Puskesmas**: `petugas@puskesmas.id` / `Puskesmas123!`
