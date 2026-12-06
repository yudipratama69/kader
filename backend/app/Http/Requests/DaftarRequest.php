<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class DaftarRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nama_lengkap' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:150', 'unique:pengguna,email'],
            'kata_sandi' => ['required', 'string', 'min:8', 'max:100'],
            'no_hp' => ['nullable', 'string', 'max:25'],
            'peran' => ['required', 'in:kader,petugas_puskesmas'],
            'wilayah_tugas' => ['nullable', 'string', 'max:150'],
        ];
    }

    public function messages(): array
    {
        return [
            'nama_lengkap.required' => 'Nama lengkap wajib diisi.',
            'email.required' => 'Alamat email wajib diisi.',
            'email.email' => 'Format alamat email tidak valid.',
            'email.unique' => 'Email ini sudah terdaftar. Silakan masuk menggunakan akun Anda.',
            'kata_sandi.required' => 'Kata sandi wajib diisi.',
            'kata_sandi.min' => 'Kata sandi minimal terdiri dari 8 karakter.',
            'peran.required' => 'Silakan pilih peran (Kader atau Petugas Puskesmas).',
            'peran.in' => 'Peran harus berupa Kader atau Petugas Puskesmas.',
        ];
    }
}
