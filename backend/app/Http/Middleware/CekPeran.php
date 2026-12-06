<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CekPeran
{
    /**
     * Memastikan pengguna yang login memiliki salah satu peran yang diizinkan.
     */
    public function handle(Request $request, Closure $next, string ...$peranDiizinkan): Response
    {
        $pengguna = $request->user();

        if (! $pengguna) {
            return response()->json([
                'pesan' => 'Sesi masuk tidak ditemukan. Silakan masuk terlebih dahulu.',
            ], 401);
        }

        if ($pengguna->status_aktif === false) {
            return response()->json([
                'pesan' => 'Akun Anda sedang dinonaktifkan. Hubungi Petugas Puskesmas.',
            ], 403);
        }

        if (! in_array($pengguna->peran, $peranDiizinkan, true)) {
            return response()->json([
                'pesan' => 'Anda tidak memiliki hak akses untuk fitur ini.',
            ], 403);
        }

        return $next($request);
    }
}
