<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $kolomDihapus = array_values(array_filter([
            'b9_imunisasi_lengkap_bawah_10_bln',
            'b9_alasan',
            'e1_merokok',
            'e1_lokasi_merokok',
            'f6_penyuluhan_sekolah',
            'f6_topik',
        ], fn (string $kolom) => Schema::hasColumn('kuesioner_smd', $kolom)));

        if ($kolomDihapus !== []) {
            Schema::table('kuesioner_smd', function (Blueprint $table) use ($kolomDihapus) {
                $table->dropColumn($kolomDihapus);
            });
        }
    }

    public function down(): void
    {
        Schema::table('kuesioner_smd', function (Blueprint $table) {
            if (! Schema::hasColumn('kuesioner_smd', 'b9_imunisasi_lengkap_bawah_10_bln')) {
                $table->string('b9_imunisasi_lengkap_bawah_10_bln', 15)->nullable()->after('b8_alasan');
            }
            if (! Schema::hasColumn('kuesioner_smd', 'b9_alasan')) {
                $table->string('b9_alasan', 200)->nullable()->after('b9_imunisasi_lengkap_bawah_10_bln');
            }
            if (! Schema::hasColumn('kuesioner_smd', 'e1_merokok')) {
                $table->string('e1_merokok', 15)->nullable()->after('d8_alasan_tidak');
            }
            if (! Schema::hasColumn('kuesioner_smd', 'e1_lokasi_merokok')) {
                $table->string('e1_lokasi_merokok', 30)->nullable()->after('e1_merokok');
            }
            if (! Schema::hasColumn('kuesioner_smd', 'f6_penyuluhan_sekolah')) {
                $table->string('f6_penyuluhan_sekolah', 15)->nullable()->after('f5_sikap_lainnya');
            }
            if (! Schema::hasColumn('kuesioner_smd', 'f6_topik')) {
                $table->string('f6_topik', 200)->nullable()->after('f6_penyuluhan_sekolah');
            }
        });
    }
};
