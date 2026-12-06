<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('riwayat_verifikasi', function (Blueprint $table) {
            $table->id();
            $table->foreignId('id_keluarga')->constrained('keluarga')->cascadeOnDelete();
            $table->foreignId('id_pengguna')->constrained('pengguna')->restrictOnDelete();
            $table->string('aksi', 30); // dibuat | diperbarui | diverifikasi | perlu_perbaikan
            $table->string('status_sebelumnya', 30)->nullable();
            $table->string('status_sesudahnya', 30);
            $table->text('catatan')->nullable();
            $table->timestamp('dibuat_pada')->nullable();
            $table->timestamp('diperbarui_pada')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('riwayat_verifikasi');
    }
};
