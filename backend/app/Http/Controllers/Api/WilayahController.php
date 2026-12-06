<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MasterWilayah;
use App\Models\WilayahIndonesia;
use Database\Seeders\MasterWilayahSeeder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WilayahController extends Controller
{
    private function pastikanMasterDusunTerisi(): void
    {
        if (MasterWilayah::count() === 0) {
            (new MasterWilayahSeeder())->run();
        }
    }

    public function index(Request $request): JsonResponse
    {
        $this->pastikanMasterDusunTerisi();

        $query = MasterWilayah::query()
            ->where('status_aktif', true)
            ->orderBy('kabupaten_kota')
            ->orderBy('kecamatan')
            ->orderBy('desa_kelurahan')
            ->orderBy('dusun_lingkungan');

        if ($kabupaten = trim((string) $request->input('kabupaten_kota', ''))) {
            $query->where('kabupaten_kota', $kabupaten);
        }

        if ($kecamatan = trim((string) $request->input('kecamatan', ''))) {
            $query->where('kecamatan', $kecamatan);
        }

        if ($desa = trim((string) $request->input('desa_kelurahan', ''))) {
            $query->where('desa_kelurahan', $desa);
        }

        $daftar = $query->get([
            'id',
            'dusun_lingkungan',
            'desa_kelurahan',
            'kecamatan',
            'kabupaten_kota',
            'provinsi',
        ]);

        return response()->json([
            'data' => $daftar,
        ]);
    }

    public function kabupaten(Request $request): JsonResponse
    {
        $cari = trim((string) $request->input('cari', ''));

        $query = WilayahIndonesia::query()
            ->where('tingkat', 2)
            ->orderBy('nama');

        if ($cari !== '') {
            $pola = '%' . mb_strtolower($cari) . '%';
            $query->where(function ($sub) use ($pola) {
                $sub->whereRaw('LOWER(nama) LIKE ?', [$pola])
                    ->orWhereRaw('LOWER(COALESCE(provinsi, \'\')) LIKE ?', [$pola]);
            });
        }

        $hasil = $query->get(['kode', 'nama', 'provinsi']);

        if ($hasil->isEmpty() && WilayahIndonesia::count() === 0) {
            $this->pastikanMasterDusunTerisi();
            $hasil = MasterWilayah::query()
                ->select('kabupaten_kota as nama', 'provinsi')
                ->distinct()
                ->orderBy('kabupaten_kota')
                ->get()
                ->map(fn ($row) => ['kode' => $row->nama, 'nama' => $row->nama, 'provinsi' => $row->provinsi]);
        }

        return response()->json(['data' => $hasil]);
    }

    public function kecamatan(Request $request): JsonResponse
    {
        $kodeKabupaten = trim((string) $request->input('kode_kabupaten', ''));
        $kabupatenKota = trim((string) $request->input('kabupaten_kota', ''));
        $cari = trim((string) $request->input('cari', ''));

        $query = WilayahIndonesia::query()
            ->where('tingkat', 3)
            ->orderBy('nama');

        if ($kodeKabupaten !== '') {
            $query->where('kode_induk', $kodeKabupaten);
        } elseif ($kabupatenKota !== '') {
            $query->whereRaw('LOWER(kabupaten_kota) = ?', [mb_strtolower($kabupatenKota)]);
        } else {
            return response()->json(['data' => []]);
        }

        if ($cari !== '') {
            $query->whereRaw('LOWER(nama) LIKE ?', ['%' . mb_strtolower($cari) . '%']);
        }

        $daftar = $query->get(['kode', 'kode_induk', 'nama', 'kabupaten_kota', 'provinsi'])->toArray();

        // Gabungkan kecamatan khusus dari master_wilayah bila belum ada di data Kemendagri (mis. wilayah seeder awal)
        if ($kabupatenKota !== '') {
            $this->pastikanMasterDusunTerisi();
            $namaSudahAda = array_flip(array_map(fn ($item) => mb_strtolower($item['nama']), $daftar));
            $masterQuery = MasterWilayah::query()
                ->whereRaw('LOWER(kabupaten_kota) = ?', [mb_strtolower($kabupatenKota)])
                ->select('kecamatan', 'kabupaten_kota', 'provinsi')
                ->distinct();
            if ($cari !== '') {
                $masterQuery->whereRaw('LOWER(kecamatan) LIKE ?', ['%' . mb_strtolower($cari) . '%']);
            }
            foreach ($masterQuery->get() as $m) {
                if (! isset($namaSudahAda[mb_strtolower($m->kecamatan)])) {
                    $daftar[] = [
                        'kode' => $m->kecamatan,
                        'kode_induk' => $kodeKabupaten !== '' ? $kodeKabupaten : $m->kabupaten_kota,
                        'nama' => $m->kecamatan,
                        'kabupaten_kota' => $m->kabupaten_kota,
                        'provinsi' => $m->provinsi,
                    ];
                }
            }
            usort($daftar, fn ($a, $b) => strcasecmp($a['nama'], $b['nama']));
        }

        return response()->json(['data' => array_values($daftar)]);
    }

    public function desa(Request $request): JsonResponse
    {
        $kodeKecamatan = trim((string) $request->input('kode_kecamatan', ''));
        $kabupatenKota = trim((string) $request->input('kabupaten_kota', ''));
        $kecamatan = trim((string) $request->input('kecamatan', ''));
        $cari = trim((string) $request->input('cari', ''));

        $query = WilayahIndonesia::query()
            ->where('tingkat', 4)
            ->orderBy('nama');

        if ($kodeKecamatan !== '' && str_contains($kodeKecamatan, '.')) {
            $query->where('kode_induk', $kodeKecamatan);
        } elseif ($kabupatenKota !== '' && $kecamatan !== '') {
            $query->whereRaw('LOWER(kabupaten_kota) = ?', [mb_strtolower($kabupatenKota)])
                ->whereRaw('LOWER(kecamatan) = ?', [mb_strtolower($kecamatan)]);
        } else {
            return response()->json(['data' => []]);
        }

        if ($cari !== '') {
            $query->whereRaw('LOWER(nama) LIKE ?', ['%' . mb_strtolower($cari) . '%']);
        }

        $daftar = $query->get(['kode', 'kode_induk', 'nama', 'kecamatan', 'kabupaten_kota'])->toArray();

        if ($kabupatenKota !== '' && $kecamatan !== '') {
            $this->pastikanMasterDusunTerisi();
            $namaSudahAda = array_flip(array_map(fn ($item) => mb_strtolower($item['nama']), $daftar));
            $masterQuery = MasterWilayah::query()
                ->whereRaw('LOWER(kabupaten_kota) = ?', [mb_strtolower($kabupatenKota)])
                ->whereRaw('LOWER(kecamatan) = ?', [mb_strtolower($kecamatan)])
                ->select('desa_kelurahan', 'kecamatan', 'kabupaten_kota')
                ->distinct();
            if ($cari !== '') {
                $masterQuery->whereRaw('LOWER(desa_kelurahan) LIKE ?', ['%' . mb_strtolower($cari) . '%']);
            }
            foreach ($masterQuery->get() as $m) {
                if (! isset($namaSudahAda[mb_strtolower($m->desa_kelurahan)])) {
                    $daftar[] = [
                        'kode' => $m->desa_kelurahan,
                        'kode_induk' => $kodeKecamatan !== '' ? $kodeKecamatan : $m->kecamatan,
                        'nama' => $m->desa_kelurahan,
                        'kecamatan' => $m->kecamatan,
                        'kabupaten_kota' => $m->kabupaten_kota,
                    ];
                }
            }
            usort($daftar, fn ($a, $b) => strcasecmp($a['nama'], $b['nama']));
        }

        return response()->json(['data' => array_values($daftar)]);
    }

    public function dusun(Request $request): JsonResponse
    {
        $kabupatenKota = trim((string) $request->input('kabupaten_kota', ''));
        $kecamatan = trim((string) $request->input('kecamatan', ''));
        $desa = trim((string) $request->input('desa_kelurahan', ''));
        $cari = trim((string) $request->input('cari', ''));

        $this->pastikanMasterDusunTerisi();

        $daftar = collect();
        if ($kabupatenKota !== '' && $kecamatan !== '' && $desa !== '') {
            $q = MasterWilayah::query()
                ->whereRaw('LOWER(kabupaten_kota) = ?', [mb_strtolower($kabupatenKota)])
                ->whereRaw('LOWER(kecamatan) = ?', [mb_strtolower($kecamatan)])
                ->whereRaw('LOWER(desa_kelurahan) = ?', [mb_strtolower($desa)])
                ->orderBy('dusun_lingkungan');

            if ($cari !== '') {
                $q->whereRaw('LOWER(dusun_lingkungan) LIKE ?', ['%' . mb_strtolower($cari) . '%']);
            }
            $daftar = $q->pluck('dusun_lingkungan');
        }

        // Untuk desa di luar wilayah terpetakan lokal, sediakan opsi Dusun/Blok standar
        if ($daftar->isEmpty() && $desa !== '') {
            $bawaan = collect([
                "Dusun {$desa}",
                'Dusun Krajan',
                'Dusun Tengah',
                'Dusun Utara',
                'Dusun Selatan',
                'Dusun Timur',
                'Dusun Barat',
            ]);
            if ($cari !== '') {
                $qLower = mb_strtolower($cari);
                $bawaan = $bawaan->filter(fn ($item) => str_contains(mb_strtolower($item), $qLower));
            }
            $daftar = $bawaan->values();
        }

        return response()->json([
            'data' => $daftar->map(fn ($nama) => ['nama' => $nama])->values(),
        ]);
    }
}
