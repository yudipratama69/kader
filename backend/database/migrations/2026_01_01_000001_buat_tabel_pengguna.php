<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pengguna', function (Blueprint $table) {
            $table->id();
            $table->string('nama_lengkap', 150);
            $table->string('email', 150)->unique();
            $table->string('kata_sandi')->nullable();
            $table->string('google_id', 120)->nullable()->unique();
            $table->string('foto_profil')->nullable();
            $table->string('no_hp', 25)->nullable();
            $table->string('peran', 30)->index(); // kader | petugas_puskesmas
            $table->string('wilayah_tugas', 150)->nullable();
            $table->boolean('status_aktif')->default(true);
            $table->timestamp('email_terverifikasi_pada')->nullable();
            $table->string('token_ingat', 100)->nullable();
            $table->timestamp('dibuat_pada')->nullable();
            $table->timestamp('diperbarui_pada')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pengguna');
    }
};
