<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\SimpanKeluargaRequest;
use App\Http\Resources\KeluargaResource;
use App\Models\Keluarga;
use App\Models\Pengguna;
use App\Services\KeluargaService;
use App\Services\LaporanExcelService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class KeluargaController extends Controller
{
    public function __construct(
        private readonly KeluargaService $keluargaService,
        private readonly LaporanExcelService $laporanExcelService
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        $pengguna = $request->user();
        $query = $this->bangunQueryDaftar($request, $pengguna);

        $perHalaman = min(max((int) $request->integer('per_halaman', 15), 1), 100);
        $hasil = $query->orderByDesc('tanggal_pendataan')
            ->orderByDesc('id')
            ->paginate($perHalaman);

        $daftarDesa = Keluarga::query()
            ->when($pengguna->isKader(), fn ($q) => $q->where('id_kader', $pengguna->id))
            ->select('desa_kelurahan')
            ->distinct()
            ->orderBy('desa_kelurahan')
            ->pluck('desa_kelurahan');

        $daftarKader = $pengguna->isPetugasPuskesmas()
            ? Pengguna::where('peran', Pengguna::PERAN_KADER)
                ->select('id', 'nama_lengkap', 'wilayah_tugas')
                ->orderBy('nama_lengkap')
                ->get()
            : collect();

        return response()->json([
            'data' => KeluargaResource::collection($hasil->items()),
            'meta' => [
                'halaman_sekarang' => $hasil->currentPage(),
                'halaman_terakhir' => $hasil->lastPage(),
                'per_halaman' => $hasil->perPage(),
                'total' => $hasil->total(),
            ],
            'filter_opsi' => [
                'desa_kelurahan' => $daftarDesa,
                'kader' => $daftarKader,
            ],
        ]);
    }

    public function store(SimpanKeluargaRequest $request): JsonResponse
    {
        $keluarga = $this->keluargaService->buatKeluarga($request->user(), $request->validated());

        return response()->json([
            'pesan' => 'Data keluarga berhasil disimpan.',
            'data' => new KeluargaResource($keluarga),
        ], 201);
    }

    public function show(Request $request, Keluarga $keluarga): JsonResponse
    {
        $pengguna = $request->user();

        if ($pengguna->isKader() && $keluarga->id_kader !== $pengguna->id) {
            return response()->json([
                'pesan' => 'Anda hanya dapat melihat data keluarga yang Anda input sendiri.',
            ], 403);
        }

        $keluarga->load([
            'kader',
            'anggotaKeluarga',
            'kesehatanLingkungan',
            'kuesionerSmd',
        ])->loadCount('anggotaKeluarga');

        return response()->json([
            'data' => new KeluargaResource($keluarga),
        ]);
    }

    public function update(SimpanKeluargaRequest $request, Keluarga $keluarga): JsonResponse
    {
        $pengguna = $request->user();

        if ($keluarga->id_kader !== $pengguna->id) {
            return response()->json([
                'pesan' => 'Anda hanya dapat mengubah data keluarga yang Anda input sendiri.',
            ], 403);
        }

        $keluargaDiperbarui = $this->keluargaService->perbaruiKeluarga($keluarga, $pengguna, $request->validated());

        return response()->json([
            'pesan' => 'Data keluarga berhasil diperbarui.',
            'data' => new KeluargaResource($keluargaDiperbarui),
        ]);
    }

    public function destroy(Request $request, Keluarga $keluarga): JsonResponse
    {
        $pengguna = $request->user();

        if ($keluarga->id_kader !== $pengguna->id) {
            return response()->json([
                'pesan' => 'Anda hanya dapat menghapus data keluarga yang Anda input sendiri.',
            ], 403);
        }

        $keluarga->delete();

        return response()->json([
            'pesan' => 'Data keluarga berhasil dihapus.',
        ]);
    }

    public function eksporExcel(Request $request): StreamedResponse
    {
        $baris = $this->bangunQueryDaftar($request, $request->user())
            ->orderBy('desa_kelurahan')
            ->orderBy('nama_posyandu')
            ->orderBy('nama_kepala_keluarga')
            ->get();

        return $this->laporanExcelService->streamDownload($baris, $request->only([
            'cari',
            'desa_kelurahan',
            'id_kader',
        ]));
    }

    public function eksporCsv(Request $request): StreamedResponse
    {
        $pengguna = $request->user();
        $baris = $this->bangunQueryDaftar($request, $pengguna)
            ->orderByDesc('tanggal_pendataan')
            ->orderByDesc('id')
            ->get();

        $namaFile = 'data-keluarga-puskesmas-'.now()->format('Ymd-His').'.csv';

        return response()->streamDownload(function () use ($baris) {
            $output = fopen('php://output', 'w');
            // UTF-8 BOM agar Excel membaca karakter Indonesia dengan benar
            fwrite($output, "\xEF\xBB\xBF");

            fputcsv($output, [
                'Nomor KK',
                'No Urut',
                'Nama Posyandu',
                'Nama Kepala Keluarga',
                'Tgl Lahir KK',
                'Umur KK',
                'Jenis Kelamin KK',
                'Agama KK',
                'Pendidikan KK',
                'Pekerjaan KK',
                'Email KK',
                'No HP',
                'Alamat',
                'RT',
                'RW',
                'Dusun/Lingkungan',
                'Desa/Kelurahan',
                'Kecamatan',
                'Kabupaten/Kota',
                'Kepemilikan BPJS/JKN',
                'Nomor BPJS KK',
                'Jumlah Anggota',
                'Tempat Berobat (A.1)',
                'Jaminan Kesehatan (A.2)',
                'Bumil/Balita (B.1)',
                'Hipertensi/DM (C.3)',
                'Jamban Keluarga (D.3)',
                'Tanggal Pendataan',
                'Nama Kader',
            ]);

            foreach ($baris as $item) {
                $smd = $item->kuesionerSmd;
                fputcsv($output, [
                    "'".$item->nomor_kk,
                    $item->no_urut ?? '-',
                    $item->nama_posyandu ?? '-',
                    $item->nama_kepala_keluarga,
                    $item->tanggal_lahir_kepala?->format('Y-m-d') ?? '-',
                    $item->umur_kepala ?? '-',
                    $item->jenis_kelamin_kepala ?? '-',
                    $item->agama_kepala ?? '-',
                    $item->pendidikan_kepala ?? '-',
                    $item->pekerjaan_kepala ?? '-',
                    $item->email_kepala ?? '-',
                    $item->no_hp_keluarga ?? '-',
                    $item->alamat_lengkap,
                    $item->rt,
                    $item->rw,
                    $item->dusun_lingkungan ?? '-',
                    $item->desa_kelurahan,
                    $item->kecamatan,
                    $item->kabupaten_kota ?? '-',
                    $item->kepemilikan_jkn ?? '-',
                    $item->nomor_bpjs_kepala ?? '-',
                    $item->anggota_keluarga_count ?? $item->anggotaKeluarga->count(),
                    $smd?->a1_tempat_berobat ?? '-',
                    $smd?->a2_jaminan_kesehatan ?? '-',
                    $smd?->b1_ada_bumil_balita ?? '-',
                    $smd?->c3_hipertensi_diabetes ?? '-',
                    $smd?->d3_jamban_keluarga ?? '-',
                    $item->tanggal_pendataan?->format('Y-m-d'),
                    $item->kader?->nama_lengkap ?? '-',
                ]);
            }

            fclose($output);
        }, $namaFile, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    protected function bangunQueryDaftar(Request $request, Pengguna $pengguna): Builder
    {
        $query = Keluarga::with(['kader', 'kesehatanLingkungan', 'kuesionerSmd', 'anggotaKeluarga'])
            ->withCount('anggotaKeluarga');

        if ($pengguna->isKader()) {
            $query->where('id_kader', $pengguna->id);
        } elseif ($request->filled('id_kader')) {
            $query->where('id_kader', (int) $request->input('id_kader'));
        }

        if ($request->filled('desa_kelurahan')) {
            $query->where('desa_kelurahan', $request->input('desa_kelurahan'));
        }

        if ($request->filled('rw')) {
            $query->where('rw', $request->input('rw'));
        }

        if ($request->filled('dari_tanggal')) {
            $query->whereDate('tanggal_pendataan', '>=', $request->input('dari_tanggal'));
        }

        if ($request->filled('sampai_tanggal')) {
            $query->whereDate('tanggal_pendataan', '<=', $request->input('sampai_tanggal'));
        }

        if ($cari = trim((string) $request->input('cari', ''))) {
            $pola = '%'.mb_strtolower($cari).'%';
            $query->where(function (Builder $sub) use ($pola) {
                $sub->whereRaw('LOWER(nomor_kk) LIKE ?', [$pola])
                    ->orWhereRaw('LOWER(nama_kepala_keluarga) LIKE ?', [$pola])
                    ->orWhereRaw('LOWER(alamat_lengkap) LIKE ?', [$pola])
                    ->orWhereRaw('LOWER(desa_kelurahan) LIKE ?', [$pola])
                    ->orWhereRaw("LOWER(COALESCE(nama_posyandu, '')) LIKE ?", [$pola])
                    ->orWhereHas('anggotaKeluarga', function (Builder $anggotaQ) use ($pola) {
                        $anggotaQ->whereRaw('LOWER(nama_lengkap) LIKE ?', [$pola])
                            ->orWhereRaw('LOWER(COALESCE(nik, \'\')) LIKE ?', [$pola]);
                    });
            });
        }

        return $query;
    }
}
