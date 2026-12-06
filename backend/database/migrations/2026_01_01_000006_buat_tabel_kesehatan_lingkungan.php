<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('kesehatan_lingkungan', function (Blueprint $table) {
            $table->id();
            $table->foreignId('id_keluarga')->unique()->constrained('keluarga')->cascadeOnDelete();
            $table->string('sumber_air_bersih', 40)->default('pdam');
            $table->boolean('akses_air_layak')->default(true);
            $table->boolean('ketersediaan_jamban')->default(true);
            $table->string('jenis_jamban', 40)->default('leher_angsa');
            $table->string('pembuangan_limbah', 40)->default('septik_tank');
            $table->string('pengelolaan_sampah', 40)->default('diangkut_petugas');
            $table->string('kondisi_ventilasi', 20)->default('baik');
            $table->string('kondisi_lantai', 30)->default('keramik_semen');
            $table->boolean('ada_perokok_dalam_rumah')->default(false);
            $table->text('catatan_lingkungan')->nullable();
            $table->timestamp('dibuat_pada')->nullable();
            $table->timestamp('diperbarui_pada')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('kesehatan_lingkungan');
    }
};
