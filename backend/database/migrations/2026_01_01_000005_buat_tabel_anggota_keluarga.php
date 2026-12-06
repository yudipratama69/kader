<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('anggota_keluarga', function (Blueprint $table) {
            $table->id();
            $table->foreignId('id_keluarga')->constrained('keluarga')->cascadeOnDelete();
            $table->string('nik', 16)->nullable()->index();
            $table->string('nama_lengkap', 150);
            $table->string('hubungan_keluarga', 40);
            $table->string('jenis_kelamin', 1); // L | P
            $table->string('tempat_lahir', 100)->nullable();
            $table->date('tanggal_lahir');
            $table->string('golongan_darah', 15)->default('tidak_tahu');
            $table->string('status_perkawinan', 30)->default('belum_kawin');
            $table->string('pendidikan_terakhir', 60)->nullable();
            $table->string('pekerjaan', 80)->nullable();
            $table->boolean('kepemilikan_bpjs')->default(false);
            $table->string('nomor_bpjs', 25)->nullable();
            $table->boolean('status_hamil')->default(false);
            $table->boolean('status_balita')->default(false);
            $table->boolean('status_lansia')->default(false);
            $table->text('riwayat_penyakit')->nullable();
            $table->string('status_vaksin_imunisasi', 100)->nullable();
            $table->timestamp('dibuat_pada')->nullable();
            $table->timestamp('diperbarui_pada')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('anggota_keluarga');
    }
};
