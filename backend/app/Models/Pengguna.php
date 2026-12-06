<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class Pengguna extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $table = 'pengguna';

    public const CREATED_AT = 'dibuat_pada';
    public const UPDATED_AT = 'diperbarui_pada';

    public const PERAN_KADER = 'kader';
    public const PERAN_PETUGAS = 'petugas_puskesmas';

    protected $rememberTokenName = 'token_ingat';

    protected $attributes = [
        'status_aktif' => true,
    ];

    protected $fillable = [
        'nama_lengkap',
        'email',
        'kata_sandi',
        'google_id',
        'foto_profil',
        'no_hp',
        'peran',
        'wilayah_tugas',
        'status_aktif',
        'email_terverifikasi_pada',
    ];

    protected $hidden = [
        'kata_sandi',
        'token_ingat',
    ];

    protected $casts = [
        'status_aktif' => 'boolean',
        'email_terverifikasi_pada' => 'datetime',
        'kata_sandi' => 'hashed',
    ];

    public function getAuthPassword(): string
    {
        return (string) $this->kata_sandi;
    }

    public function isKader(): bool
    {
        return $this->peran === self::PERAN_KADER;
    }

    public function isPetugasPuskesmas(): bool
    {
        return $this->peran === self::PERAN_PETUGAS;
    }

    public function keluargaDidata(): HasMany
    {
        return $this->hasMany(Keluarga::class, 'id_kader');
    }

    public function keluargaDiverifikasi(): HasMany
    {
        return $this->hasMany(Keluarga::class, 'id_petugas_verifikator');
    }
}
