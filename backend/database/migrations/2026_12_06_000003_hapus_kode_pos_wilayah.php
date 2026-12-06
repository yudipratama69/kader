<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('keluarga', 'kode_pos')) {
            Schema::table('keluarga', function (Blueprint $table) {
                $table->dropColumn('kode_pos');
            });
        }

        if (Schema::hasTable('master_wilayah')) {
            Schema::table('master_wilayah', function (Blueprint $table) {
                if (Schema::hasColumn('master_wilayah', 'kode_pos')) {
                    $table->dropUnique('master_wilayah_unik');
                    $table->dropIndex(['kode_pos']);
                    $table->dropColumn('kode_pos');
                }
            });

            Schema::table('master_wilayah', function (Blueprint $table) {
                $table->unique(
                    ['dusun_lingkungan', 'desa_kelurahan', 'kecamatan', 'kabupaten_kota'],
                    'master_wilayah_hirarki_unik'
                );
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('master_wilayah')) {
            Schema::table('master_wilayah', function (Blueprint $table) {
                $table->dropUnique('master_wilayah_hirarki_unik');
                $table->string('kode_pos', 10)->default('')->index()->after('id');
            });

            Schema::table('master_wilayah', function (Blueprint $table) {
                $table->unique(
                    ['kode_pos', 'dusun_lingkungan', 'desa_kelurahan', 'kecamatan', 'kabupaten_kota'],
                    'master_wilayah_unik'
                );
            });
        }

        if (! Schema::hasColumn('keluarga', 'kode_pos')) {
            Schema::table('keluarga', function (Blueprint $table) {
                $table->string('kode_pos', 10)->nullable()->after('kabupaten_kota');
            });
        }
    }
};
