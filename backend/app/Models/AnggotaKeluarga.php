<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AnggotaKeluarga extends Model
{
    use HasFactory;

    protected $table = 'anggota_keluarga';

    public const CREATED_AT = 'dibuat_pada';
    public const UPDATED_AT = 'diperbarui_pada';

    protected $fillable = [
        'id_keluarga',
        'nik',
        'nama_lengkap',
        'hubungan_keluarga',
        'jenis_kelamin',
        'tempat_lahir',
        'tanggal_lahir',
        'agama',
        'golongan_darah',
        'status_perkawinan',
        'pendidikan_terakhir',
        'pekerjaan',
        'kepemilikan_bpjs',
        'nomor_bpjs',
        'status_hamil',
        'status_balita',
        'status_lansia',
        'riwayat_penyakit',
        'status_vaksin_imunisasi',
    ];

    protected $casts = [
        'tanggal_lahir' => 'date:Y-m-d',
        'kepemilikan_bpjs' => 'boolean',
        'status_hamil' => 'boolean',
        'status_balita' => 'boolean',
        'status_lansia' => 'boolean',
    ];

    public function keluarga(): BelongsTo
    {
        return $this->belongsTo(Keluarga::class, 'id_keluarga');
    }

    public function getUsiaTahunAttribute(): ?int
    {
        return $this->tanggal_lahir ? Carbon::parse($this->tanggal_lahir)->age : null;
    }

    public function getUsiaLengkapAttribute(): ?string
    {
        if (! $this->tanggal_lahir) {
            return null;
        }
        $diff = Carbon::parse($this->tanggal_lahir)->diff(Carbon::today());

        return "{$diff->y} tahun {$diff->m} bulan {$diff->d} hari";
    }

    /**
     * Mengelompokkan usia anggota ke salah satu dari 7 rentang umur resmi laporan Puskesmas.
     */
    public function kelompokUmur(?Carbon $referensi = null): ?string
    {
        if (! $this->tanggal_lahir) {
            return null;
        }

        $tglLahir = Carbon::parse($this->tanggal_lahir)->startOfDay();
        $ref = ($referensi ?: Carbon::today())->copy()->startOfDay();
        if ($tglLahir->gt($ref)) {
            return '0_11_bulan';
        }

        $diff = $tglLahir->diff($ref);

        if ($diff->y === 0) {
            return '0_11_bulan';
        }
        if ($diff->y < 5) {
            return '12_59_bulan';
        }
        if ($diff->y === 5 || ($diff->y === 6 && $diff->m === 0 && $diff->d === 0)) {
            return '60_72_bulan';
        }
        if ($diff->y < 10) {
            return '6_10_anak';
        }
        if ($diff->y <= 18) {
            return '10_18_remaja';
        }
        if ($diff->y <= 59) {
            return '19_59_dewasa';
        }

        return '60_plus_lansia';
    }
}
