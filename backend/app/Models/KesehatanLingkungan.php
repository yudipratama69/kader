<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class KesehatanLingkungan extends Model
{
    use HasFactory;

    protected $table = 'kesehatan_lingkungan';

    public const CREATED_AT = 'dibuat_pada';
    public const UPDATED_AT = 'diperbarui_pada';

    protected $fillable = [
        'id_keluarga',
        'sumber_air_bersih',
        'akses_air_layak',
        'ketersediaan_jamban',
        'jenis_jamban',
        'pembuangan_limbah',
        'pengelolaan_sampah',
        'kondisi_ventilasi',
        'kondisi_lantai',
        'ada_perokok_dalam_rumah',
        'catatan_lingkungan',
    ];

    protected $casts = [
        'akses_air_layak' => 'boolean',
        'ketersediaan_jamban' => 'boolean',
        'ada_perokok_dalam_rumah' => 'boolean',
    ];

    public function keluarga(): BelongsTo
    {
        return $this->belongsTo(Keluarga::class, 'id_keluarga');
    }
}
