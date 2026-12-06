<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\VerifikasiKeluargaRequest;
use App\Http\Resources\KeluargaResource;
use App\Models\Keluarga;
use App\Services\KeluargaService;
use Illuminate\Http\JsonResponse;

class VerifikasiController extends Controller
{
    public function __construct(private readonly KeluargaService $keluargaService)
    {
    }

    public function verifikasi(VerifikasiKeluargaRequest $request, Keluarga $keluarga): JsonResponse
    {
        $data = $request->validated();

        $keluargaTerverifikasi = $this->keluargaService->verifikasiKeluarga(
            $keluarga,
            $request->user(),
            $data['status_verifikasi'],
            $data['catatan_petugas'] ?? null
        );

        return response()->json([
            'pesan' => $data['status_verifikasi'] === Keluarga::STATUS_TERVERIFIKASI
                ? 'Data keluarga berhasil diverifikasi.'
                : 'Data keluarga dikembalikan ke kader untuk perbaikan.',
            'data' => new KeluargaResource($keluargaTerverifikasi),
        ]);
    }
}
