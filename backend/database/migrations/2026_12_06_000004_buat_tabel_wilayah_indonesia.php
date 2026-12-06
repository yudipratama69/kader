<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('wilayah_indonesia', function (Blueprint $table) {
            $table->string('kode', 13)->primary();
            $table->unsignedTinyInteger('tingkat')->index();
            $table->string('kode_induk', 13)->nullable()->index();
            $table->string('nama', 100)->index();
            $table->string('provinsi', 80)->nullable()->index();
            $table->string('kabupaten_kota', 100)->nullable()->index();
            $table->string('kecamatan', 100)->nullable()->index();

            $table->index(['tingkat', 'kode_induk'], 'wilayah_indonesia_tingkat_induk_idx');
            $table->index(['tingkat', 'kabupaten_kota', 'kecamatan'], 'wilayah_indonesia_hirarki_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('wilayah_indonesia');
    }
};
