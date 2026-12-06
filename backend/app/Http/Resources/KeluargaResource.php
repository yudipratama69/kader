<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class KeluargaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'id_kader' => $this->id_kader,
            'nomor_kk' => $this->nomor_kk,
            'no_urut' => $this->no_urut,
            'nama_posyandu' => $this->nama_posyandu,
            'nama_kepala_keluarga' => $this->nama_kepala_keluarga,
            'tanggal_lahir_kepala' => $this->tanggal_lahir_kepala?->format('Y-m-d'),
            'umur_kepala' => $this->tanggal_lahir_kepala ? $this->tanggal_lahir_kepala->age : $this->umur_kepala,
            'jenis_kelamin_kepala' => $this->jenis_kelamin_kepala,
            'agama_kepala' => $this->agama_kepala,
            'pendidikan_kepala' => $this->pendidikan_kepala,
            'pekerjaan_kepala' => $this->pekerjaan_kepala,
            'alamat_lengkap' => $this->alamat_lengkap,
            'rt' => $this->rt,
            'rw' => $this->rw,
            'dusun_lingkungan' => $this->dusun_lingkungan,
            'desa_kelurahan' => $this->desa_kelurahan,
            'kecamatan' => $this->kecamatan,
            'kabupaten_kota' => $this->kabupaten_kota,
            'no_hp_keluarga' => $this->no_hp_keluarga,
            'email_kepala' => $this->email_kepala,
            'kepemilikan_jkn' => $this->kepemilikan_jkn,
            'nomor_bpjs_kepala' => $this->nomor_bpjs_kepala,
            'tanggal_pendataan' => $this->tanggal_pendataan?->format('Y-m-d'),
            'catatan_kader' => $this->catatan_kader,
            'dibuat_pada' => $this->dibuat_pada?->toISOString(),
            'diperbarui_pada' => $this->diperbarui_pada?->toISOString(),
            'jumlah_anggota' => $this->whenCounted('anggotaKeluarga', $this->anggota_keluarga_count),
            'kader' => $this->whenLoaded('kader', function () {
                return [
                    'id' => $this->kader->id,
                    'nama_lengkap' => $this->kader->nama_lengkap,
                    'email' => $this->kader->email,
                    'no_hp' => $this->kader->no_hp,
                    'wilayah_tugas' => $this->kader->wilayah_tugas,
                ];
            }),
            'anggota' => AnggotaKeluargaResource::collection($this->whenLoaded('anggotaKeluarga')),
            'kesehatan_lingkungan' => new KesehatanLingkunganResource($this->whenLoaded('kesehatanLingkungan')),
            'kuesioner_smd' => new KuesionerSmdResource($this->whenLoaded('kuesionerSmd')),
        ];
    }
}
