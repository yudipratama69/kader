<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AnggotaKeluargaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'id_keluarga' => $this->id_keluarga,
            'nik' => $this->nik,
            'nama_lengkap' => $this->nama_lengkap,
            'hubungan_keluarga' => $this->hubungan_keluarga,
            'jenis_kelamin' => $this->jenis_kelamin,
            'tempat_lahir' => $this->tempat_lahir,
            'tanggal_lahir' => $this->tanggal_lahir?->format('Y-m-d'),
            'agama' => $this->agama,
            'usia_tahun' => $this->usia_tahun,
            'usia_lengkap' => $this->usia_lengkap,
            'golongan_darah' => $this->golongan_darah,
            'status_perkawinan' => $this->status_perkawinan,
            'pendidikan_terakhir' => $this->pendidikan_terakhir,
            'pekerjaan' => $this->pekerjaan,
            'kepemilikan_bpjs' => (bool) $this->kepemilikan_bpjs,
            'nomor_bpjs' => $this->nomor_bpjs,
            'status_hamil' => (bool) $this->status_hamil,
            'status_balita' => (bool) $this->status_balita,
            'status_lansia' => (bool) $this->status_lansia,
            'riwayat_penyakit' => $this->riwayat_penyakit,
            'status_vaksin_imunisasi' => $this->status_vaksin_imunisasi,
        ];
    }
}
