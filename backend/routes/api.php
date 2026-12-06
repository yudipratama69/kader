<?php

use App\Http\Controllers\Api\AutentikasiController;
use App\Http\Controllers\Api\DasborController;
use App\Http\Controllers\Api\KeluargaController;
use App\Http\Controllers\Api\WilayahController;
use Illuminate\Support\Facades\Route;

Route::get('/status', function () {
    return response()->json([
        'aplikasi' => 'SAPA KELUARGA API',
        'status' => 'aktif',
        'waktu' => now()->toISOString(),
    ]);
});

Route::get('/wilayah', [WilayahController::class, 'index']);
Route::get('/wilayah/kabupaten', [WilayahController::class, 'kabupaten']);
Route::get('/wilayah/kecamatan', [WilayahController::class, 'kecamatan']);
Route::get('/wilayah/desa', [WilayahController::class, 'desa']);
Route::get('/wilayah/dusun', [WilayahController::class, 'dusun']);

// Autentikasi publik (Login, Register Mandiri, Login Google Email HP)
Route::prefix('autentikasi')->group(function () {
    Route::post('/daftar', [AutentikasiController::class, 'daftar']);
    Route::post('/masuk', [AutentikasiController::class, 'masuk']);
    Route::post('/google', [AutentikasiController::class, 'masukGoogle']);
});

// Rute terautentikasi
Route::middleware('auth:sanctum')->group(function () {
    Route::prefix('autentikasi')->group(function () {
        Route::get('/saya', [AutentikasiController::class, 'saya']);
        Route::put('/profil', [AutentikasiController::class, 'perbaruiProfil']);
        Route::post('/keluar', [AutentikasiController::class, 'keluar']);
    });

    Route::get('/dasbor/ringkasan', [DasborController::class, 'ringkasan']);

    // Daftar & Detail Keluarga (Kader hanya melihat inputannya; Petugas Puskesmas melihat semua)
    Route::get('/keluarga', [KeluargaController::class, 'index']);
    Route::get('/keluarga/ekspor', [KeluargaController::class, 'eksporCsv'])
        ->middleware('peran:petugas_puskesmas');
    Route::get('/keluarga/ekspor-excel', [KeluargaController::class, 'eksporExcel'])
        ->middleware('peran:petugas_puskesmas');
    Route::get('/keluarga/{keluarga}', [KeluargaController::class, 'show'])
        ->whereNumber('keluarga');

    // Menu Pendataan Keluarga khusus Kader
    Route::middleware('peran:kader')->group(function () {
        Route::post('/keluarga', [KeluargaController::class, 'store']);
        Route::put('/keluarga/{keluarga}', [KeluargaController::class, 'update'])
            ->whereNumber('keluarga');
        Route::delete('/keluarga/{keluarga}', [KeluargaController::class, 'destroy'])
            ->whereNumber('keluarga');
    });
});
