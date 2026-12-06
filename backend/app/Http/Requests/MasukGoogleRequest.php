<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class MasukGoogleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'id_token' => ['required', 'string'],
            'peran' => ['nullable', 'in:kader,petugas_puskesmas'],
            'wilayah_tugas' => ['nullable', 'string', 'max:150'],
            'no_hp' => ['nullable', 'string', 'max:25'],
        ];
    }

    public function messages(): array
    {
        return [
            'id_token.required' => 'Token akun Google dari perangkat tidak ditemukan.',
            'peran.in' => 'Peran harus berupa Kader atau Petugas Puskesmas.',
        ];
    }
}
