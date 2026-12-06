<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class VerifikasiKeluargaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'status_verifikasi' => ['required', 'in:terverifikasi,perlu_perbaikan'],
            'catatan_petugas' => ['nullable', 'string', 'max:1000', 'required_if:status_verifikasi,perlu_perbaikan'],
        ];
    }

    public function messages(): array
    {
        return [
            'status_verifikasi.required' => 'Status verifikasi wajib dipilih.',
            'status_verifikasi.in' => 'Status verifikasi harus Terverifikasi atau Perlu Perbaikan.',
            'catatan_petugas.required_if' => 'Mohon isi catatan perbaikan untuk kader jika status Perlu Perbaikan.',
        ];
    }
}
