<?php

namespace App\Services;

use App\Models\Pengguna;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;

class AutentikasiService
{
    /**
     * Mendaftarkan pengguna baru secara mandiri (Kader atau Petugas Puskesmas).
     */
    public function daftarMandiri(array $data): array
    {
        $pengguna = Pengguna::create([
            'nama_lengkap' => $data['nama_lengkap'],
            'email' => strtolower(trim($data['email'])),
            'kata_sandi' => $data['kata_sandi'],
            'no_hp' => $data['no_hp'] ?? null,
            'peran' => $data['peran'],
            'wilayah_tugas' => $data['wilayah_tugas'] ?? null,
            'status_aktif' => true,
        ]);

        $token = $pengguna->createToken('aplikasi-web')->plainTextToken;

        return [
            'pengguna' => $pengguna,
            'token' => $token,
        ];
    }

    /**
     * Masuk menggunakan email dan kata sandi.
     */
    public function masukEmail(string $email, string $kataSandi): array
    {
        $pengguna = Pengguna::where('email', strtolower(trim($email)))->first();

        if (! $pengguna || empty($pengguna->kata_sandi) || ! Hash::check($kataSandi, $pengguna->kata_sandi)) {
            throw ValidationException::withMessages([
                'email' => ['Email atau kata sandi tidak sesuai.'],
            ]);
        }

        if (! $pengguna->status_aktif) {
            throw ValidationException::withMessages([
                'email' => ['Akun Anda dinonaktifkan. Hubungi Petugas Puskesmas.'],
            ]);
        }

        $token = $pengguna->createToken('aplikasi-web')->plainTextToken;

        return [
            'pengguna' => $pengguna,
            'token' => $token,
        ];
    }

    /**
     * Masuk atau daftar langsung menggunakan akun Google / email yang terdaftar di perangkat HP.
     */
    public function masukDenganGoogle(array $data): array
    {
        $profilGoogle = $this->verifikasiTokenGoogle($data['id_token']);

        $email = strtolower(trim($profilGoogle['email']));
        $googleId = $profilGoogle['sub'];

        $pengguna = Pengguna::where('google_id', $googleId)
            ->orWhere('email', $email)
            ->first();

        if ($pengguna) {
            if (! $pengguna->status_aktif) {
                throw ValidationException::withMessages([
                    'email' => ['Akun Anda dinonaktifkan. Hubungi Petugas Puskesmas.'],
                ]);
            }

            $pengguna->forceFill([
                'google_id' => $pengguna->google_id ?: $googleId,
                'foto_profil' => $pengguna->foto_profil ?: ($profilGoogle['picture'] ?? null),
                'email_terverifikasi_pada' => $pengguna->email_terverifikasi_pada ?: now(),
            ])->save();

            $token = $pengguna->createToken('google-hp')->plainTextToken;

            return [
                'butuh_pilih_peran' => false,
                'pengguna' => $pengguna,
                'token' => $token,
            ];
        }

        // Pengguna baru dari Google HP: minta pilihan peran jika belum dikirim
        if (empty($data['peran'])) {
            return [
                'butuh_pilih_peran' => true,
                'profil_google' => [
                    'nama_lengkap' => $profilGoogle['name'] ?? explode('@', $email)[0],
                    'email' => $email,
                    'foto_profil' => $profilGoogle['picture'] ?? null,
                ],
            ];
        }

        $penggunaBaru = Pengguna::create([
            'nama_lengkap' => $profilGoogle['name'] ?? explode('@', $email)[0],
            'email' => $email,
            'google_id' => $googleId,
            'foto_profil' => $profilGoogle['picture'] ?? null,
            'no_hp' => $data['no_hp'] ?? null,
            'peran' => $data['peran'],
            'wilayah_tugas' => $data['wilayah_tugas'] ?? null,
            'status_aktif' => true,
            'email_terverifikasi_pada' => now(),
        ]);

        $token = $penggunaBaru->createToken('google-hp')->plainTextToken;

        return [
            'butuh_pilih_peran' => false,
            'pengguna' => $penggunaBaru,
            'token' => $token,
        ];
    }

    /**
     * Memverifikasi Google ID Token ke endpoint tokeninfo Google.
     */
    protected function verifikasiTokenGoogle(string $idToken): array
    {
        $respons = Http::timeout(10)->get('https://oauth2.googleapis.com/tokeninfo', [
            'id_token' => $idToken,
        ]);

        if (! $respons->successful()) {
            throw ValidationException::withMessages([
                'id_token' => ['Token akun Google tidak valid atau sudah kedaluwarsa.'],
            ]);
        }

        $payload = $respons->json();
        $clientId = config('services.google.client_id');

        if (! empty($clientId) && ($payload['aud'] ?? null) !== $clientId) {
            throw ValidationException::withMessages([
                'id_token' => ['Token Google tidak sesuai dengan konfigurasi aplikasi ini.'],
            ]);
        }

        $emailTerverifikasi = filter_var($payload['email_verified'] ?? false, FILTER_VALIDATE_BOOLEAN);
        if (! $emailTerverifikasi || empty($payload['email']) || empty($payload['sub'])) {
            throw ValidationException::withMessages([
                'id_token' => ['Email pada akun Google belum terverifikasi.'],
            ]);
        }

        return $payload;
    }
}
