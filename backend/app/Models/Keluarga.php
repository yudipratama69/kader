<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class Keluarga extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'keluarga';

    public const CREATED_AT = 'dibuat_pada';
    public const UPDATED_AT = 'diperbarui_pada';
    public const DELETED_AT = 'dihapus_pada';

    public const STATUS_MENUNGGU = 'menunggu_verifikasi';
    public const STATUS_TERVERIFIKASI = 'terverifikasi';
    public const STATUS_PERLU_PERBAIKAN = 'perlu_perbaikan';

    protected $fillable = [
        'id_kader',
        'nomor_kk',
        'no_urut',
        'nama_posyandu',
        'nama_kepala_keluarga',
        'tanggal_lahir_kepala',
        'umur_kepala',
        'jenis_kelamin_kepala',
        'agama_kepala',
        'pendidikan_kepala',
        'pekerjaan_kepala',
        'alamat_lengkap',
        'rt',
        'rw',
        'dusun_lingkungan',
        'desa_kelurahan',
        'kecamatan',
        'kabupaten_kota',
        'no_hp_keluarga',
        'email_kepala',
        'kepemilikan_jkn',
        'nomor_bpjs_kepala',
        'tanggal_pendataan',
        'status_verifikasi',
        'catatan_kader',
        'catatan_petugas',
        'id_petugas_verifikator',
        'diverifikasi_pada',
    ];

    protected $casts = [
        'tanggal_lahir_kepala' => 'date:Y-m-d',
        'umur_kepala' => 'integer',
        'tanggal_pendataan' => 'date:Y-m-d',
        'diverifikasi_pada' => 'datetime',
    ];

    public function kader(): BelongsTo
    {
        return $this->belongsTo(Pengguna::class, 'id_kader');
    }

    public function petugasVerifikator(): BelongsTo
    {
        return $this->belongsTo(Pengguna::class, 'id_petugas_verifikator');
    }

    public function anggotaKeluarga(): HasMany
    {
        return $this->hasMany(AnggotaKeluarga::class, 'id_keluarga')->orderBy('id');
    }

    public function kesehatanLingkungan(): HasOne
    {
        return $this->hasOne(KesehatanLingkungan::class, 'id_keluarga');
    }

    public function kuesionerSmd(): HasOne
    {
        return $this->hasOne(KuesionerSmd::class, 'id_keluarga');
    }

    public function riwayatVerifikasi(): HasMany
    {
        return $this->hasMany(RiwayatVerifikasi::class, 'id_keluarga')->orderByDesc('dibuat_pada')->orderByDesc('id');
    }
}
