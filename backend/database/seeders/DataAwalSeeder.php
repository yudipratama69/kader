<?php

namespace Database\Seeders;

use App\Models\AnggotaKeluarga;
use App\Models\Keluarga;
use App\Models\KesehatanLingkungan;
use App\Models\KuesionerSmd;
use App\Models\Pengguna;
use App\Models\RiwayatVerifikasi;
use Illuminate\Database\Seeder;

class DataAwalSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(MasterWilayahSeeder::class);

        $petugas = Pengguna::firstOrCreate(
            ['email' => 'petugas@puskesmas.id'],
            [
                'nama_lengkap' => 'dr. Ratna Sari, MKM',
                'kata_sandi' => 'Puskesmas123!',
                'no_hp' => '081234567800',
                'peran' => Pengguna::PERAN_PETUGAS,
                'wilayah_tugas' => 'Puskesmas Kecamatan Sukamaju',
                'status_aktif' => true,
                'email_terverifikasi_pada' => now(),
            ]
        );

        $kader1 = Pengguna::firstOrCreate(
            ['email' => 'kader@posyandu.id'],
            [
                'nama_lengkap' => 'Siti Aminah',
                'kata_sandi' => 'Kader123!',
                'no_hp' => '081234567801',
                'peran' => Pengguna::PERAN_KADER,
                'wilayah_tugas' => 'Posyandu Melati RW 03 - Desa Sukamaju',
                'status_aktif' => true,
                'email_terverifikasi_pada' => now(),
            ]
        );

        $kader2 = Pengguna::firstOrCreate(
            ['email' => 'kader2@posyandu.id'],
            [
                'nama_lengkap' => 'Dewi Lestari',
                'kata_sandi' => 'Kader123!',
                'no_hp' => '081234567802',
                'peran' => Pengguna::PERAN_KADER,
                'wilayah_tugas' => 'Posyandu Kenanga RW 05 - Desa Mekarjaya',
                'status_aktif' => true,
                'email_terverifikasi_pada' => now(),
            ]
        );

        if (Keluarga::count() > 0) {
            $this->isiKuesionerSmdBawaan();
            return;
        }

        $dataKeluarga = [
            [
                'kader' => $kader1,
                'keluarga' => [
                    'nomor_kk' => '3201012405900001',
                    'nama_posyandu' => 'Posyandu Melati RW 03',
                    'nama_kepala_keluarga' => 'Budi Santoso',
                    'alamat_lengkap' => 'Jl. Merdeka No. 14, Kp. Tengah',
                    'rt' => '002',
                    'rw' => '003',
                    'dusun_lingkungan' => 'Dusun Tengah',
                    'desa_kelurahan' => 'Sukamaju',
                    'kecamatan' => 'Sukamaju',
                    'kabupaten_kota' => 'Kabupaten Bandung',
                    'no_hp_keluarga' => '081320112233',
                    'kepemilikan_jkn' => 'semua_terdaftar',
                    'nomor_bpjs_kepala' => '0001122334455',
                    'tanggal_pendataan' => now()->subDays(5)->toDateString(),
                    'status_verifikasi' => Keluarga::STATUS_TERVERIFIKASI,
                    'catatan_kader' => 'Keluarga kooperatif, balita rutin imunisasi di Posyandu Melati.',
                    'catatan_petugas' => 'Data lengkap dan sesuai dengan register posyandu.',
                    'id_petugas_verifikator' => $petugas->id,
                    'diverifikasi_pada' => now()->subDays(3),
                ],
                'anggota' => [
                    [
                        'nik' => '3201012405880001',
                        'nama_lengkap' => 'Budi Santoso',
                        'hubungan_keluarga' => 'kepala_keluarga',
                        'jenis_kelamin' => 'L',
                        'tempat_lahir' => 'Bandung',
                        'tanggal_lahir' => '1988-05-24',
                        'golongan_darah' => 'O',
                        'status_perkawinan' => 'kawin',
                        'pendidikan_terakhir' => 'SMA/SMK',
                        'pekerjaan' => 'Wiraswasta',
                        'kepemilikan_bpjs' => true,
                        'nomor_bpjs' => '0001122334455',
                        'status_hamil' => false,
                        'status_balita' => false,
                        'status_lansia' => false,
                        'riwayat_penyakit' => 'Tidak ada',
                        'status_vaksin_imunisasi' => 'Lengkap',
                    ],
                    [
                        'nik' => '3201015408910002',
                        'nama_lengkap' => 'Rina Wijayanti',
                        'hubungan_keluarga' => 'istri',
                        'jenis_kelamin' => 'P',
                        'tempat_lahir' => 'Garut',
                        'tanggal_lahir' => '1991-08-14',
                        'golongan_darah' => 'A',
                        'status_perkawinan' => 'kawin',
                        'pendidikan_terakhir' => 'SMA/SMK',
                        'pekerjaan' => 'Ibu Rumah Tangga',
                        'kepemilikan_bpjs' => true,
                        'nomor_bpjs' => '0001122334456',
                        'status_hamil' => false,
                        'status_balita' => false,
                        'status_lansia' => false,
                        'riwayat_penyakit' => 'Tidak ada',
                        'status_vaksin_imunisasi' => 'Lengkap',
                    ],
                    [
                        'nik' => '3201011203230003',
                        'nama_lengkap' => 'Arkan Pratama',
                        'hubungan_keluarga' => 'anak',
                        'jenis_kelamin' => 'L',
                        'tempat_lahir' => 'Bandung',
                        'tanggal_lahir' => now()->subYears(3)->toDateString(),
                        'golongan_darah' => 'O',
                        'status_perkawinan' => 'belum_kawin',
                        'pendidikan_terakhir' => 'Belum Sekolah',
                        'pekerjaan' => 'Belum Bekerja',
                        'kepemilikan_bpjs' => true,
                        'nomor_bpjs' => '0001122334457',
                        'status_hamil' => false,
                        'status_balita' => true,
                        'status_lansia' => false,
                        'riwayat_penyakit' => 'Tidak ada',
                        'status_vaksin_imunisasi' => 'Imunisasi Dasar Lengkap',
                    ],
                ],
                'lingkungan' => [
                    'sumber_air_bersih' => 'pdam',
                    'akses_air_layak' => true,
                    'ketersediaan_jamban' => true,
                    'jenis_jamban' => 'leher_angsa',
                    'pembuangan_limbah' => 'septik_tank',
                    'pengelolaan_sampah' => 'diangkut_petugas',
                    'kondisi_ventilasi' => 'baik',
                    'kondisi_lantai' => 'keramik_semen',
                    'ada_perokok_dalam_rumah' => false,
                    'catatan_lingkungan' => 'Rumah bersih dan memiliki ventilasi cukup.',
                ],
            ],
            [
                'kader' => $kader1,
                'keluarga' => [
                    'nomor_kk' => '3201011107850002',
                    'nama_posyandu' => 'Posyandu Melati RW 03',
                    'nama_kepala_keluarga' => 'Hendra Gunawan',
                    'alamat_lengkap' => 'Gg. Melati III No. 7',
                    'rt' => '004',
                    'rw' => '003',
                    'dusun_lingkungan' => 'Dusun Tengah',
                    'desa_kelurahan' => 'Sukamaju',
                    'kecamatan' => 'Sukamaju',
                    'kabupaten_kota' => 'Kabupaten Bandung',
                    'no_hp_keluarga' => '085220334455',
                    'kepemilikan_jkn' => 'sebagian_terdaftar',
                    'nomor_bpjs_kepala' => '0002233445511',
                    'tanggal_pendataan' => now()->subDays(2)->toDateString(),
                    'status_verifikasi' => Keluarga::STATUS_MENUNGGU,
                    'catatan_kader' => 'Ibu hamil trimester 2, perlu pemantauan ANC Puskesmas.',
                ],
                'anggota' => [
                    [
                        'nik' => '3201011107850011',
                        'nama_lengkap' => 'Hendra Gunawan',
                        'hubungan_keluarga' => 'kepala_keluarga',
                        'jenis_kelamin' => 'L',
                        'tempat_lahir' => 'Bandung',
                        'tanggal_lahir' => '1985-07-11',
                        'golongan_darah' => 'B',
                        'status_perkawinan' => 'kawin',
                        'pendidikan_terakhir' => 'SMP',
                        'pekerjaan' => 'Buruh Harian',
                        'kepemilikan_bpjs' => true,
                        'nomor_bpjs' => '0002233445511',
                        'status_hamil' => false,
                        'status_balita' => false,
                        'status_lansia' => false,
                        'riwayat_penyakit' => 'Maag',
                        'status_vaksin_imunisasi' => 'Lengkap',
                    ],
                    [
                        'nik' => '3201016209900012',
                        'nama_lengkap' => 'Nita Kurniawati',
                        'hubungan_keluarga' => 'istri',
                        'jenis_kelamin' => 'P',
                        'tempat_lahir' => 'Sumedang',
                        'tanggal_lahir' => '1990-09-22',
                        'golongan_darah' => 'AB',
                        'status_perkawinan' => 'kawin',
                        'pendidikan_terakhir' => 'SMA/SMK',
                        'pekerjaan' => 'Penjahit',
                        'kepemilikan_bpjs' => true,
                        'nomor_bpjs' => '0002233445512',
                        'status_hamil' => true,
                        'status_balita' => false,
                        'status_lansia' => false,
                        'riwayat_penyakit' => 'Anemia ringan',
                        'status_vaksin_imunisasi' => 'TT Lengkap',
                    ],
                ],
                'lingkungan' => [
                    'sumber_air_bersih' => 'sumur_bor',
                    'akses_air_layak' => true,
                    'ketersediaan_jamban' => true,
                    'jenis_jamban' => 'leher_angsa',
                    'pembuangan_limbah' => 'septik_tank',
                    'pengelolaan_sampah' => 'dibakar',
                    'kondisi_ventilasi' => 'cukup',
                    'kondisi_lantai' => 'keramik_semen',
                    'ada_perokok_dalam_rumah' => true,
                    'catatan_lingkungan' => 'Edukasi tidak merokok di dalam rumah saat ada ibu hamil.',
                ],
            ],
            [
                'kader' => $kader1,
                'keluarga' => [
                    'nomor_kk' => '3201010502620003',
                    'nama_posyandu' => 'Posyandu Melati RW 03',
                    'nama_kepala_keluarga' => 'Maman Suparman',
                    'alamat_lengkap' => 'Jl. Cempaka No. 21',
                    'rt' => '001',
                    'rw' => '003',
                    'dusun_lingkungan' => 'Dusun Barat',
                    'desa_kelurahan' => 'Sukamaju',
                    'kecamatan' => 'Sukamaju',
                    'kabupaten_kota' => 'Kabupaten Bandung',
                    'no_hp_keluarga' => '087822110099',
                    'kepemilikan_jkn' => 'belum_terdaftar',
                    'nomor_bpjs_kepala' => null,
                    'tanggal_pendataan' => now()->subDays(4)->toDateString(),
                    'status_verifikasi' => Keluarga::STATUS_PERLU_PERBAIKAN,
                    'catatan_kader' => 'Lansia dengan riwayat hipertensi.',
                    'catatan_petugas' => 'Mohon lengkapi NIK anggota keluarga ke-2 dan pastikan nomor BPJS PBI jika ada.',
                    'id_petugas_verifikator' => $petugas->id,
                    'diverifikasi_pada' => now()->subDay(),
                ],
                'anggota' => [
                    [
                        'nik' => '3201010502600021',
                        'nama_lengkap' => 'Maman Suparman',
                        'hubungan_keluarga' => 'kepala_keluarga',
                        'jenis_kelamin' => 'L',
                        'tempat_lahir' => 'Bandung',
                        'tanggal_lahir' => '1960-02-05',
                        'golongan_darah' => 'O',
                        'status_perkawinan' => 'kawin',
                        'pendidikan_terakhir' => 'SD',
                        'pekerjaan' => 'Petani',
                        'kepemilikan_bpjs' => false,
                        'nomor_bpjs' => null,
                        'status_hamil' => false,
                        'status_balita' => false,
                        'status_lansia' => true,
                        'riwayat_penyakit' => 'Hipertensi',
                        'status_vaksin_imunisasi' => 'Vaksin Lansia',
                    ],
                    [
                        'nik' => null,
                        'nama_lengkap' => 'Eni Rohaeni',
                        'hubungan_keluarga' => 'istri',
                        'jenis_kelamin' => 'P',
                        'tempat_lahir' => 'Bandung',
                        'tanggal_lahir' => '1964-06-19',
                        'golongan_darah' => 'tidak_tahu',
                        'status_perkawinan' => 'kawin',
                        'pendidikan_terakhir' => 'SD',
                        'pekerjaan' => 'Ibu Rumah Tangga',
                        'kepemilikan_bpjs' => false,
                        'nomor_bpjs' => null,
                        'status_hamil' => false,
                        'status_balita' => false,
                        'status_lansia' => true,
                        'riwayat_penyakit' => 'Asam Urat',
                        'status_vaksin_imunisasi' => null,
                    ],
                ],
                'lingkungan' => [
                    'sumber_air_bersih' => 'sumur_gali',
                    'akses_air_layak' => true,
                    'ketersediaan_jamban' => false,
                    'jenis_jamban' => 'tidak_ada',
                    'pembuangan_limbah' => 'saluran_terbuka',
                    'pengelolaan_sampah' => 'ditimbun',
                    'kondisi_ventilasi' => 'kurang',
                    'kondisi_lantai' => 'papan',
                    'ada_perokok_dalam_rumah' => true,
                    'catatan_lingkungan' => 'Belum memiliki jamban keluarga, masih menumpang ke tetangga.',
                ],
            ],
            [
                'kader' => $kader2,
                'keluarga' => [
                    'nomor_kk' => '3201021803920004',
                    'nama_posyandu' => 'Posyandu Kenanga RW 05',
                    'nama_kepala_keluarga' => 'Agus Setiawan',
                    'alamat_lengkap' => 'Jl. Kenanga Raya No. 8',
                    'rt' => '003',
                    'rw' => '005',
                    'dusun_lingkungan' => 'Dusun Timur',
                    'desa_kelurahan' => 'Mekarjaya',
                    'kecamatan' => 'Sukamaju',
                    'kabupaten_kota' => 'Kabupaten Bandung',
                    'no_hp_keluarga' => '081909887766',
                    'kepemilikan_jkn' => 'semua_terdaftar',
                    'nomor_bpjs_kepala' => '0003344556677',
                    'tanggal_pendataan' => now()->subDay()->toDateString(),
                    'status_verifikasi' => Keluarga::STATUS_MENUNGGU,
                    'catatan_kader' => 'Pendataan rutin posyandu RW 05.',
                ],
                'anggota' => [
                    [
                        'nik' => '3201021803920031',
                        'nama_lengkap' => 'Agus Setiawan',
                        'hubungan_keluarga' => 'kepala_keluarga',
                        'jenis_kelamin' => 'L',
                        'tempat_lahir' => 'Cimahi',
                        'tanggal_lahir' => '1992-03-18',
                        'golongan_darah' => 'B',
                        'status_perkawinan' => 'kawin',
                        'pendidikan_terakhir' => 'S1',
                        'pekerjaan' => 'Karyawan Swasta',
                        'kepemilikan_bpjs' => true,
                        'nomor_bpjs' => '0003344556677',
                        'status_hamil' => false,
                        'status_balita' => false,
                        'status_lansia' => false,
                        'riwayat_penyakit' => 'Tidak ada',
                        'status_vaksin_imunisasi' => 'Lengkap',
                    ],
                    [
                        'nik' => '3201025104940032',
                        'nama_lengkap' => 'Fitri Handayani',
                        'hubungan_keluarga' => 'istri',
                        'jenis_kelamin' => 'P',
                        'tempat_lahir' => 'Bandung',
                        'tanggal_lahir' => '1994-04-11',
                        'golongan_darah' => 'O',
                        'status_perkawinan' => 'kawin',
                        'pendidikan_terakhir' => 'D3',
                        'pekerjaan' => 'Guru',
                        'kepemilikan_bpjs' => true,
                        'nomor_bpjs' => '0003344556678',
                        'status_hamil' => false,
                        'status_balita' => false,
                        'status_lansia' => false,
                        'riwayat_penyakit' => 'Tidak ada',
                        'status_vaksin_imunisasi' => 'Lengkap',
                    ],
                ],
                'lingkungan' => [
                    'sumber_air_bersih' => 'pdam',
                    'akses_air_layak' => true,
                    'ketersediaan_jamban' => true,
                    'jenis_jamban' => 'leher_angsa',
                    'pembuangan_limbah' => 'septik_tank',
                    'pengelolaan_sampah' => 'diangkut_petugas',
                    'kondisi_ventilasi' => 'baik',
                    'kondisi_lantai' => 'keramik_semen',
                    'ada_perokok_dalam_rumah' => false,
                    'catatan_lingkungan' => 'Memenuhi seluruh syarat rumah sehat.',
                ],
            ],
        ];

        foreach ($dataKeluarga as $item) {
            $keluarga = Keluarga::create([
                'id_kader' => $item['kader']->id,
                ...$item['keluarga'],
            ]);

            foreach ($item['anggota'] as $anggota) {
                AnggotaKeluarga::create([
                    'id_keluarga' => $keluarga->id,
                    ...$anggota,
                ]);
            }

            KesehatanLingkungan::create([
                'id_keluarga' => $keluarga->id,
                ...$item['lingkungan'],
            ]);

            RiwayatVerifikasi::create([
                'id_keluarga' => $keluarga->id,
                'id_pengguna' => $item['kader']->id,
                'aksi' => 'dibuat',
                'status_sebelumnya' => null,
                'status_sesudahnya' => Keluarga::STATUS_MENUNGGU,
                'catatan' => 'Pendataan keluarga dikirim oleh kader.',
            ]);

            if ($keluarga->status_verifikasi !== Keluarga::STATUS_MENUNGGU) {
                RiwayatVerifikasi::create([
                    'id_keluarga' => $keluarga->id,
                    'id_pengguna' => $petugas->id,
                    'aksi' => $keluarga->status_verifikasi === Keluarga::STATUS_TERVERIFIKASI ? 'diverifikasi' : 'perlu_perbaikan',
                    'status_sebelumnya' => Keluarga::STATUS_MENUNGGU,
                    'status_sesudahnya' => $keluarga->status_verifikasi,
                    'catatan' => $keluarga->catatan_petugas,
                ]);
            }
        }

        $this->isiKuesionerSmdBawaan();
    }

    protected function isiKuesionerSmdBawaan(): void
    {
        $semuaKeluarga = Keluarga::with(['kesehatanLingkungan', 'anggotaKeluarga', 'kuesionerSmd'])->get();

        foreach ($semuaKeluarga as $index => $keluarga) {
            $kepala = $keluarga->anggotaKeluarga->firstWhere('hubungan_keluarga', 'kepala_keluarga')
                ?? $keluarga->anggotaKeluarga->first();

            $atributPerbarui = [];
            if (! $keluarga->no_urut) {
                $atributPerbarui['no_urut'] = str_pad((string) ($index + 1), 3, '0', STR_PAD_LEFT);
            }
            if ($kepala) {
                if (! $keluarga->tanggal_lahir_kepala && $kepala->tanggal_lahir) {
                    $atributPerbarui['tanggal_lahir_kepala'] = $kepala->tanggal_lahir->format('Y-m-d');
                }
                if ($keluarga->umur_kepala === null && $kepala->tanggal_lahir) {
                    $atributPerbarui['umur_kepala'] = $kepala->tanggal_lahir->age;
                }
                if (! $keluarga->jenis_kelamin_kepala && $kepala->jenis_kelamin) {
                    $atributPerbarui['jenis_kelamin_kepala'] = $kepala->jenis_kelamin;
                }
                if (! $keluarga->agama_kepala) {
                    $atributPerbarui['agama_kepala'] = $kepala->agama ?: 'Islam';
                }
                if (! $keluarga->pendidikan_kepala && $kepala->pendidikan_terakhir) {
                    $atributPerbarui['pendidikan_kepala'] = $kepala->pendidikan_terakhir;
                }
                if (! $keluarga->pekerjaan_kepala && $kepala->pekerjaan) {
                    $atributPerbarui['pekerjaan_kepala'] = $kepala->pekerjaan;
                }
                if (! $keluarga->nomor_bpjs_kepala && $keluarga->kepemilikan_jkn !== 'belum_terdaftar' && $kepala->nomor_bpjs) {
                    $atributPerbarui['nomor_bpjs_kepala'] = $kepala->nomor_bpjs;
                }
            }
            if (! $keluarga->email_kepala) {
                $slugNama = strtolower(preg_replace('/[^a-zA-Z0-9]+/', '.', trim($keluarga->nama_kepala_keluarga)));
                $atributPerbarui['email_kepala'] = trim($slugNama, '.').'@keluarga.id';
            }
            if (! empty($atributPerbarui)) {
                $keluarga->update($atributPerbarui);
            }

            foreach ($keluarga->anggotaKeluarga as $anggota) {
                if (! $anggota->agama) {
                    $anggota->update(['agama' => 'Islam']);
                }
            }

            if ($keluarga->kuesionerSmd) {
                continue;
            }

            $ling = $keluarga->kesehatanLingkungan;
            $adaBumil = $keluarga->anggotaKeluarga->contains('status_hamil', true);
            $adaBalita = $keluarga->anggotaKeluarga->contains('status_balita', true);
            $adaLansia = $keluarga->anggotaKeluarga->contains('status_lansia', true);

            $statusB1 = match (true) {
                $adaBumil && $adaBalita => 'ibu_hamil_dan_balita',
                $adaBumil => 'ibu_hamil',
                $adaBalita => 'bayi_balita',
                default => 'tidak_ada',
            };

            KuesionerSmd::create([
                'id_keluarga' => $keluarga->id,
                'a1_tempat_berobat' => 'fasilitas_kesehatan',
                'a2_jaminan_kesehatan' => $keluarga->kepemilikan_jkn === 'belum_terdaftar' ? 'tidak_punya' : 'bpjs_kis',
                'b1_ada_bumil_balita' => $statusB1,
                'b2_rencana_tempat_melahirkan' => $adaBumil ? 'bidan' : null,
                'b3_periksa_kehamilan_6_kali' => ($adaBumil || $adaBalita) ? 'ya' : null,
                'b4_tempat_persalinan_terakhir' => $adaBalita ? 'fasilitas_kesehatan' : null,
                'b5_konsumsi_ttd' => ($adaBumil || $adaBalita) ? 'ya' : null,
                'b6_gangguan_kehamilan' => ($adaBumil || $adaBalita) ? 'tidak' : null,
                'b7a_kematian_bayi' => 'tidak',
                'b7b_kematian_balita' => 'tidak',
                'b7c_kematian_ibu_hamil' => 'tidak',
                'b7d_kematian_ibu_melahirkan' => 'tidak',
                'b7e_kematian_usia_produktif' => 'tidak',
                'b8_imunisasi_lengkap_atas_10_bln' => $adaBalita ? 'ya' : null,
                'b10_timbang_posyandu_8_kali' => $adaBalita ? 'ya' : null,
                'b11_balita_gizi_kurang' => $adaBalita ? 'tidak' : null,
                'b12_asi_eksklusif' => $adaBalita ? 'ya' : null,
                'b13_usia_mpasi' => $adaBalita ? 'lebih_sama_6_bulan' : null,
                'b14_vitamin_a' => $adaBalita ? 'sudah' : null,
                'b15_alat_kontrasepsi' => $adaLansia ? 'tidak' : 'ya',
                'b15_jenis_kb' => $adaLansia ? null : 'Suntik 3 Bulan',
                'b15_alasan_tidak_kb' => $adaLansia ? 'Sudah menopause / usia lanjut' : null,
                'b16_menu_seimbang' => 'ya',
                'b17_garam_beriodium' => 'ya',
                'c1_keluhan_sakit' => $adaLansia ? ['batuk_pilek'] : ['tidak_pernah'],
                'c2_pengobatan_tbc' => 'tidak_ada_tbc',
                'c3_hipertensi_diabetes' => $adaLansia ? 'hipertensi' : 'tidak_ada',
                'c4_minum_obat_teratur' => $adaLansia ? 'ya' : null,
                'd1_sumber_air_bersih' => [$ling?->sumber_air_bersih === 'pdam' ? 'pdam' : 'sumur'],
                'd2_kualitas_air_bersih' => ['jernih'],
                'd3_jamban_keluarga' => ($ling && ! $ling->ketersediaan_jamban) ? 'tidak' : 'ya',
                'd4_aliran_jamban' => ($ling && ! $ling->ketersediaan_jamban) ? 'selokan' : 'septictank',
                'd5_pembuangan_limbah' => ($ling?->pembuangan_limbah === 'septik_tank') ? 'spal' : 'selokan_sungai',
                'd6_pembuangan_sampah' => ($ling?->pengelolaan_sampah === 'diangkut_petugas') ? 'tertutup' : 'tidak_tertutup',
                'd7_kandang_ternak' => 'tidak',
                'd8_toga_p3k' => 'ya_minimal_3',
                'e2_cuci_tangan_sebelum_makan' => 'ya',
                'e3_bab_di_jamban' => ($ling && ! $ling->ketersediaan_jamban) ? 'tidak' : 'ya',
                'e4_cuci_tangan_setelah_bab' => 'ya',
                'e5_pemberantasan_sarang_nyamuk' => 'ya',
                'e6_aktivitas_fisik_30_menit' => 'sebagian',
                'e7_konsumsi_buah_seminggu' => '3_4_kali',
                'f1_tahu_posyandu_remaja' => 'ya',
                'f2_pernah_ke_posyandu_remaja' => 'belum',
                'f3_remaja_merokok' => 'tidak',
                'f4_masalah_reproduksi' => 'tidak',
                'f5_sikap_masalah' => 'bicara_orangtua',
                'g1_ada_posyandu_lansia' => 'ya',
                'g2_manfaatkan_posyandu_lansia' => $adaLansia ? 'ya' : 'tidak',
                'g3_penyakit_lansia' => $adaLansia ? ['hipertensi'] : [],
                'g4_masalah_kesehatan_lainnya' => $adaLansia ? 'Nyeri sendi lutut sesekali' : null,
            ]);
        }
    }
}
