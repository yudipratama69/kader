<?php

namespace App\Services;

use App\Models\AnggotaKeluarga;
use App\Models\Keluarga;
use App\Models\KesehatanLingkungan;
use App\Models\KuesionerSmd;
use App\Models\Pengguna;
use App\Models\RiwayatVerifikasi;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class KeluargaService
{
    /**
     * Menyimpan data keluarga baru beserta anggota dan kuesioner SMD (A-G) dalam satu transaksi.
     */
    public function buatKeluarga(Pengguna $kader, array $data): Keluarga
    {
        return DB::transaction(function () use ($kader, $data) {
            $keluarga = Keluarga::create([
                'id_kader' => $kader->id,
                'status_verifikasi' => Keluarga::STATUS_MENUNGGU,
                ...$this->atributKeluargaDariInput($data),
            ]);

            $this->sinkronkanAnggota($keluarga, $data['anggota']);
            $this->simpanKuesionerSmd($keluarga, $data['kuesioner_smd']);
            $this->sinkronkanRingkasanLingkungan($keluarga, $data['kuesioner_smd'], $data['kesehatan_lingkungan'] ?? []);

            RiwayatVerifikasi::create([
                'id_keluarga' => $keluarga->id,
                'id_pengguna' => $kader->id,
                'aksi' => 'dibuat',
                'status_sebelumnya' => null,
                'status_sesudahnya' => Keluarga::STATUS_MENUNGGU,
                'catatan' => 'Pendataan keluarga dan kuesioner SMD (A-G) dikirim oleh kader.',
            ]);

            return $keluarga->load(['kader', 'anggotaKeluarga', 'kesehatanLingkungan', 'kuesionerSmd', 'riwayatVerifikasi.pengguna'])
                ->loadCount('anggotaKeluarga');
        });
    }

    /**
     * Memperbarui data keluarga oleh kader (mengembalikan status perlu_perbaikan menjadi menunggu_verifikasi).
     */
    public function perbaruiKeluarga(Keluarga $keluarga, Pengguna $kader, array $data): Keluarga
    {
        return DB::transaction(function () use ($keluarga, $kader, $data) {
            $statusLama = $keluarga->status_verifikasi;
            $statusBaru = $statusLama === Keluarga::STATUS_PERLU_PERBAIKAN
                ? Keluarga::STATUS_MENUNGGU
                : $statusLama;

            $keluarga->update([
                'status_verifikasi' => $statusBaru,
                ...$this->atributKeluargaDariInput($data),
            ]);

            $this->sinkronkanAnggota($keluarga, $data['anggota']);
            $this->simpanKuesionerSmd($keluarga, $data['kuesioner_smd']);
            $this->sinkronkanRingkasanLingkungan($keluarga, $data['kuesioner_smd'], $data['kesehatan_lingkungan'] ?? []);

            RiwayatVerifikasi::create([
                'id_keluarga' => $keluarga->id,
                'id_pengguna' => $kader->id,
                'aksi' => 'diperbarui',
                'status_sebelumnya' => $statusLama,
                'status_sesudahnya' => $statusBaru,
                'catatan' => $statusLama === Keluarga::STATUS_PERLU_PERBAIKAN
                    ? 'Data keluarga diperbaiki oleh kader dan diajukan ulang.'
                    : 'Data keluarga diperbarui oleh kader.',
            ]);

            return $keluarga->load(['kader', 'petugasVerifikator', 'anggotaKeluarga', 'kesehatanLingkungan', 'kuesionerSmd', 'riwayatVerifikasi.pengguna'])
                ->loadCount('anggotaKeluarga');
        });
    }

    /**
     * Menormalkan atribut Kepala Keluarga & Alamat dari input form.
     */
    protected function atributKeluargaDariInput(array $data): array
    {
        $tglLahirKepala = ! empty($data['tanggal_lahir_kepala']) ? $data['tanggal_lahir_kepala'] : null;
        $umurKepala = $tglLahirKepala
            ? Carbon::parse($tglLahirKepala)->age
            : (isset($data['umur_kepala']) && $data['umur_kepala'] !== '' ? (int) $data['umur_kepala'] : null);

        return [
            'nomor_kk' => $data['nomor_kk'],
            'no_urut' => $data['no_urut'] ?? null,
            'nama_posyandu' => trim((string) $data['nama_posyandu']),
            'nama_kepala_keluarga' => $data['nama_kepala_keluarga'],
            'tanggal_lahir_kepala' => $tglLahirKepala,
            'umur_kepala' => $umurKepala,
            'jenis_kelamin_kepala' => $data['jenis_kelamin_kepala'] ?? null,
            'agama_kepala' => $data['agama_kepala'] ?? null,
            'pendidikan_kepala' => $data['pendidikan_kepala'] ?? null,
            'pekerjaan_kepala' => $data['pekerjaan_kepala'] ?? null,
            'alamat_lengkap' => $data['alamat_lengkap'],
            'rt' => $data['rt'],
            'rw' => $data['rw'],
            'dusun_lingkungan' => $data['dusun_lingkungan'] ?? null,
            'desa_kelurahan' => $data['desa_kelurahan'],
            'kecamatan' => $data['kecamatan'],
            'kabupaten_kota' => $data['kabupaten_kota'] ?? null,
            'no_hp_keluarga' => $data['no_hp_keluarga'] ?? null,
            'email_kepala' => $data['email_kepala'] ?? null,
            'kepemilikan_jkn' => $data['kepemilikan_jkn'],
            'nomor_bpjs_kepala' => $data['kepemilikan_jkn'] === 'belum_terdaftar'
                ? null
                : (! empty($data['nomor_bpjs_kepala']) ? $data['nomor_bpjs_kepala'] : null),
            'tanggal_pendataan' => $data['tanggal_pendataan'],
            'catatan_kader' => $data['catatan_kader'] ?? null,
        ];
    }

    /**
     * Verifikasi atau permintaan perbaikan oleh Petugas Puskesmas.
     */
    public function verifikasiKeluarga(Keluarga $keluarga, Pengguna $petugas, string $statusBaru, ?string $catatanPetugas): Keluarga
    {
        return DB::transaction(function () use ($keluarga, $petugas, $statusBaru, $catatanPetugas) {
            $statusLama = $keluarga->status_verifikasi;

            $keluarga->update([
                'status_verifikasi' => $statusBaru,
                'catatan_petugas' => $catatanPetugas,
                'id_petugas_verifikator' => $petugas->id,
                'diverifikasi_pada' => now(),
            ]);

            RiwayatVerifikasi::create([
                'id_keluarga' => $keluarga->id,
                'id_pengguna' => $petugas->id,
                'aksi' => $statusBaru === Keluarga::STATUS_TERVERIFIKASI ? 'diverifikasi' : 'perlu_perbaikan',
                'status_sebelumnya' => $statusLama,
                'status_sesudahnya' => $statusBaru,
                'catatan' => $catatanPetugas,
            ]);

            return $keluarga->load(['kader', 'petugasVerifikator', 'anggotaKeluarga', 'kesehatanLingkungan', 'kuesionerSmd', 'riwayatVerifikasi.pengguna'])
                ->loadCount('anggotaKeluarga');
        });
    }

    protected function sinkronkanAnggota(Keluarga $keluarga, array $daftarAnggota): void
    {
        $keluarga->anggotaKeluarga()->delete();

        foreach ($daftarAnggota as $item) {
            $usia = Carbon::parse($item['tanggal_lahir'])->age;
            $statusBalita = $usia < 5;
            $statusLansia = $usia >= 60;

            AnggotaKeluarga::create([
                'id_keluarga' => $keluarga->id,
                'nik' => ! empty($item['nik']) ? $item['nik'] : null,
                'nama_lengkap' => $item['nama_lengkap'],
                'hubungan_keluarga' => $item['hubungan_keluarga'],
                'jenis_kelamin' => $item['jenis_kelamin'],
                'tempat_lahir' => $item['tempat_lahir'] ?? null,
                'tanggal_lahir' => $item['tanggal_lahir'],
                'agama' => $item['agama'] ?? null,
                'golongan_darah' => $item['golongan_darah'] ?? 'tidak_tahu',
                'status_perkawinan' => $item['status_perkawinan'] ?? 'belum_kawin',
                'pendidikan_terakhir' => $item['pendidikan_terakhir'] ?? null,
                'pekerjaan' => $item['pekerjaan'] ?? null,
                'kepemilikan_bpjs' => (bool) ($item['kepemilikan_bpjs'] ?? false),
                'nomor_bpjs' => $item['nomor_bpjs'] ?? null,
                'status_hamil' => ($item['jenis_kelamin'] === 'P') && (bool) ($item['status_hamil'] ?? false),
                'status_balita' => $statusBalita,
                'status_lansia' => $statusLansia,
                'riwayat_penyakit' => $item['riwayat_penyakit'] ?? null,
                'status_vaksin_imunisasi' => $item['status_vaksin_imunisasi'] ?? null,
            ]);
        }
    }

    protected function simpanKuesionerSmd(Keluarga $keluarga, array $smd): void
    {
        KuesionerSmd::updateOrCreate(
            ['id_keluarga' => $keluarga->id],
            [
                'a1_tempat_berobat' => $smd['a1_tempat_berobat'] ?? null,
                'a1_tempat_berobat_lainnya' => $smd['a1_tempat_berobat_lainnya'] ?? null,
                'a2_jaminan_kesehatan' => $smd['a2_jaminan_kesehatan'] ?? null,
                'b1_ada_bumil_balita' => $smd['b1_ada_bumil_balita'] ?? null,
                'b2_rencana_tempat_melahirkan' => $smd['b2_rencana_tempat_melahirkan'] ?? null,
                'b3_periksa_kehamilan_6_kali' => $smd['b3_periksa_kehamilan_6_kali'] ?? null,
                'b4_tempat_persalinan_terakhir' => $smd['b4_tempat_persalinan_terakhir'] ?? null,
                'b5_konsumsi_ttd' => $smd['b5_konsumsi_ttd'] ?? null,
                'b6_gangguan_kehamilan' => $smd['b6_gangguan_kehamilan'] ?? null,
                'b6_gangguan_kehamilan_ket' => $smd['b6_gangguan_kehamilan_ket'] ?? null,
                'b7a_kematian_bayi' => $smd['b7a_kematian_bayi'] ?? null,
                'b7a_penyebab' => $smd['b7a_penyebab'] ?? null,
                'b7b_kematian_balita' => $smd['b7b_kematian_balita'] ?? null,
                'b7b_penyebab' => $smd['b7b_penyebab'] ?? null,
                'b7c_kematian_ibu_hamil' => $smd['b7c_kematian_ibu_hamil'] ?? null,
                'b7c_penyebab' => $smd['b7c_penyebab'] ?? null,
                'b7d_kematian_ibu_melahirkan' => $smd['b7d_kematian_ibu_melahirkan'] ?? null,
                'b7d_penyebab' => $smd['b7d_penyebab'] ?? null,
                'b7e_kematian_usia_produktif' => $smd['b7e_kematian_usia_produktif'] ?? null,
                'b7e_penyebab' => $smd['b7e_penyebab'] ?? null,
                'b8_imunisasi_lengkap_atas_10_bln' => $smd['b8_imunisasi_lengkap_atas_10_bln'] ?? null,
                'b8_alasan' => $smd['b8_alasan'] ?? null,
                'b10_timbang_posyandu_8_kali' => $smd['b10_timbang_posyandu_8_kali'] ?? null,
                'b10_alasan' => $smd['b10_alasan'] ?? null,
                'b11_balita_gizi_kurang' => $smd['b11_balita_gizi_kurang'] ?? null,
                'b11_tindakan' => $smd['b11_tindakan'] ?? null,
                'b12_asi_eksklusif' => $smd['b12_asi_eksklusif'] ?? null,
                'b12_alasan' => $smd['b12_alasan'] ?? null,
                'b13_usia_mpasi' => $smd['b13_usia_mpasi'] ?? null,
                'b14_vitamin_a' => $smd['b14_vitamin_a'] ?? null,
                'b15_alat_kontrasepsi' => $smd['b15_alat_kontrasepsi'] ?? null,
                'b15_jenis_kb' => $smd['b15_jenis_kb'] ?? null,
                'b15_alasan_tidak_kb' => $smd['b15_alasan_tidak_kb'] ?? null,
                'b16_menu_seimbang' => $smd['b16_menu_seimbang'] ?? null,
                'b16_alasan' => $smd['b16_alasan'] ?? null,
                'b17_garam_beriodium' => $smd['b17_garam_beriodium'] ?? null,
                'b17_alasan' => $smd['b17_alasan'] ?? null,
                'c1_keluhan_sakit' => $smd['c1_keluhan_sakit'] ?? [],
                'c1_sakit_lainnya' => $smd['c1_sakit_lainnya'] ?? null,
                'c2_pengobatan_tbc' => $smd['c2_pengobatan_tbc'] ?? null,
                'c3_hipertensi_diabetes' => $smd['c3_hipertensi_diabetes'] ?? null,
                'c4_minum_obat_teratur' => $smd['c4_minum_obat_teratur'] ?? null,
                'd1_sumber_air_bersih' => $smd['d1_sumber_air_bersih'] ?? [],
                'd1_sumber_air_lainnya' => $smd['d1_sumber_air_lainnya'] ?? null,
                'd2_kualitas_air_bersih' => $smd['d2_kualitas_air_bersih'] ?? [],
                'd2_kualitas_air_lainnya' => $smd['d2_kualitas_air_lainnya'] ?? null,
                'd3_jamban_keluarga' => $smd['d3_jamban_keluarga'] ?? null,
                'd4_aliran_jamban' => $smd['d4_aliran_jamban'] ?? null,
                'd5_pembuangan_limbah' => $smd['d5_pembuangan_limbah'] ?? null,
                'd6_pembuangan_sampah' => $smd['d6_pembuangan_sampah'] ?? null,
                'd7_kandang_ternak' => $smd['d7_kandang_ternak'] ?? null,
                'd7_posisi_kandang' => ($smd['d7_kandang_ternak'] ?? 'tidak') === 'ada' ? ($smd['d7_posisi_kandang'] ?? null) : null,
                'd8_toga_p3k' => $smd['d8_toga_p3k'] ?? null,
                'd8_alasan_tidak' => $smd['d8_alasan_tidak'] ?? null,
                'e2_cuci_tangan_sebelum_makan' => $smd['e2_cuci_tangan_sebelum_makan'] ?? null,
                'e3_bab_di_jamban' => $smd['e3_bab_di_jamban'] ?? null,
                'e4_cuci_tangan_setelah_bab' => $smd['e4_cuci_tangan_setelah_bab'] ?? null,
                'e5_pemberantasan_sarang_nyamuk' => $smd['e5_pemberantasan_sarang_nyamuk'] ?? null,
                'e6_aktivitas_fisik_30_menit' => $smd['e6_aktivitas_fisik_30_menit'] ?? null,
                'e7_konsumsi_buah_seminggu' => $smd['e7_konsumsi_buah_seminggu'] ?? null,
                'f1_tahu_posyandu_remaja' => $smd['f1_tahu_posyandu_remaja'] ?? null,
                'f2_pernah_ke_posyandu_remaja' => $smd['f2_pernah_ke_posyandu_remaja'] ?? null,
                'f3_remaja_merokok' => $smd['f3_remaja_merokok'] ?? null,
                'f3_lama_merokok' => $smd['f3_lama_merokok'] ?? null,
                'f4_masalah_reproduksi' => $smd['f4_masalah_reproduksi'] ?? null,
                'f4_keterangan' => $smd['f4_keterangan'] ?? null,
                'f5_sikap_masalah' => $smd['f5_sikap_masalah'] ?? null,
                'f5_sikap_lainnya' => $smd['f5_sikap_lainnya'] ?? null,
                'g1_ada_posyandu_lansia' => $smd['g1_ada_posyandu_lansia'] ?? null,
                'g2_manfaatkan_posyandu_lansia' => $smd['g2_manfaatkan_posyandu_lansia'] ?? null,
                'g3_penyakit_lansia' => $smd['g3_penyakit_lansia'] ?? [],
                'g4_masalah_kesehatan_lainnya' => $smd['g4_masalah_kesehatan_lainnya'] ?? null,
            ]
        );
    }

    /**
     * Menjaga ringkasan kesehatan_lingkungan tetap sinkron dari poin D & E kuesioner SMD.
     */
    protected function sinkronkanRingkasanLingkungan(Keluarga $keluarga, array $smd, array $lingkungan = []): void
    {
        $sumberAir = $smd['d1_sumber_air_bersih'] ?? [];
        $kualitasAir = $smd['d2_kualitas_air_bersih'] ?? [];
        $airPertama = in_array('pdam', $sumberAir, true)
            ? 'pdam'
            : (in_array('sumur', $sumberAir, true) ? 'sumur_bor' : 'lainnya');

        $punyaJamban = ($smd['d3_jamban_keluarga'] ?? 'ya') === 'ya';
        $adaPerokok = ($smd['f3_remaja_merokok'] ?? 'tidak') === 'ya';

        KesehatanLingkungan::updateOrCreate(
            ['id_keluarga' => $keluarga->id],
            [
                'sumber_air_bersih' => $lingkungan['sumber_air_bersih'] ?? $airPertama,
                'akses_air_layak' => $lingkungan['akses_air_layak'] ?? in_array('jernih', $kualitasAir, true),
                'ketersediaan_jamban' => $lingkungan['ketersediaan_jamban'] ?? $punyaJamban,
                'jenis_jamban' => $lingkungan['jenis_jamban'] ?? ($punyaJamban ? 'leher_angsa' : 'tidak_ada'),
                'pembuangan_limbah' => $lingkungan['pembuangan_limbah'] ?? (($smd['d5_pembuangan_limbah'] ?? '') === 'spal' ? 'septik_tank' : 'saluran_terbuka'),
                'pengelolaan_sampah' => $lingkungan['pengelolaan_sampah'] ?? (($smd['d6_pembuangan_sampah'] ?? '') === 'tertutup' ? 'diangkut_petugas' : 'sembarangan'),
                'kondisi_ventilasi' => $lingkungan['kondisi_ventilasi'] ?? 'baik',
                'kondisi_lantai' => $lingkungan['kondisi_lantai'] ?? 'keramik_semen',
                'ada_perokok_dalam_rumah' => $lingkungan['ada_perokok_dalam_rumah'] ?? $adaPerokok,
                'catatan_lingkungan' => $lingkungan['catatan_lingkungan'] ?? null,
            ]
        );
    }
}
