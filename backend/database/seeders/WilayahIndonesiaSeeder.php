<?php

namespace Database\Seeders;

use App\Models\WilayahIndonesia;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class WilayahIndonesiaSeeder extends Seeder
{
    public function run(): void
    {
        if (WilayahIndonesia::count() >= 90000) {
            return;
        }

        $gzPath = database_path('data/wilayah_indonesia.csv.gz');
        if (! file_exists($gzPath)) {
            throw new \RuntimeException("Dataset wilayah Indonesia tidak ditemukan di: {$gzPath}");
        }

        $gz = gzopen($gzPath, 'rb');
        if ($gz === false) {
            throw new \RuntimeException("Gagal membaca dataset wilayah: {$gzPath}");
        }

        DB::table('wilayah_indonesia')->delete();

        // Lewati baris header CSV
        gzgets($gz);

        $batch = [];
        while (! gzeof($gz)) {
            $line = gzgets($gz);
            if ($line === false || trim($line) === '') {
                continue;
            }
            $cols = str_getcsv(trim($line));
            if (count($cols) < 7) {
                continue;
            }

            $batch[] = [
                'kode' => $cols[0],
                'tingkat' => (int) $cols[1],
                'kode_induk' => $cols[2] !== '' ? $cols[2] : null,
                'nama' => $cols[3],
                'provinsi' => $cols[4] !== '' ? $cols[4] : null,
                'kabupaten_kota' => $cols[5] !== '' ? $cols[5] : null,
                'kecamatan' => $cols[6] !== '' ? $cols[6] : null,
            ];

            if (count($batch) >= 500) {
                DB::table('wilayah_indonesia')->insertOrIgnore($batch);
                $batch = [];
            }
        }

        if (! empty($batch)) {
            DB::table('wilayah_indonesia')->insertOrIgnore($batch);
        }

        gzclose($gz);
    }
}
