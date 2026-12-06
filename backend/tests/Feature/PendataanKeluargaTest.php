<?php

namespace Tests\Feature;

use App\Models\Pengguna;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PendataanKeluargaTest extends TestCase
{
    use RefreshDatabase;

    private function contohPayload(string $nomorKk = '3201012405900099'): array
    {
        return [
            'nomor_kk' => $nomorKk,
            'no_urut' => '012',
            'nama_posyandu' => 'Posyandu Melati RW 02',
            'nama_kepala_keluarga' => 'Ahmad Fauzi',
            'tanggal_lahir_kepala' => '1985-05-24',
            'umur_kepala' => 10, // Sengaja diisi berbeda untuk verifikasi server menghitung ulang dari tgl lahir
            'jenis_kelamin_kepala' => 'L',
            'agama_kepala' => 'Islam',
            'pendidikan_kepala' => 'SMA/SMK',
            'pekerjaan_kepala' => 'Pedagang',
            'alamat_lengkap' => 'Jl. Dahlia No. 12',
            'rt' => '001',
            'rw' => '002',
            'dusun_lingkungan' => 'Dusun Krajan',
            'desa_kelurahan' => 'Sukahaji',
            'kecamatan' => 'Sukahaji',
            'kabupaten_kota' => 'Kabupaten Majalengka',
            'no_hp_keluarga' => '081299887766',
            'email_kepala' => 'ahmad.fauzi@example.com',
            'kepemilikan_jkn' => 'semua_terdaftar',
            'nomor_bpjs_kepala' => '0009988776655',
            'tanggal_pendataan' => '2026-12-01',
            'catatan_kader' => 'Kunjungan rumah rutin',
            'anggota' => [
                [
                    'nik' => '3201012405850001',
                    'nama_lengkap' => 'Ahmad Fauzi',
                    'hubungan_keluarga' => 'kepala_keluarga',
                    'jenis_kelamin' => 'L',
                    'tempat_lahir' => 'Majalengka',
                    'tanggal_lahir' => '1985-05-24',
                    'agama' => 'Islam',
                    'golongan_darah' => 'O',
                    'status_perkawinan' => 'kawin',
                    'pendidikan_terakhir' => 'SMA/SMK',
                    'pekerjaan' => 'Pedagang',
                    'kepemilikan_bpjs' => true,
                    'nomor_bpjs' => '0009988776655',
                    'status_hamil' => false,
                ],
                [
                    'nik' => '3201016405240002',
                    'nama_lengkap' => 'Zahra Fauzi',
                    'hubungan_keluarga' => 'anak',
                    'jenis_kelamin' => 'P',
                    'tempat_lahir' => 'Majalengka',
                    'tanggal_lahir' => now()->subYears(2)->toDateString(),
                    'agama' => 'Islam',
                    'golongan_darah' => 'O',
                    'status_perkawinan' => 'belum_kawin',
                    'kepemilikan_bpjs' => true,
                ],
            ],
            'kuesioner_smd' => [
                'a1_tempat_berobat' => 'fasilitas_kesehatan',
                'a2_jaminan_kesehatan' => 'bpjs_kis',
                'b1_ada_bumil_balita' => 'bayi_balita',
                'b3_periksa_kehamilan_6_kali' => 'ya',
                'b4_tempat_persalinan_terakhir' => 'fasilitas_kesehatan',
                'b5_konsumsi_ttd' => 'ya',
                'b6_gangguan_kehamilan' => 'tidak',
                'b7a_kematian_bayi' => 'tidak',
                'b7b_kematian_balita' => 'tidak',
                'b7c_kematian_ibu_hamil' => 'tidak',
                'b7d_kematian_ibu_melahirkan' => 'tidak',
                'b7e_kematian_usia_produktif' => 'tidak',
                'b8_imunisasi_lengkap_atas_10_bln' => 'ya',
                'b10_timbang_posyandu_8_kali' => 'ya',
                'b11_balita_gizi_kurang' => 'tidak',
                'b12_asi_eksklusif' => 'ya',
                'b13_usia_mpasi' => 'lebih_sama_6_bulan',
                'b14_vitamin_a' => 'sudah',
                'b15_alat_kontrasepsi' => 'ya',
                'b15_jenis_kb' => 'Suntik 3 Bulan',
                'b16_menu_seimbang' => 'ya',
                'b17_garam_beriodium' => 'ya',
                'c1_keluhan_sakit' => ['tidak_pernah'],
                'c2_pengobatan_tbc' => 'tidak_ada_tbc',
                'c3_hipertensi_diabetes' => 'tidak_ada',
                'd1_sumber_air_bersih' => ['pdam', 'sumur'],
                'd2_kualitas_air_bersih' => ['jernih'],
                'd3_jamban_keluarga' => 'ya',
                'd4_aliran_jamban' => 'septictank',
                'd5_pembuangan_limbah' => 'spal',
                'd6_pembuangan_sampah' => 'tertutup',
                'd7_kandang_ternak' => 'tidak',
                'd8_toga_p3k' => 'ya_minimal_3',
                'e2_cuci_tangan_sebelum_makan' => 'ya',
                'e3_bab_di_jamban' => 'ya',
                'e4_cuci_tangan_setelah_bab' => 'ya',
                'e5_pemberantasan_sarang_nyamuk' => 'ya',
                'e6_aktivitas_fisik_30_menit' => 'semua',
                'e7_konsumsi_buah_seminggu' => '3_4_kali',
                'f1_tahu_posyandu_remaja' => 'ya',
                'f2_pernah_ke_posyandu_remaja' => 'belum',
                'f3_remaja_merokok' => 'tidak',
                'f4_masalah_reproduksi' => 'tidak',
                'f5_sikap_masalah' => 'bicara_orangtua',
                'g1_ada_posyandu_lansia' => 'ya',
                'g2_manfaatkan_posyandu_lansia' => 'tidak',
                'g3_penyakit_lansia' => [],
                'g4_masalah_kesehatan_lainnya' => '',
            ],
        ];
    }

    public function test_kader_dapat_menginput_dan_mengubah_data_keluarga_serta_terisolasi_per_kader(): void
    {
        $kader1 = Pengguna::create([
            'nama_lengkap' => 'Kader Satu',
            'email' => 'kader1@example.com',
            'kata_sandi' => 'Rahasia123!',
            'peran' => Pengguna::PERAN_KADER,
        ]);

        $kader2 = Pengguna::create([
            'nama_lengkap' => 'Kader Dua',
            'email' => 'kader2@example.com',
            'kata_sandi' => 'Rahasia123!',
            'peran' => Pengguna::PERAN_KADER,
        ]);

        Sanctum::actingAs($kader1);

        $payloadKosongPosyandu = $this->contohPayload('3201012405900098');
        $payloadKosongPosyandu['nama_posyandu'] = '   ';
        $this->postJson('/api/keluarga', $payloadKosongPosyandu)
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['nama_posyandu']);

        $createRes = $this->postJson('/api/keluarga', $this->contohPayload());
        $createRes->assertCreated()
            ->assertJsonPath('data.nomor_kk', '3201012405900099')
            ->assertJsonPath('data.no_urut', '012')
            ->assertJsonPath('data.nama_posyandu', 'Posyandu Melati RW 02')
            ->assertJsonPath('data.tanggal_lahir_kepala', '1985-05-24')
            ->assertJsonPath('data.umur_kepala', \Carbon\Carbon::parse('1985-05-24')->age)
            ->assertJsonPath('data.jenis_kelamin_kepala', 'L')
            ->assertJsonPath('data.agama_kepala', 'Islam')
            ->assertJsonPath('data.pendidikan_kepala', 'SMA/SMK')
            ->assertJsonPath('data.pekerjaan_kepala', 'Pedagang')
            ->assertJsonPath('data.email_kepala', 'ahmad.fauzi@example.com')
            ->assertJsonPath('data.kepemilikan_jkn', 'semua_terdaftar')
            ->assertJsonPath('data.nomor_bpjs_kepala', '0009988776655')
            ->assertJsonMissingPath('data.status_ekonomi')
            ->assertJsonMissingPath('data.kode_pos')
            ->assertJsonMissingPath('data.koordinat_lat')
            ->assertJsonMissingPath('data.koordinat_lng')
            ->assertJsonMissingPath('data.status_verifikasi')
            ->assertJsonMissingPath('data.catatan_petugas')
            ->assertJsonMissingPath('data.diverifikasi_pada')
            ->assertJsonPath('data.kuesioner_smd.a1_tempat_berobat', 'fasilitas_kesehatan')
            ->assertJsonPath('data.kuesioner_smd.d1_sumber_air_bersih.0', 'pdam')
            ->assertJsonMissingPath('data.kuesioner_smd.b9_imunisasi_lengkap_bawah_10_bln')
            ->assertJsonMissingPath('data.kuesioner_smd.e1_merokok')
            ->assertJsonMissingPath('data.kuesioner_smd.f6_penyuluhan_sekolah')
            ->assertJsonPath('data.anggota.1.status_balita', true)
            ->assertJsonStructure(['data' => ['anggota' => [['usia_lengkap']]]])
            ->assertJsonCount(2, 'data.anggota');

        $idKeluarga = $createRes->json('data.id');

        // Kader 2 tidak boleh melihat atau mengubah data milik Kader 1
        Sanctum::actingAs($kader2);
        $this->getJson('/api/keluarga')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson("/api/keluarga/{$idKeluarga}")->assertForbidden();
        $this->putJson("/api/keluarga/{$idKeluarga}", $this->contohPayload())->assertForbidden();
        $this->deleteJson("/api/keluarga/{$idKeluarga}")->assertForbidden();

        // Kader 1 dapat memperbarui data miliknya
        Sanctum::actingAs($kader1);
        $payloadUpdate = $this->contohPayload();
        $payloadUpdate['nama_kepala_keluarga'] = 'Ahmad Fauzi S.';
        $payloadUpdate['nama_posyandu'] = 'Posyandu Mawar RW 02';
        $payloadUpdate['kuesioner_smd']['e2_cuci_tangan_sebelum_makan'] = 'tidak';
        $this->putJson("/api/keluarga/{$idKeluarga}", $payloadUpdate)
            ->assertOk()
            ->assertJsonPath('data.nama_kepala_keluarga', 'Ahmad Fauzi S.')
            ->assertJsonPath('data.nama_posyandu', 'Posyandu Mawar RW 02')
            ->assertJsonPath('data.kuesioner_smd.e2_cuci_tangan_sebelum_makan', 'tidak');
    }

    public function test_petugas_puskesmas_melihat_semua_data_kader_tanpa_verifikasi_dan_dapat_ekspor(): void
    {
        $kader1 = Pengguna::create([
            'nama_lengkap' => 'Kader Melati',
            'email' => 'melati@example.com',
            'kata_sandi' => 'Rahasia123!',
            'peran' => Pengguna::PERAN_KADER,
            'wilayah_tugas' => 'Posyandu Melati',
        ]);

        $petugas = Pengguna::create([
            'nama_lengkap' => 'dr. Ratna',
            'email' => 'ratna@puskesmas.id',
            'kata_sandi' => 'Rahasia123!',
            'peran' => Pengguna::PERAN_PETUGAS,
            'wilayah_tugas' => 'Puskesmas Sukahaji',
        ]);

        Sanctum::actingAs($kader1);
        $this->postJson('/api/keluarga', $this->contohPayload('3201012405900111'))->assertCreated();

        // Kader tidak boleh mengakses endpoint ekspor puskesmas
        $this->get('/api/keluarga/ekspor')->assertForbidden();
        $this->get('/api/keluarga/ekspor-excel')->assertForbidden();

        // Petugas Puskesmas tidak menggunakan endpoint input kader
        Sanctum::actingAs($petugas);
        $this->postJson('/api/keluarga', $this->contohPayload('3201012405900222'))->assertForbidden();

        // Petugas Puskesmas dapat melihat daftar seluruh pendataan dari kader tanpa memerlukan verifikasi
        $this->getJson('/api/keluarga?cari=Ahmad')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.kader.nama_lengkap', 'Kader Melati')
            ->assertJsonPath('data.0.kuesioner_smd.a2_jaminan_kesehatan', 'bpjs_kis')
            ->assertJsonMissingPath('data.0.status_verifikasi');

        $csvRes = $this->get('/api/keluarga/ekspor')
            ->assertOk()
            ->assertHeader('content-type', 'text/csv; charset=UTF-8');
        $this->assertStringNotContainsString('Status Verifikasi', $csvRes->streamedContent());

        // Petugas Puskesmas dapat mengunduh laporan Excel (.xlsx) & melihat rekap per desa
        $excelRes = $this->get('/api/keluarga/ekspor-excel');
        $excelRes->assertOk()
            ->assertHeader('content-type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');

        $binerExcel = $excelRes->streamedContent();
        $this->assertNotEmpty($binerExcel);

        $tmpXlsx = tempnam(sys_get_temp_dir(), 'sikader_xlsx_');
        file_put_contents($tmpXlsx, $binerExcel);
        try {
            $spreadsheet = \PhpOffice\PhpSpreadsheet\IOFactory::load($tmpXlsx);
            $this->assertSame(
                ['Rekap Per Desa', 'Data KK Per Desa', 'Anggota Per Desa', 'Data Ibu Hamil', 'Data Balita', 'Kelompok Umur'],
                $spreadsheet->getSheetNames()
            );

            $sheetRekap = $spreadsheet->getSheetByName('Rekap Per Desa');
            $this->assertSame('Lansia', $sheetRekap->getCell('K4')->getValue());
            $this->assertNull($sheetRekap->getCell('L4')->getValue());
            $this->assertSame('Sukahaji', $sheetRekap->getCell('B5')->getValue());
            $this->assertSame(1, (int) $sheetRekap->getCell('E5')->getValue());
            $this->assertSame(2, (int) $sheetRekap->getCell('F5')->getValue());
            $this->assertSame(1, (int) $sheetRekap->getCell('G5')->getValue());
            $this->assertSame(1, (int) $sheetRekap->getCell('H5')->getValue());

            $sheetKk = $spreadsheet->getSheetByName('Data KK Per Desa');
            $this->assertSame('Tgl Pendataan', $sheetKk->getCell('R4')->getValue());
            $this->assertNull($sheetKk->getCell('S4')->getValue());
            $this->assertStringContainsString('DESA / KELURAHAN: Sukahaji', (string) $sheetKk->getCell('A5')->getValue());
            $this->assertSame('3201012405900111', $sheetKk->getCell('B6')->getValue());
            $this->assertSame(\PhpOffice\PhpSpreadsheet\Cell\DataType::TYPE_STRING, $sheetKk->getCell('B6')->getDataType());
            $this->assertStringContainsString('Subtotal Desa Sukahaji (1 KK)', (string) $sheetKk->getCell('A7')->getValue());

            $sheetBumilKosong = $spreadsheet->getSheetByName('Data Ibu Hamil');
            $this->assertSame('Belum ada data ibu hamil pada filter terpilih.', $sheetBumilKosong->getCell('A5')->getValue());

            $sheetBalita = $spreadsheet->getSheetByName('Data Balita');
            $this->assertStringContainsString('DESA / KELURAHAN: Sukahaji — 1 Balita', (string) $sheetBalita->getCell('A5')->getValue());
            $this->assertSame('Zahra Fauzi', $sheetBalita->getCell('E6')->getValue());
            $this->assertStringContainsString('2 tahun', (string) $sheetBalita->getCell('I6')->getValue());

            $sheetUmur = $spreadsheet->getSheetByName('Kelompok Umur');
            $this->assertStringContainsString('DESA / KELURAHAN: Sukahaji — 2 Jiwa', (string) $sheetUmur->getCell('A5')->getValue());
            $this->assertSame('0 - 11 bulan', $sheetUmur->getCell('B6')->getValue());
            $this->assertSame('12 - 59 bulan', $sheetUmur->getCell('B7')->getValue());
            $this->assertSame(1, (int) $sheetUmur->getCell('E7')->getValue());
            $this->assertSame(1, (int) $sheetUmur->getCell('D11')->getValue()); // Ahmad Fauzi (19-59 tahun)
        } finally {
            @unlink($tmpXlsx);
        }

        $this->getJson('/api/dasbor/ringkasan')
            ->assertOk()
            ->assertJsonPath('statistik.total_keluarga', 1)
            ->assertJsonPath('statistik.total_anggota', 2)
            ->assertJsonPath('statistik.jumlah_laki_laki', 1)
            ->assertJsonPath('statistik.jumlah_perempuan', 1)
            ->assertJsonPath('statistik.jumlah_balita', 1)
            ->assertJsonMissingPath('statistik.menunggu_verifikasi')
            ->assertJsonMissingPath('statistik.terverifikasi')
            ->assertJsonMissingPath('statistik.perlu_perbaikan')
            ->assertJsonPath('rekap_per_desa.0.desa_kelurahan', 'Sukahaji')
            ->assertJsonPath('rekap_per_desa.0.jumlah_kk', 1)
            ->assertJsonPath('rekap_per_desa.0.jumlah_jiwa', 2)
            ->assertJsonPath('rekap_per_desa.0.jumlah_laki_laki', 1)
            ->assertJsonPath('rekap_per_desa.0.jumlah_perempuan', 1);
    }

    public function test_dasbor_dan_laporan_excel_mengelompokkan_banyak_desa_secara_rapi(): void
    {
        $kader = Pengguna::create([
            'nama_lengkap' => 'Kader Multi Desa',
            'email' => 'kader.desa@example.com',
            'kata_sandi' => 'Rahasia123!',
            'peran' => Pengguna::PERAN_KADER,
        ]);

        $petugas = Pengguna::create([
            'nama_lengkap' => 'Petugas Analitik',
            'email' => 'analitik@puskesmas.id',
            'kata_sandi' => 'Rahasia123!',
            'peran' => Pengguna::PERAN_PETUGAS,
        ]);

        Sanctum::actingAs($kader);
        $p1 = $this->contohPayload('3201012405900301');
        $p1['desa_kelurahan'] = 'Sukahaji';
        $p1['kuesioner_smd']['b1_ada_bumil_balita'] = 'ibu_hamil_dan_balita';
        $p1['kuesioner_smd']['b2_rencana_tempat_melahirkan'] = 'bidan';
        $p1['kuesioner_smd']['b3_periksa_kehamilan_6_kali'] = 'ya';
        $p1['kuesioner_smd']['b5_konsumsi_ttd'] = 'ya';
        $p1['kuesioner_smd']['b6_gangguan_kehamilan'] = 'tidak';
        $p1['anggota'][] = [
            'nik' => '3201015005940009',
            'nama_lengkap' => 'Siti Rohmah',
            'hubungan_keluarga' => 'istri',
            'jenis_kelamin' => 'P',
            'tempat_lahir' => 'Majalengka',
            'tanggal_lahir' => '1994-05-10',
            'agama' => 'Islam',
            'golongan_darah' => 'A',
            'status_perkawinan' => 'kawin',
            'kepemilikan_bpjs' => true,
            'nomor_bpjs' => '0009988776699',
            'status_hamil' => true,
        ];
        $this->postJson('/api/keluarga', $p1)->assertCreated();

        $p2 = $this->contohPayload('3201012405900302');
        $p2['desa_kelurahan'] = 'Cigasong';
        $p2['anggota'][1]['jenis_kelamin'] = 'L';
        $this->postJson('/api/keluarga', $p2)->assertCreated();

        Sanctum::actingAs($petugas);
        $ringkasan = $this->getJson('/api/dasbor/ringkasan')->assertOk();
        $rekapDesa = collect($ringkasan->json('rekap_per_desa'))->keyBy('desa_kelurahan');

        $this->assertSame(1, $rekapDesa['Cigasong']['jumlah_kk']);
        $this->assertSame(2, $rekapDesa['Cigasong']['jumlah_jiwa']);
        $this->assertSame(2, $rekapDesa['Cigasong']['jumlah_laki_laki']);
        $this->assertSame(0, $rekapDesa['Cigasong']['jumlah_perempuan']);

        $this->assertSame(1, $rekapDesa['Sukahaji']['jumlah_kk']);
        $this->assertSame(3, $rekapDesa['Sukahaji']['jumlah_jiwa']);
        $this->assertSame(1, $rekapDesa['Sukahaji']['jumlah_laki_laki']);
        $this->assertSame(2, $rekapDesa['Sukahaji']['jumlah_perempuan']);

        $excelRes = $this->get('/api/keluarga/ekspor-excel')->assertOk();
        $tmpXlsx = tempnam(sys_get_temp_dir(), 'sikader_multi_');
        file_put_contents($tmpXlsx, $excelRes->streamedContent());
        try {
            $spreadsheet = \PhpOffice\PhpSpreadsheet\IOFactory::load($tmpXlsx);
            $sheetKk = $spreadsheet->getSheetByName('Data KK Per Desa');
            // Abjad desa terurut: Cigasong lalu Sukahaji
            $this->assertStringContainsString('DESA / KELURAHAN: Cigasong', (string) $sheetKk->getCell('A5')->getValue());
            $this->assertStringContainsString('Subtotal Desa Cigasong (1 KK)', (string) $sheetKk->getCell('A7')->getValue());
            $this->assertStringContainsString('DESA / KELURAHAN: Sukahaji', (string) $sheetKk->getCell('A9')->getValue());
            $this->assertStringContainsString('Subtotal Desa Sukahaji (1 KK)', (string) $sheetKk->getCell('A11')->getValue());
            $this->assertStringContainsString('GRAND TOTAL SELURUH DESA (2 KK)', (string) $sheetKk->getCell('A13')->getValue());
            $this->assertSame(5, (int) $sheetKk->getCell('M13')->getCalculatedValue());
            $this->assertSame(3, (int) $sheetKk->getCell('N13')->getCalculatedValue());
            $this->assertSame(2, (int) $sheetKk->getCell('O13')->getCalculatedValue());

            $sheetBumil = $spreadsheet->getSheetByName('Data Ibu Hamil');
            $this->assertStringContainsString('DESA / KELURAHAN: Sukahaji — 1 Ibu Hamil', (string) $sheetBumil->getCell('A5')->getValue());
            $this->assertSame('Siti Rohmah', $sheetBumil->getCell('E6')->getValue());
            $this->assertSame('3201015005940009', $sheetBumil->getCell('F6')->getValue());
            $this->assertSame(\PhpOffice\PhpSpreadsheet\Cell\DataType::TYPE_STRING, $sheetBumil->getCell('F6')->getDataType());
            $this->assertSame('Bidan', $sheetBumil->getCell('L6')->getValue());
            $this->assertSame('Ya', $sheetBumil->getCell('M6')->getValue());
            $this->assertSame('Subtotal Ibu Hamil Desa Sukahaji: 1 Orang', $sheetBumil->getCell('A7')->getValue());
            $this->assertSame('GRAND TOTAL IBU HAMIL SELURUH DESA: 1 Orang', $sheetBumil->getCell('A9')->getValue());

            $sheetBalita = $spreadsheet->getSheetByName('Data Balita');
            $this->assertStringContainsString('DESA / KELURAHAN: Cigasong — 1 Balita (L: 1, P: 0)', (string) $sheetBalita->getCell('A5')->getValue());
            $this->assertSame('Subtotal Balita Desa Cigasong: 1 Balita (L: 1, P: 0)', $sheetBalita->getCell('A7')->getValue());
            $this->assertStringContainsString('DESA / KELURAHAN: Sukahaji — 1 Balita (L: 0, P: 1)', (string) $sheetBalita->getCell('A9')->getValue());
            $this->assertSame('Zahra Fauzi', $sheetBalita->getCell('E10')->getValue());
            $this->assertSame('Ya', $sheetBalita->getCell('M10')->getValue());
            $this->assertSame('Sudah', $sheetBalita->getCell('P10')->getValue());
            $this->assertSame('GRAND TOTAL BALITA SELURUH DESA: 2 Balita (L: 1, P: 1)', $sheetBalita->getCell('A13')->getValue());
        } finally {
            @unlink($tmpXlsx);
        }
    }

    public function test_sheet_kelompok_umur_mengelompokkan_semua_7_kategori_usia_dengan_tepat(): void
    {
        $kader = Pengguna::create([
            'nama_lengkap' => 'Kader Usia',
            'email' => 'kader.usia@example.com',
            'kata_sandi' => 'Rahasia123!',
            'peran' => Pengguna::PERAN_KADER,
        ]);

        $petugas = Pengguna::create([
            'nama_lengkap' => 'Petugas Usia',
            'email' => 'puskesmas.usia@puskesmas.id',
            'kata_sandi' => 'Rahasia123!',
            'peran' => Pengguna::PERAN_PETUGAS,
        ]);

        Sanctum::actingAs($kader);
        $payload = $this->contohPayload('3201012405900401');
        $payload['desa_kelurahan'] = 'Majalengka Wetan';
        $payload['anggota'] = [
            [
                'nama_lengkap' => 'Bayi Laki',
                'hubungan_keluarga' => 'anak',
                'jenis_kelamin' => 'L',
                'tanggal_lahir' => now()->subMonths(6)->toDateString(),
            ],
            [
                'nama_lengkap' => 'Balita Perempuan',
                'hubungan_keluarga' => 'anak',
                'jenis_kelamin' => 'P',
                'tanggal_lahir' => now()->subYears(3)->toDateString(),
            ],
            [
                'nama_lengkap' => 'Prasekolah Laki',
                'hubungan_keluarga' => 'anak',
                'jenis_kelamin' => 'L',
                'tanggal_lahir' => now()->subYears(6)->toDateString(), // 72 bulan tepat -> 60-72 bulan
            ],
            [
                'nama_lengkap' => 'Anak SD Perempuan',
                'hubungan_keluarga' => 'anak',
                'jenis_kelamin' => 'P',
                'tanggal_lahir' => now()->subYears(6)->subDay()->toDateString(), // > 6 tahun (< 10 thn) -> anak
            ],
            [
                'nama_lengkap' => 'Remaja Laki',
                'hubungan_keluarga' => 'anak',
                'jenis_kelamin' => 'L',
                'tanggal_lahir' => now()->subYears(15)->toDateString(),
            ],
            [
                'nama_lengkap' => 'Dewasa Perempuan',
                'hubungan_keluarga' => 'istri',
                'jenis_kelamin' => 'P',
                'tanggal_lahir' => now()->subYears(35)->toDateString(),
            ],
            [
                'nama_lengkap' => 'Lansia Laki',
                'hubungan_keluarga' => 'orang_tua',
                'jenis_kelamin' => 'L',
                'tanggal_lahir' => now()->subYears(60)->toDateString(), // batas >= 60 tahun -> lansia
            ],
        ];
        $this->postJson('/api/keluarga', $payload)->assertCreated();

        Sanctum::actingAs($petugas);
        $excelRes = $this->get('/api/keluarga/ekspor-excel')->assertOk();
        $tmpXlsx = tempnam(sys_get_temp_dir(), 'sikader_umur_');
        file_put_contents($tmpXlsx, $excelRes->streamedContent());
        try {
            $spreadsheet = \PhpOffice\PhpSpreadsheet\IOFactory::load($tmpXlsx);
            $sheetUmur = $spreadsheet->getSheetByName('Kelompok Umur');

            $this->assertSame('Total Jiwa', $sheetUmur->getCell('F4')->getValue());
            $this->assertNull($sheetUmur->getCell('G4')->getValue());
            $this->assertStringContainsString('DESA / KELURAHAN: Majalengka Wetan — 7 Jiwa (Laki-laki: 4, Perempuan: 3)', (string) $sheetUmur->getCell('A5')->getValue());

            // 7 kelompok umur secara berurutan pada baris 6..12
            $this->assertSame('0 - 11 bulan', $sheetUmur->getCell('B6')->getValue());
            $this->assertSame(1, (int) $sheetUmur->getCell('D6')->getValue());
            $this->assertSame(0, (int) $sheetUmur->getCell('E6')->getValue());

            $this->assertSame('12 - 59 bulan', $sheetUmur->getCell('B7')->getValue());
            $this->assertSame(0, (int) $sheetUmur->getCell('D7')->getValue());
            $this->assertSame(1, (int) $sheetUmur->getCell('E7')->getValue());

            $this->assertSame('60 - 72 bulan', $sheetUmur->getCell('B8')->getValue());
            $this->assertSame(1, (int) $sheetUmur->getCell('D8')->getValue());

            $this->assertSame('> 6 thn - < 10 thn', $sheetUmur->getCell('B9')->getValue());
            $this->assertSame(1, (int) $sheetUmur->getCell('E9')->getValue());

            $this->assertSame('10 - 18 tahun', $sheetUmur->getCell('B10')->getValue());
            $this->assertSame(1, (int) $sheetUmur->getCell('D10')->getValue());

            $this->assertSame('19 - 59 tahun', $sheetUmur->getCell('B11')->getValue());
            $this->assertSame(1, (int) $sheetUmur->getCell('E11')->getValue());

            $this->assertSame('> 60 tahun', $sheetUmur->getCell('B12')->getValue());
            $this->assertSame(1, (int) $sheetUmur->getCell('D12')->getValue());

            $this->assertSame(4, (int) $sheetUmur->getCell('D13')->getCalculatedValue());
            $this->assertSame(3, (int) $sheetUmur->getCell('E13')->getCalculatedValue());
            $this->assertSame(7, (int) $sheetUmur->getCell('F13')->getCalculatedValue());

            // Grand Total di bagian bawah (baris 23)
            $this->assertSame('GRAND TOTAL PENDUDUK SELURUH DESA', $sheetUmur->getCell('A23')->getValue());
            $this->assertSame(7, (int) $sheetUmur->getCell('F23')->getCalculatedValue());
        } finally {
            @unlink($tmpXlsx);
        }
    }

    public function test_seeder_data_awal_berhasil_dijalankan(): void
    {
        $this->seed(\Database\Seeders\DataAwalSeeder::class);

        $this->assertDatabaseHas('pengguna', ['email' => 'petugas@puskesmas.id', 'peran' => 'petugas_puskesmas']);
        $this->assertDatabaseHas('pengguna', ['email' => 'kader@posyandu.id', 'peran' => 'kader']);
        $this->assertDatabaseCount('keluarga', 4);
        $this->assertDatabaseCount('kuesioner_smd', 4);
        $this->assertDatabaseHas('master_wilayah', [
            'dusun_lingkungan' => 'Dusun Krajan',
            'desa_kelurahan' => 'Sukahaji',
            'kecamatan' => 'Sukahaji',
            'kabupaten_kota' => 'Kabupaten Majalengka',
        ]);
    }

    public function test_endpoint_master_wilayah_mengembalikan_pemetaan_hirarki_wilayah(): void
    {
        $this->getJson('/api/wilayah')
            ->assertOk()
            ->assertJsonFragment([
                'dusun_lingkungan' => 'Dusun Krajan',
                'desa_kelurahan' => 'Sukahaji',
                'kecamatan' => 'Sukahaji',
                'kabupaten_kota' => 'Kabupaten Majalengka',
            ]);

        $this->getJson('/api/wilayah?kabupaten_kota=Kabupaten+Majalengka&kecamatan=Cigasong')
            ->assertOk()
            ->assertJsonPath('data.0.kecamatan', 'Cigasong')
            ->assertJsonPath('data.0.kabupaten_kota', 'Kabupaten Majalengka')
            ->assertJsonMissingPath('data.0.kode_pos');
    }

    public function test_endpoint_wilayah_nasional_mendukung_pencarian_berjenjang(): void
    {
        \App\Models\WilayahIndonesia::insert([
            ['kode' => '32', 'tingkat' => 1, 'kode_induk' => null, 'nama' => 'Jawa Barat', 'provinsi' => 'Jawa Barat', 'kabupaten_kota' => null, 'kecamatan' => null],
            ['kode' => '32.10', 'tingkat' => 2, 'kode_induk' => '32', 'nama' => 'Kabupaten Majalengka', 'provinsi' => 'Jawa Barat', 'kabupaten_kota' => 'Kabupaten Majalengka', 'kecamatan' => null],
            ['kode' => '35', 'tingkat' => 1, 'kode_induk' => null, 'nama' => 'Jawa Timur', 'provinsi' => 'Jawa Timur', 'kabupaten_kota' => null, 'kecamatan' => null],
            ['kode' => '35.78', 'tingkat' => 2, 'kode_induk' => '35', 'nama' => 'Kota Surabaya', 'provinsi' => 'Jawa Timur', 'kabupaten_kota' => 'Kota Surabaya', 'kecamatan' => null],
            ['kode' => '32.10.08', 'tingkat' => 3, 'kode_induk' => '32.10', 'nama' => 'Sukahaji', 'provinsi' => 'Jawa Barat', 'kabupaten_kota' => 'Kabupaten Majalengka', 'kecamatan' => 'Sukahaji'],
            ['kode' => '32.10.08.2009', 'tingkat' => 4, 'kode_induk' => '32.10.08', 'nama' => 'Sukahaji', 'provinsi' => 'Jawa Barat', 'kabupaten_kota' => 'Kabupaten Majalengka', 'kecamatan' => 'Sukahaji'],
        ]);

        $this->getJson('/api/wilayah/kabupaten?cari=Surabaya')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.nama', 'Kota Surabaya');

        $this->getJson('/api/wilayah/kecamatan?kode_kabupaten=32.10&cari=Suka')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.nama', 'Sukahaji');

        $this->getJson('/api/wilayah/desa?kode_kecamatan=32.10.08&cari=Suka')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.nama', 'Sukahaji');

        $this->getJson('/api/wilayah/dusun?kabupaten_kota=Kabupaten+Majalengka&kecamatan=Sukahaji&desa_kelurahan=Sukahaji&cari=Krajan')
            ->assertOk()
            ->assertJsonFragment(['nama' => 'Dusun Krajan']);
    }
}
