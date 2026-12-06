<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\KeluargaResource;
use App\Models\AnggotaKeluarga;
use App\Models\Keluarga;
use App\Models\KesehatanLingkungan;
use App\Models\KuesionerSmd;
use App\Models\Pengguna;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DasborController extends Controller
{
    public function ringkasan(Request $request): JsonResponse
    {
        $pengguna = $request->user();
        $queryKeluarga = Keluarga::query();

        if ($pengguna->isKader()) {
            $queryKeluarga->where('id_kader', $pengguna->id);
        }

        $keluargaIds = (clone $queryKeluarga)->pluck('id');

        $totalKeluarga = $keluargaIds->count();

        $totalAnggota = AnggotaKeluarga::whereIn('id_keluarga', $keluargaIds)->count();
        $jumlahLakiLaki = AnggotaKeluarga::whereIn('id_keluarga', $keluargaIds)->where('jenis_kelamin', 'L')->count();
        $jumlahPerempuan = AnggotaKeluarga::whereIn('id_keluarga', $keluargaIds)->where('jenis_kelamin', 'P')->count();
        $jumlahBalita = AnggotaKeluarga::whereIn('id_keluarga', $keluargaIds)->where('status_balita', true)->count();
        $jumlahIbuHamil = AnggotaKeluarga::whereIn('id_keluarga', $keluargaIds)->where('status_hamil', true)->count();
        $jumlahLansia = AnggotaKeluarga::whereIn('id_keluarga', $keluargaIds)->where('status_lansia', true)->count();

        $smdTanpaJamban = KuesionerSmd::whereIn('id_keluarga', $keluargaIds)->where('d3_jamban_keluarga', 'tidak')->count();
        $rumahTanpaJamban = $smdTanpaJamban > 0
            ? $smdTanpaJamban
            : KesehatanLingkungan::whereIn('id_keluarga', $keluargaIds)->where('ketersediaan_jamban', false)->count();
        $rumahDenganPerokok = KesehatanLingkungan::whereIn('id_keluarga', $keluargaIds)->where('ada_perokok_dalam_rumah', true)->count();

        $pendataanTerbaru = (clone $queryKeluarga)
            ->with(['kader'])
            ->withCount('anggotaKeluarga')
            ->orderByDesc('dibuat_pada')
            ->limit(5)
            ->get();

        $dataTambahanPuskesmas = [];
        if ($pengguna->isPetugasPuskesmas()) {
            $kkPerDesa = Keluarga::query()
                ->selectRaw('desa_kelurahan, COUNT(*) as jumlah_kk')
                ->groupBy('desa_kelurahan')
                ->orderByDesc('jumlah_kk')
                ->orderBy('desa_kelurahan')
                ->get();

            $jiwaPerDesa = Keluarga::query()
                ->join('anggota_keluarga', 'anggota_keluarga.id_keluarga', '=', 'keluarga.id')
                ->selectRaw("
                    keluarga.desa_kelurahan,
                    COUNT(anggota_keluarga.id) as jumlah_jiwa,
                    SUM(CASE WHEN anggota_keluarga.jenis_kelamin = 'L' THEN 1 ELSE 0 END) as jumlah_laki_laki,
                    SUM(CASE WHEN anggota_keluarga.jenis_kelamin = 'P' THEN 1 ELSE 0 END) as jumlah_perempuan
                ")
                ->groupBy('keluarga.desa_kelurahan')
                ->get()
                ->keyBy('desa_kelurahan');

            $rekapPerDesa = $kkPerDesa->map(function ($baris) use ($jiwaPerDesa) {
                $jiwa = $jiwaPerDesa->get($baris->desa_kelurahan);
                $jumlahKk = (int) $baris->jumlah_kk;

                return [
                    'desa_kelurahan' => $baris->desa_kelurahan,
                    'total' => $jumlahKk,
                    'jumlah_kk' => $jumlahKk,
                    'jumlah_jiwa' => (int) ($jiwa->jumlah_jiwa ?? 0),
                    'jumlah_laki_laki' => (int) ($jiwa->jumlah_laki_laki ?? 0),
                    'jumlah_perempuan' => (int) ($jiwa->jumlah_perempuan ?? 0),
                ];
            })->values();

            $dataTambahanPuskesmas = [
                'total_kader_aktif' => Pengguna::where('peran', Pengguna::PERAN_KADER)->where('status_aktif', true)->count(),
                'rekap_per_desa' => $rekapPerDesa,
                'rekap_per_kader' => Pengguna::where('peran', Pengguna::PERAN_KADER)
                    ->withCount('keluargaDidata')
                    ->orderByDesc('keluarga_didata_count')
                    ->limit(10)
                    ->get()
                    ->map(fn ($kader) => [
                        'id' => $kader->id,
                        'nama_lengkap' => $kader->nama_lengkap,
                        'wilayah_tugas' => $kader->wilayah_tugas,
                        'jumlah_keluarga' => $kader->keluarga_didata_count,
                    ]),
            ];
        }

        return response()->json([
            'statistik' => [
                'total_keluarga' => $totalKeluarga,
                'total_anggota' => $totalAnggota,
                'jumlah_laki_laki' => $jumlahLakiLaki,
                'jumlah_perempuan' => $jumlahPerempuan,
                'jumlah_balita' => $jumlahBalita,
                'jumlah_ibu_hamil' => $jumlahIbuHamil,
                'jumlah_lansia' => $jumlahLansia,
                'rumah_tanpa_jamban' => $rumahTanpaJamban,
                'rumah_dengan_perokok' => $rumahDenganPerokok,
            ],
            'pendataan_terbaru' => KeluargaResource::collection($pendataanTerbaru),
            ...$dataTambahanPuskesmas,
        ]);
    }
}
