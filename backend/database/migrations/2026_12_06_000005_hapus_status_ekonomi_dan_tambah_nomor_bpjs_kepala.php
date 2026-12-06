<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('keluarga', function (Blueprint $table) {
            $table->string('nomor_bpjs_kepala', 25)->nullable()->after('kepemilikan_jkn');

            if (Schema::hasColumn('keluarga', 'status_ekonomi')) {
                $table->dropColumn('status_ekonomi');
            }
        });
    }

    public function down(): void
    {
        Schema::table('keluarga', function (Blueprint $table) {
            $table->string('status_ekonomi', 30)->default('mampu')->after('no_hp_keluarga');

            if (Schema::hasColumn('keluarga', 'nomor_bpjs_kepala')) {
                $table->dropColumn('nomor_bpjs_kepala');
            }
        });
    }
};
