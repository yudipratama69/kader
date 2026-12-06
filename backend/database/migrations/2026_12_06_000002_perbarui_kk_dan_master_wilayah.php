<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('keluarga', function (Blueprint $table) {
            $table->date('tanggal_lahir_kepala')->nullable()->after('nama_kepala_keluarga');
            $table->unsignedSmallInteger('umur_kepala')->nullable()->after('tanggal_lahir_kepala');
            $table->string('jenis_kelamin_kepala', 1)->nullable()->after('umur_kepala');
            $table->string('agama_kepala', 30)->nullable()->after('jenis_kelamin_kepala');
            $table->string('pendidikan_kepala', 60)->nullable()->after('agama_kepala');
            $table->string('pekerjaan_kepala', 80)->nullable()->after('pendidikan_kepala');
            $table->string('email_kepala', 150)->nullable()->after('no_hp_keluarga');

            if (Schema::hasColumns('keluarga', ['koordinat_lat', 'koordinat_lng'])) {
                $table->dropColumn(['koordinat_lat', 'koordinat_lng']);
            }
        });

        Schema::create('master_wilayah', function (Blueprint $table) {
            $table->id();
            $table->string('kode_pos', 10)->index();
            $table->string('dusun_lingkungan', 100)->index();
            $table->string('desa_kelurahan', 100)->index();
            $table->string('kecamatan', 100)->index();
            $table->string('kabupaten_kota', 100)->index();
            $table->string('provinsi', 100)->default('Jawa Barat');
            $table->boolean('status_aktif')->default(true);
            $table->timestamp('dibuat_pada')->nullable();
            $table->timestamp('diperbarui_pada')->nullable();

            $table->unique(
                ['kode_pos', 'dusun_lingkungan', 'desa_kelurahan', 'kecamatan', 'kabupaten_kota'],
                'master_wilayah_unik'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('master_wilayah');

        Schema::table('keluarga', function (Blueprint $table) {
            $table->decimal('koordinat_lat', 10, 7)->nullable()->after('no_hp_keluarga');
            $table->decimal('koordinat_lng', 10, 7)->nullable()->after('koordinat_lat');

            $table->dropColumn([
                'tanggal_lahir_kepala',
                'umur_kepala',
                'jenis_kelamin_kepala',
                'agama_kepala',
                'pendidikan_kepala',
                'pekerjaan_kepala',
                'email_kepala',
            ]);
        });
    }
};
