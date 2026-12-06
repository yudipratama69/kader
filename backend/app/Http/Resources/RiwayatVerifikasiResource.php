<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RiwayatVerifikasiResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'aksi' => $this->aksi,
            'status_sebelumnya' => $this->status_sebelumnya,
            'status_sesudahnya' => $this->status_sesudahnya,
            'catatan' => $this->catatan,
            'oleh' => $this->whenLoaded('pengguna', function () {
                return [
                    'id' => $this->pengguna->id,
                    'nama_lengkap' => $this->pengguna->nama_lengkap,
                    'peran' => $this->pengguna->peran,
                ];
            }),
            'dibuat_pada' => $this->dibuat_pada?->toISOString(),
        ];
    }
}
