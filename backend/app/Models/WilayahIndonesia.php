<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WilayahIndonesia extends Model
{
    protected $table = 'wilayah_indonesia';

    protected $primaryKey = 'kode';

    public $incrementing = false;

    protected $keyType = 'string';

    public $timestamps = false;

    protected $fillable = [
        'kode',
        'tingkat',
        'kode_induk',
        'nama',
        'provinsi',
        'kabupaten_kota',
        'kecamatan',
    ];

    protected $casts = [
        'tingkat' => 'integer',
    ];
}
