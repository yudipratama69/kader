<?php

namespace Tests\Feature;

use App\Models\Pengguna;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class AutentikasiTest extends TestCase
{
    use RefreshDatabase;

    public function test_kader_dapat_mendaftar_mandiri_dan_masuk(): void
    {
        $daftarResponse = $this->postJson('/api/autentikasi/daftar', [
            'nama_lengkap' => 'Siti Aminah',
            'email' => 'siti.kader@example.com',
            'kata_sandi' => 'Rahasia123!',
            'no_hp' => '08123456789',
            'peran' => 'kader',
            'wilayah_tugas' => 'Posyandu Melati RW 03',
        ]);

        $daftarResponse->assertCreated()
            ->assertJsonPath('pengguna.email', 'siti.kader@example.com')
            ->assertJsonPath('pengguna.peran', 'kader')
            ->assertJsonStructure(['token', 'pengguna' => ['id', 'nama_lengkap', 'email', 'peran', 'label_peran']]);

        $this->assertDatabaseHas('pengguna', [
            'email' => 'siti.kader@example.com',
            'peran' => 'kader',
        ]);

        $masukResponse = $this->postJson('/api/autentikasi/masuk', [
            'email' => 'siti.kader@example.com',
            'kata_sandi' => 'Rahasia123!',
        ]);

        $masukResponse->assertOk()
            ->assertJsonPath('pengguna.peran', 'kader')
            ->assertJsonStructure(['token']);
    }

    public function test_login_google_email_hp_meminta_pilih_peran_lalu_berhasil_daftar_dan_masuk(): void
    {
        config(['services.google.client_id' => 'test-client-id']);

        Http::fake([
            'https://oauth2.googleapis.com/tokeninfo*' => Http::response([
                'sub' => 'google-uid-12345',
                'email' => 'kader.hp@gmail.com',
                'email_verified' => 'true',
                'name' => 'Rina Kader HP',
                'picture' => 'https://example.com/foto.jpg',
                'aud' => 'test-client-id',
            ], 200),
        ]);

        // Langkah 1: pengguna baru dari Google HP belum memilih peran
        $responAwal = $this->postJson('/api/autentikasi/google', [
            'id_token' => 'fake-google-jwt-token',
        ]);

        $responAwal->assertOk()
            ->assertJsonPath('butuh_pilih_peran', true)
            ->assertJsonPath('profil_google.email', 'kader.hp@gmail.com');

        // Langkah 2: pengguna memilih peran petugas_puskesmas dan wilayah tugas
        $responSelesai = $this->postJson('/api/autentikasi/google', [
            'id_token' => 'fake-google-jwt-token',
            'peran' => 'petugas_puskesmas',
            'wilayah_tugas' => 'Puskesmas Sukamaju',
        ]);

        $responSelesai->assertOk()
            ->assertJsonPath('butuh_pilih_peran', false)
            ->assertJsonPath('pengguna.peran', 'petugas_puskesmas')
            ->assertJsonPath('pengguna.terhubung_google', true)
            ->assertJsonStructure(['token']);

        // Langkah 3: login ulang langsung masuk tanpa pilih peran lagi
        $responUlang = $this->postJson('/api/autentikasi/google', [
            'id_token' => 'fake-google-jwt-token',
        ]);

        $responUlang->assertOk()
            ->assertJsonPath('butuh_pilih_peran', false)
            ->assertJsonPath('pengguna.email', 'kader.hp@gmail.com');
    }

    public function test_pengguna_dapat_melihat_profil_dan_keluar(): void
    {
        $pengguna = Pengguna::create([
            'nama_lengkap' => 'Budi Petugas',
            'email' => 'petugas@example.com',
            'kata_sandi' => 'Rahasia123!',
            'peran' => Pengguna::PERAN_PETUGAS,
            'status_aktif' => true,
        ]);

        $token = $pengguna->createToken('test')->plainTextToken;

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->getJson('/api/autentikasi/saya')
            ->assertOk()
            ->assertJsonPath('pengguna.peran', 'petugas_puskesmas');

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->postJson('/api/autentikasi/keluar')
            ->assertOk();

        $this->assertDatabaseCount('token_akses_pribadi', 0);
    }
}
