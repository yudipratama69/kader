<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\DaftarRequest;
use App\Http\Requests\MasukGoogleRequest;
use App\Http\Requests\MasukRequest;
use App\Http\Resources\PenggunaResource;
use App\Services\AutentikasiService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AutentikasiController extends Controller
{
    public function __construct(private readonly AutentikasiService $autentikasiService)
    {
    }

    public function daftar(DaftarRequest $request): JsonResponse
    {
        $hasil = $this->autentikasiService->daftarMandiri($request->validated());

        return response()->json([
            'pesan' => 'Pendaftaran akun berhasil.',
            'token' => $hasil['token'],
            'pengguna' => new PenggunaResource($hasil['pengguna']),
        ], 201);
    }

    public function masuk(MasukRequest $request): JsonResponse
    {
        $data = $request->validated();
        $hasil = $this->autentikasiService->masukEmail($data['email'], $data['kata_sandi']);

        return response()->json([
            'pesan' => 'Berhasil masuk ke aplikasi.',
            'token' => $hasil['token'],
            'pengguna' => new PenggunaResource($hasil['pengguna']),
        ]);
    }

    public function masukGoogle(MasukGoogleRequest $request): JsonResponse
    {
        $hasil = $this->autentikasiService->masukDenganGoogle($request->validated());

        if ($hasil['butuh_pilih_peran']) {
            return response()->json([
                'butuh_pilih_peran' => true,
                'pesan' => 'Pilih peran Anda terlebih dahulu untuk menyelesaikan pendaftaran.',
                'profil_google' => $hasil['profil_google'],
            ]);
        }

        return response()->json([
            'butuh_pilih_peran' => false,
            'pesan' => 'Berhasil masuk dengan email Google perangkat.',
            'token' => $hasil['token'],
            'pengguna' => new PenggunaResource($hasil['pengguna']),
        ]);
    }

    public function saya(Request $request): JsonResponse
    {
        return response()->json([
            'pengguna' => new PenggunaResource($request->user()),
        ]);
    }

    public function perbaruiProfil(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nama_lengkap' => ['required', 'string', 'max:150'],
            'no_hp' => ['nullable', 'string', 'max:25'],
            'wilayah_tugas' => ['nullable', 'string', 'max:150'],
        ], [
            'nama_lengkap.required' => 'Nama lengkap wajib diisi.',
        ]);

        $pengguna = $request->user();
        $pengguna->update($validated);

        return response()->json([
            'pesan' => 'Profil berhasil diperbarui.',
            'pengguna' => new PenggunaResource($pengguna->fresh()),
        ]);
    }

    public function keluar(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()?->delete();

        return response()->json([
            'pesan' => 'Anda telah keluar dari aplikasi.',
        ]);
    }
}
