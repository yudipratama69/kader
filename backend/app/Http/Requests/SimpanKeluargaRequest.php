<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SimpanKeluargaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $keluargaParam = $this->route('keluarga');
        $keluargaId = is_object($keluargaParam) ? $keluargaParam->id : $keluargaParam;

        return [
            'nomor_kk' => [
                'required',
                'digits:16',
                Rule::unique('keluarga', 'nomor_kk')->ignore($keluargaId),
            ],
            'no_urut' => ['nullable', 'string', 'max:20'],
            'nama_posyandu' => ['required', 'string', 'max:150'],
            'nama_kepala_keluarga' => ['required', 'string', 'max:150'],
            'tanggal_lahir_kepala' => ['nullable', 'date', 'before_or_equal:today'],
            'umur_kepala' => ['nullable', 'integer', 'min:0', 'max:150'],
            'jenis_kelamin_kepala' => ['nullable', 'in:L,P'],
            'agama_kepala' => ['nullable', 'string', 'max:30'],
            'pendidikan_kepala' => ['nullable', 'string', 'max:60'],
            'pekerjaan_kepala' => ['nullable', 'string', 'max:80'],
            'alamat_lengkap' => ['required', 'string', 'max:500'],
            'rt' => ['required', 'string', 'max:5'],
            'rw' => ['required', 'string', 'max:5'],
            'dusun_lingkungan' => ['nullable', 'string', 'max:100'],
            'desa_kelurahan' => ['required', 'string', 'max:100'],
            'kecamatan' => ['required', 'string', 'max:100'],
            'kabupaten_kota' => ['nullable', 'string', 'max:100'],
            'no_hp_keluarga' => ['nullable', 'string', 'max:25'],
            'email_kepala' => ['nullable', 'email', 'max:150'],
            'kepemilikan_jkn' => ['required', 'in:semua_terdaftar,sebagian_terdaftar,belum_terdaftar'],
            'nomor_bpjs_kepala' => ['nullable', 'string', 'max:25'],
            'tanggal_pendataan' => ['required', 'date'],
            'catatan_kader' => ['nullable', 'string', 'max:1000'],

            'anggota' => ['required', 'array', 'min:1'],
            'anggota.*.id' => ['nullable', 'integer'],
            'anggota.*.nik' => ['nullable', 'digits:16'],
            'anggota.*.nama_lengkap' => ['required', 'string', 'max:150'],
            'anggota.*.hubungan_keluarga' => ['required', 'in:kepala_keluarga,istri,suami,anak,orang_tua,lainnya'],
            'anggota.*.jenis_kelamin' => ['required', 'in:L,P'],
            'anggota.*.tempat_lahir' => ['nullable', 'string', 'max:100'],
            'anggota.*.tanggal_lahir' => ['required', 'date', 'before_or_equal:today'],
            'anggota.*.agama' => ['nullable', 'string', 'max:30'],
            'anggota.*.golongan_darah' => ['nullable', 'in:A,B,AB,O,tidak_tahu'],
            'anggota.*.status_perkawinan' => ['nullable', 'in:belum_kawin,kawin,cerai_hidup,cerai_mati'],
            'anggota.*.pendidikan_terakhir' => ['nullable', 'string', 'max:60'],
            'anggota.*.pekerjaan' => ['nullable', 'string', 'max:80'],
            'anggota.*.kepemilikan_bpjs' => ['boolean'],
            'anggota.*.nomor_bpjs' => ['nullable', 'string', 'max:25'],
            'anggota.*.status_hamil' => ['boolean'],
            'anggota.*.status_balita' => ['boolean'],
            'anggota.*.status_lansia' => ['boolean'],
            'anggota.*.riwayat_penyakit' => ['nullable', 'string', 'max:500'],
            'anggota.*.status_vaksin_imunisasi' => ['nullable', 'string', 'max:100'],

            // Kuesioner Survey Mawas Diri (SMD) Poin A s.d. G
            'kuesioner_smd' => ['required', 'array'],
            'kuesioner_smd.a1_tempat_berobat' => ['required', 'in:fasilitas_kesehatan,tradisional,diobati_sendiri,lainnya'],
            'kuesioner_smd.a1_tempat_berobat_lainnya' => ['nullable', 'string', 'max:150'],
            'kuesioner_smd.a2_jaminan_kesehatan' => ['required', 'in:bpjs_kis,asuransi_swasta,tidak_punya'],

            'kuesioner_smd.b1_ada_bumil_balita' => ['required', 'in:ibu_hamil,ibu_hamil_dan_balita,bayi_balita,tidak_ada'],
            'kuesioner_smd.b2_rencana_tempat_melahirkan' => ['nullable', 'in:rumah_sakit,bidan,dukun,rumah_sendiri'],
            'kuesioner_smd.b3_periksa_kehamilan_6_kali' => ['nullable', 'in:ya,tidak'],
            'kuesioner_smd.b4_tempat_persalinan_terakhir' => ['nullable', 'in:fasilitas_kesehatan,rumah,dukun'],
            'kuesioner_smd.b5_konsumsi_ttd' => ['nullable', 'in:ya,tidak'],
            'kuesioner_smd.b6_gangguan_kehamilan' => ['nullable', 'in:ya,tidak'],
            'kuesioner_smd.b6_gangguan_kehamilan_ket' => ['nullable', 'string', 'max:200'],
            'kuesioner_smd.b7a_kematian_bayi' => ['nullable', 'in:ya,tidak'],
            'kuesioner_smd.b7a_penyebab' => ['nullable', 'string', 'max:200'],
            'kuesioner_smd.b7b_kematian_balita' => ['nullable', 'in:ya,tidak'],
            'kuesioner_smd.b7b_penyebab' => ['nullable', 'string', 'max:200'],
            'kuesioner_smd.b7c_kematian_ibu_hamil' => ['nullable', 'in:ya,tidak'],
            'kuesioner_smd.b7c_penyebab' => ['nullable', 'string', 'max:200'],
            'kuesioner_smd.b7d_kematian_ibu_melahirkan' => ['nullable', 'in:ya,tidak'],
            'kuesioner_smd.b7d_penyebab' => ['nullable', 'string', 'max:200'],
            'kuesioner_smd.b7e_kematian_usia_produktif' => ['nullable', 'in:ya,tidak'],
            'kuesioner_smd.b7e_penyebab' => ['nullable', 'string', 'max:200'],
            'kuesioner_smd.b8_imunisasi_lengkap_atas_10_bln' => ['nullable', 'in:ya,tidak'],
            'kuesioner_smd.b8_alasan' => ['nullable', 'string', 'max:200'],
            'kuesioner_smd.b10_timbang_posyandu_8_kali' => ['nullable', 'in:ya,tidak'],
            'kuesioner_smd.b10_alasan' => ['nullable', 'string', 'max:200'],
            'kuesioner_smd.b11_balita_gizi_kurang' => ['nullable', 'in:ya,tidak'],
            'kuesioner_smd.b11_tindakan' => ['nullable', 'string', 'max:200'],
            'kuesioner_smd.b12_asi_eksklusif' => ['nullable', 'in:ya,tidak'],
            'kuesioner_smd.b12_alasan' => ['nullable', 'string', 'max:200'],
            'kuesioner_smd.b13_usia_mpasi' => ['nullable', 'in:kurang_6_bulan,lebih_sama_6_bulan'],
            'kuesioner_smd.b14_vitamin_a' => ['nullable', 'in:sudah,belum'],
            'kuesioner_smd.b15_alat_kontrasepsi' => ['nullable', 'in:ya,tidak'],
            'kuesioner_smd.b15_jenis_kb' => ['nullable', 'string', 'max:150'],
            'kuesioner_smd.b15_alasan_tidak_kb' => ['nullable', 'string', 'max:200'],
            'kuesioner_smd.b16_menu_seimbang' => ['nullable', 'in:ya,tidak'],
            'kuesioner_smd.b16_alasan' => ['nullable', 'string', 'max:200'],
            'kuesioner_smd.b17_garam_beriodium' => ['nullable', 'in:ya,tidak'],
            'kuesioner_smd.b17_alasan' => ['nullable', 'string', 'max:200'],

            'kuesioner_smd.c1_keluhan_sakit' => ['nullable', 'array'],
            'kuesioner_smd.c1_keluhan_sakit.*' => ['in:batuk_pilek,diare,gatal_gatal,lainnya,tidak_pernah'],
            'kuesioner_smd.c1_sakit_lainnya' => ['nullable', 'string', 'max:150'],
            'kuesioner_smd.c2_pengobatan_tbc' => ['required', 'in:ya_teratur,tidak_berobat,tidak_ada_tbc'],
            'kuesioner_smd.c3_hipertensi_diabetes' => ['required', 'in:hipertensi,diabetes_melitus,hipertensi_dan_diabetes,tidak_ada'],
            'kuesioner_smd.c4_minum_obat_teratur' => ['nullable', 'in:ya,tidak'],

            'kuesioner_smd.d1_sumber_air_bersih' => ['required', 'array', 'min:1'],
            'kuesioner_smd.d1_sumber_air_bersih.*' => ['in:sumur,pdam,sungai,lainnya'],
            'kuesioner_smd.d1_sumber_air_lainnya' => ['nullable', 'string', 'max:150'],
            'kuesioner_smd.d2_kualitas_air_bersih' => ['required', 'array', 'min:1'],
            'kuesioner_smd.d2_kualitas_air_bersih.*' => ['in:jernih,keruh,berasa_berbau_keruh,lainnya'],
            'kuesioner_smd.d2_kualitas_air_lainnya' => ['nullable', 'string', 'max:150'],
            'kuesioner_smd.d3_jamban_keluarga' => ['required', 'in:ya,tidak'],
            'kuesioner_smd.d4_aliran_jamban' => ['nullable', 'in:septictank,selokan,sungai,kolam_ikan'],
            'kuesioner_smd.d5_pembuangan_limbah' => ['required', 'in:tergenang_pekarangan,sawah_kebun,selokan_sungai,spal'],
            'kuesioner_smd.d6_pembuangan_sampah' => ['required', 'in:tertutup,tidak_tertutup,tidak_ada'],
            'kuesioner_smd.d7_kandang_ternak' => ['required', 'in:ada,tidak'],
            'kuesioner_smd.d7_posisi_kandang' => ['nullable', 'in:terpisah,menempel'],
            'kuesioner_smd.d8_toga_p3k' => ['required', 'in:ya_minimal_3,ya_kurang_3,tidak'],
            'kuesioner_smd.d8_alasan_tidak' => ['nullable', 'string', 'max:200'],

            'kuesioner_smd.e2_cuci_tangan_sebelum_makan' => ['required', 'in:ya,tidak'],
            'kuesioner_smd.e3_bab_di_jamban' => ['required', 'in:ya,tidak'],
            'kuesioner_smd.e4_cuci_tangan_setelah_bab' => ['required', 'in:ya,tidak'],
            'kuesioner_smd.e5_pemberantasan_sarang_nyamuk' => ['required', 'in:ya,tidak'],
            'kuesioner_smd.e6_aktivitas_fisik_30_menit' => ['required', 'in:sebagian,semua,tidak'],
            'kuesioner_smd.e7_konsumsi_buah_seminggu' => ['required', 'in:1_2_kali,3_4_kali,lebih_4_kali,tidak_pernah'],

            'kuesioner_smd.f1_tahu_posyandu_remaja' => ['nullable', 'in:ya,tidak'],
            'kuesioner_smd.f2_pernah_ke_posyandu_remaja' => ['nullable', 'in:pernah,belum'],
            'kuesioner_smd.f3_remaja_merokok' => ['nullable', 'in:ya,tidak'],
            'kuesioner_smd.f3_lama_merokok' => ['nullable', 'string', 'max:100'],
            'kuesioner_smd.f4_masalah_reproduksi' => ['nullable', 'in:ya,tidak'],
            'kuesioner_smd.f4_keterangan' => ['nullable', 'string', 'max:200'],
            'kuesioner_smd.f5_sikap_masalah' => ['nullable', 'in:bicara_orangtua,bicara_teman,diam_dipendam,perilaku_negatif,lainnya'],
            'kuesioner_smd.f5_sikap_lainnya' => ['nullable', 'string', 'max:150'],

            'kuesioner_smd.g1_ada_posyandu_lansia' => ['nullable', 'in:ya,tidak'],
            'kuesioner_smd.g2_manfaatkan_posyandu_lansia' => ['nullable', 'in:ya,tidak'],
            'kuesioner_smd.g3_penyakit_lansia' => ['nullable', 'array'],
            'kuesioner_smd.g3_penyakit_lansia.*' => ['in:rematik,hipertensi,tbc,diabetes_melitus'],
            'kuesioner_smd.g4_masalah_kesehatan_lainnya' => ['nullable', 'string', 'max:500'],

            // Opsional (tetap diterima jika ada klien lama)
            'kesehatan_lingkungan' => ['nullable', 'array'],
        ];
    }

    public function messages(): array
    {
        return [
            'nomor_kk.required' => 'Nomor KK wajib diisi.',
            'nomor_kk.digits' => 'Nomor KK harus terdiri dari tepat 16 digit angka.',
            'nomor_kk.unique' => 'Nomor KK ini sudah pernah didata sebelumnya.',
            'nama_posyandu.required' => 'Nama Posyandu wajib diisi.',
            'nama_kepala_keluarga.required' => 'Nama kepala keluarga wajib diisi.',
            'alamat_lengkap.required' => 'Alamat lengkap wajib diisi.',
            'rt.required' => 'RT wajib diisi.',
            'rw.required' => 'RW wajib diisi.',
            'desa_kelurahan.required' => 'Desa / Kelurahan wajib diisi.',
            'kecamatan.required' => 'Kecamatan wajib diisi.',
            'tanggal_pendataan.required' => 'Tanggal pendataan wajib diisi.',
            'anggota.required' => 'Minimal harus ada 1 anggota keluarga.',
            'anggota.min' => 'Minimal harus ada 1 anggota keluarga.',
            'anggota.*.nik.digits' => 'NIK anggota keluarga harus terdiri dari 16 digit angka.',
            'anggota.*.nama_lengkap.required' => 'Nama lengkap anggota keluarga wajib diisi.',
            'anggota.*.hubungan_keluarga.required' => 'Hubungan keluarga wajib dipilih.',
            'anggota.*.jenis_kelamin.required' => 'Jenis kelamin anggota wajib dipilih.',
            'anggota.*.tanggal_lahir.required' => 'Tanggal lahir anggota wajib diisi.',
            'anggota.*.tanggal_lahir.before_or_equal' => 'Tanggal lahir tidak boleh melebihi hari ini.',
            'kuesioner_smd.required' => 'Isian Kuesioner SMD (poin A sampai G) wajib dilengkapi.',
            'kuesioner_smd.a1_tempat_berobat.required' => 'Poin A.1 (tempat berobat) wajib dipilih.',
            'kuesioner_smd.a2_jaminan_kesehatan.required' => 'Poin A.2 (jaminan kesehatan) wajib dipilih.',
            'kuesioner_smd.b1_ada_bumil_balita.required' => 'Poin B.1 (status ibu hamil/balita) wajib dipilih.',
            'kuesioner_smd.c2_pengobatan_tbc.required' => 'Poin C.2 (pengobatan TBC) wajib dipilih.',
            'kuesioner_smd.c3_hipertensi_diabetes.required' => 'Poin C.3 (hipertensi/diabetes) wajib dipilih.',
            'kuesioner_smd.d1_sumber_air_bersih.required' => 'Poin D.1 (sumber air bersih) minimal pilih satu.',
            'kuesioner_smd.d2_kualitas_air_bersih.required' => 'Poin D.2 (kualitas air bersih) minimal pilih satu.',
            'kuesioner_smd.d3_jamban_keluarga.required' => 'Poin D.3 (ketersediaan jamban) wajib dipilih.',
            'kuesioner_smd.d5_pembuangan_limbah.required' => 'Poin D.5 (pembuangan air limbah) wajib dipilih.',
            'kuesioner_smd.d6_pembuangan_sampah.required' => 'Poin D.6 (pembuangan sampah) wajib dipilih.',
            'kuesioner_smd.d7_kandang_ternak.required' => 'Poin D.7 (kandang ternak) wajib dipilih.',
            'kuesioner_smd.d8_toga_p3k.required' => 'Poin D.8 (TOGA/P3K) wajib dipilih.',
            'kuesioner_smd.e2_cuci_tangan_sebelum_makan.required' => 'Poin E.1 (cuci tangan sebelum makan) wajib dipilih.',
            'kuesioner_smd.e3_bab_di_jamban.required' => 'Poin E.2 (BAB di jamban) wajib dipilih.',
            'kuesioner_smd.e4_cuci_tangan_setelah_bab.required' => 'Poin E.3 (cuci tangan setelah BAB) wajib dipilih.',
            'kuesioner_smd.e5_pemberantasan_sarang_nyamuk.required' => 'Poin E.4 (pemberantasan sarang nyamuk) wajib dipilih.',
            'kuesioner_smd.e6_aktivitas_fisik_30_menit.required' => 'Poin E.5 (aktivitas fisik 30 menit) wajib dipilih.',
            'kuesioner_smd.e7_konsumsi_buah_seminggu.required' => 'Poin E.6 (konsumsi buah seminggu) wajib dipilih.',
        ];
    }
}
