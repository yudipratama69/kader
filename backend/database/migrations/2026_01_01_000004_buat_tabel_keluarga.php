<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('keluarga', function (Blueprint $table) {
            $table->id();
            $table->foreignId('id_kader')->constrained('pengguna')->restrictOnDelete();
            $table->string('nomor_kk', 16)->unique();
            $table->string('nama_kepala_keluarga', 150);
            $table->text('alamat_lengkap');
            $table->string('rt', 5);
            $table->string('rw', 5);
            $table->string('dusun_lingkungan', 100)->nullable();
            $table->string('desa_kelurahan', 100)->index();
            $table->string('kecamatan', 100)->index();
            $table->string('kabupaten_kota', 100)->nullable();
            $table->string('kode_pos', 10)->nullable();
            $table->string('no_hp_keluarga', 25)->nullable();
            $table->decimal('koordinat_lat', 10, 7)->nullable();
            $table->decimal('koordinat_lng', 10, 7)->nullable();
            $table->string('status_ekonomi', 30)->default('mampu');
            $table->string('kepemilikan_jkn', 30)->default('semua_terdaftar');
            $table->date('tanggal_pendataan')->index();
            $table->string('status_verifikasi', 30)->default('menunggu_verifikasi')->index();
            $table->text('catatan_kader')->nullable();
            $table->text('catatan_petugas')->nullable();
            $table->foreignId('id_petugas_verifikator')->nullable()->constrained('pengguna')->nullOnDelete();
            $table->timestamp('diverifikasi_pada')->nullable();
            $table->timestamp('dibuat_pada')->nullable();
            $table->timestamp('diperbarui_pada')->nullable();
            $table->timestamp('dihapus_pada')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('keluarga');
    }
};
