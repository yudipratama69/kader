<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class KuesionerSmd extends Model
{
    use HasFactory;

    protected $table = 'kuesioner_smd';

    public const CREATED_AT = 'dibuat_pada';
    public const UPDATED_AT = 'diperbarui_pada';

    protected $fillable = [
        'id_keluarga',
        'a1_tempat_berobat',
        'a1_tempat_berobat_lainnya',
        'a2_jaminan_kesehatan',
        'b1_ada_bumil_balita',
        'b2_rencana_tempat_melahirkan',
        'b3_periksa_kehamilan_6_kali',
        'b4_tempat_persalinan_terakhir',
        'b5_konsumsi_ttd',
        'b6_gangguan_kehamilan',
        'b6_gangguan_kehamilan_ket',
        'b7a_kematian_bayi',
        'b7a_penyebab',
        'b7b_kematian_balita',
        'b7b_penyebab',
        'b7c_kematian_ibu_hamil',
        'b7c_penyebab',
        'b7d_kematian_ibu_melahirkan',
        'b7d_penyebab',
        'b7e_kematian_usia_produktif',
        'b7e_penyebab',
        'b8_imunisasi_lengkap_atas_10_bln',
        'b8_alasan',
        'b10_timbang_posyandu_8_kali',
        'b10_alasan',
        'b11_balita_gizi_kurang',
        'b11_tindakan',
        'b12_asi_eksklusif',
        'b12_alasan',
        'b13_usia_mpasi',
        'b14_vitamin_a',
        'b15_alat_kontrasepsi',
        'b15_jenis_kb',
        'b15_alasan_tidak_kb',
        'b16_menu_seimbang',
        'b16_alasan',
        'b17_garam_beriodium',
        'b17_alasan',
        'c1_keluhan_sakit',
        'c1_sakit_lainnya',
        'c2_pengobatan_tbc',
        'c3_hipertensi_diabetes',
        'c4_minum_obat_teratur',
        'd1_sumber_air_bersih',
        'd1_sumber_air_lainnya',
        'd2_kualitas_air_bersih',
        'd2_kualitas_air_lainnya',
        'd3_jamban_keluarga',
        'd4_aliran_jamban',
        'd5_pembuangan_limbah',
        'd6_pembuangan_sampah',
        'd7_kandang_ternak',
        'd7_posisi_kandang',
        'd8_toga_p3k',
        'd8_alasan_tidak',
        'e2_cuci_tangan_sebelum_makan',
        'e3_bab_di_jamban',
        'e4_cuci_tangan_setelah_bab',
        'e5_pemberantasan_sarang_nyamuk',
        'e6_aktivitas_fisik_30_menit',
        'e7_konsumsi_buah_seminggu',
        'f1_tahu_posyandu_remaja',
        'f2_pernah_ke_posyandu_remaja',
        'f3_remaja_merokok',
        'f3_lama_merokok',
        'f4_masalah_reproduksi',
        'f4_keterangan',
        'f5_sikap_masalah',
        'f5_sikap_lainnya',
        'g1_ada_posyandu_lansia',
        'g2_manfaatkan_posyandu_lansia',
        'g3_penyakit_lansia',
        'g4_masalah_kesehatan_lainnya',
    ];

    protected $casts = [
        'c1_keluhan_sakit' => 'array',
        'd1_sumber_air_bersih' => 'array',
        'd2_kualitas_air_bersih' => 'array',
        'g3_penyakit_lansia' => 'array',
    ];

    public function keluarga(): BelongsTo
    {
        return $this->belongsTo(Keluarga::class, 'id_keluarga');
    }
}
