<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('keluarga', function (Blueprint $table) {
            if (! Schema::hasColumn('keluarga', 'nama_posyandu')) {
                $table->string('nama_posyandu', 150)->nullable()->after('no_urut');
            }
        });

        DB::table('keluarga')
            ->whereNull('nama_posyandu')
            ->get(['id', 'id_kader'])
            ->each(function ($baris) {
                $kader = DB::table('pengguna')->find($baris->id_kader);
                DB::table('keluarga')
                    ->where('id', $baris->id)
                    ->update([
                        'nama_posyandu' => $kader?->wilayah_tugas ?: 'Posyandu',
                    ]);
            });
    }

    public function down(): void
    {
        Schema::table('keluarga', function (Blueprint $table) {
            if (Schema::hasColumn('keluarga', 'nama_posyandu')) {
                $table->dropColumn('nama_posyandu');
            }
        });
    }
};
