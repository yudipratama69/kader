<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class KesehatanLingkunganResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'sumber_air_bersih' => $this->sumber_air_bersih,
            'akses_air_layak' => (bool) $this->akses_air_layak,
            'ketersediaan_jamban' => (bool) $this->ketersediaan_jamban,
            'jenis_jamban' => $this->jenis_jamban,
            'pembuangan_limbah' => $this->pembuangan_limbah,
            'pengelolaan_sampah' => $this->pengelolaan_sampah,
            'kondisi_ventilasi' => $this->kondisi_ventilasi,
            'kondisi_lantai' => $this->kondisi_lantai,
            'ada_perokok_dalam_rumah' => (bool) $this->ada_perokok_dalam_rumah,
            'catatan_lingkungan' => $this->catatan_lingkungan,
        ];
    }
}
