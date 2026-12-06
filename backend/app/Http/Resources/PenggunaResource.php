<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PenggunaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nama_lengkap' => $this->nama_lengkap,
            'email' => $this->email,
            'no_hp' => $this->no_hp,
            'peran' => $this->peran,
            'label_peran' => $this->peran === 'petugas_puskesmas' ? 'Petugas Puskesmas' : 'Kader',
            'wilayah_tugas' => $this->wilayah_tugas,
            'foto_profil' => $this->foto_profil,
            'status_aktif' => (bool) $this->status_aktif,
            'terhubung_google' => ! empty($this->google_id),
            'dibuat_pada' => $this->dibuat_pada?->toISOString(),
        ];
    }
}
