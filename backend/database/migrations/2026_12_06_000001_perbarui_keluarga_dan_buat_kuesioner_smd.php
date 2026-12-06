<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('keluarga', function (Blueprint $table) {
            if (! Schema::hasColumn('keluarga', 'no_urut')) {
                $table->string('no_urut', 20)->nullable()->after('nomor_kk');
            }
        });

        Schema::table('anggota_keluarga', function (Blueprint $table) {
            if (! Schema::hasColumn('anggota_keluarga', 'agama')) {
                $table->string('agama', 30)->nullable()->after('tanggal_lahir');
            }
        });

        Schema::create('kuesioner_smd', function (Blueprint $table) {
            $table->id();
            $table->foreignId('id_keluarga')->unique()->constrained('keluarga')->cascadeOnDelete();

            // A. Akses Pelayanan dan Pembiayaan Kesehatan
            $table->string('a1_tempat_berobat', 40)->nullable();
            $table->string('a1_tempat_berobat_lainnya', 150)->nullable();
            $table->string('a2_jaminan_kesehatan', 40)->nullable();

            // B. Kesehatan Ibu dan Anak, KB, Gizi dan Imunisasi
            $table->string('b1_ada_bumil_balita', 40)->nullable();
            $table->string('b2_rencana_tempat_melahirkan', 40)->nullable();
            $table->string('b3_periksa_kehamilan_6_kali', 15)->nullable();
            $table->string('b4_tempat_persalinan_terakhir', 40)->nullable();
            $table->string('b5_konsumsi_ttd', 15)->nullable();
            $table->string('b6_gangguan_kehamilan', 15)->nullable();
            $table->string('b6_gangguan_kehamilan_ket', 200)->nullable();

            $table->string('b7a_kematian_bayi', 15)->nullable();
            $table->string('b7a_penyebab', 200)->nullable();
            $table->string('b7b_kematian_balita', 15)->nullable();
            $table->string('b7b_penyebab', 200)->nullable();
            $table->string('b7c_kematian_ibu_hamil', 15)->nullable();
            $table->string('b7c_penyebab', 200)->nullable();
            $table->string('b7d_kematian_ibu_melahirkan', 15)->nullable();
            $table->string('b7d_penyebab', 200)->nullable();
            $table->string('b7e_kematian_usia_produktif', 15)->nullable();
            $table->string('b7e_penyebab', 200)->nullable();

            $table->string('b8_imunisasi_lengkap_atas_10_bln', 15)->nullable();
            $table->string('b8_alasan', 200)->nullable();
            $table->string('b9_imunisasi_lengkap_bawah_10_bln', 15)->nullable();
            $table->string('b9_alasan', 200)->nullable();
            $table->string('b10_timbang_posyandu_8_kali', 15)->nullable();
            $table->string('b10_alasan', 200)->nullable();
            $table->string('b11_balita_gizi_kurang', 15)->nullable();
            $table->string('b11_tindakan', 200)->nullable();
            $table->string('b12_asi_eksklusif', 15)->nullable();
            $table->string('b12_alasan', 200)->nullable();
            $table->string('b13_usia_mpasi', 30)->nullable();
            $table->string('b14_vitamin_a', 15)->nullable();
            $table->string('b15_alat_kontrasepsi', 15)->nullable();
            $table->string('b15_jenis_kb', 150)->nullable();
            $table->string('b15_alasan_tidak_kb', 200)->nullable();
            $table->string('b16_menu_seimbang', 15)->nullable();
            $table->string('b16_alasan', 200)->nullable();
            $table->string('b17_garam_beriodium', 15)->nullable();
            $table->string('b17_alasan', 200)->nullable();

            // C. Surveilans
            $table->jsonb('c1_keluhan_sakit')->nullable();
            $table->string('c1_sakit_lainnya', 150)->nullable();
            $table->string('c2_pengobatan_tbc', 30)->nullable();
            $table->string('c3_hipertensi_diabetes', 40)->nullable();
            $table->string('c4_minum_obat_teratur', 15)->nullable();

            // D. Rumah dan Lingkungan
            $table->jsonb('d1_sumber_air_bersih')->nullable();
            $table->string('d1_sumber_air_lainnya', 150)->nullable();
            $table->jsonb('d2_kualitas_air_bersih')->nullable();
            $table->string('d2_kualitas_air_lainnya', 150)->nullable();
            $table->string('d3_jamban_keluarga', 15)->nullable();
            $table->string('d4_aliran_jamban', 30)->nullable();
            $table->string('d5_pembuangan_limbah', 40)->nullable();
            $table->string('d6_pembuangan_sampah', 30)->nullable();
            $table->string('d7_kandang_ternak', 15)->nullable();
            $table->string('d7_posisi_kandang', 25)->nullable();
            $table->string('d8_toga_p3k', 30)->nullable();
            $table->string('d8_alasan_tidak', 200)->nullable();

            // E. Perilaku Anggota Keluarga
            $table->string('e1_merokok', 15)->nullable();
            $table->string('e1_lokasi_merokok', 30)->nullable();
            $table->string('e2_cuci_tangan_sebelum_makan', 15)->nullable();
            $table->string('e3_bab_di_jamban', 15)->nullable();
            $table->string('e4_cuci_tangan_setelah_bab', 15)->nullable();
            $table->string('e5_pemberantasan_sarang_nyamuk', 15)->nullable();
            $table->string('e6_aktivitas_fisik_30_menit', 25)->nullable();
            $table->string('e7_konsumsi_buah_seminggu', 25)->nullable();

            // F. Kesehatan Remaja
            $table->string('f1_tahu_posyandu_remaja', 15)->nullable();
            $table->string('f2_pernah_ke_posyandu_remaja', 15)->nullable();
            $table->string('f3_remaja_merokok', 15)->nullable();
            $table->string('f3_lama_merokok', 100)->nullable();
            $table->string('f4_masalah_reproduksi', 15)->nullable();
            $table->string('f4_keterangan', 200)->nullable();
            $table->string('f5_sikap_masalah', 35)->nullable();
            $table->string('f5_sikap_lainnya', 150)->nullable();
            $table->string('f6_penyuluhan_sekolah', 15)->nullable();
            $table->string('f6_topik', 200)->nullable();

            // G. Kesehatan Lansia
            $table->string('g1_ada_posyandu_lansia', 15)->nullable();
            $table->string('g2_manfaatkan_posyandu_lansia', 15)->nullable();
            $table->jsonb('g3_penyakit_lansia')->nullable();
            $table->text('g4_masalah_kesehatan_lainnya')->nullable();

            $table->timestamp('dibuat_pada')->nullable();
            $table->timestamp('diperbarui_pada')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('kuesioner_smd');

        Schema::table('anggota_keluarga', function (Blueprint $table) {
            if (Schema::hasColumn('anggota_keluarga', 'agama')) {
                $table->dropColumn('agama');
            }
        });

        Schema::table('keluarga', function (Blueprint $table) {
            if (Schema::hasColumn('keluarga', 'no_urut')) {
                $table->dropColumn('no_urut');
            }
        });
    }
};
