export type PeranPengguna = 'kader' | 'petugas_puskesmas';

export type KepemilikanJkn = 'semua_terdaftar' | 'sebagian_terdaftar' | 'belum_terdaftar';

export type HubunganKeluarga = 'kepala_keluarga' | 'istri' | 'suami' | 'anak' | 'orang_tua' | 'lainnya';

export type GolonganDarah = 'A' | 'B' | 'AB' | 'O' | 'tidak_tahu';

export type StatusPerkawinan = 'belum_kawin' | 'kawin' | 'cerai_hidup' | 'cerai_mati';

export type YaTidak = 'ya' | 'tidak';

export interface MasterWilayahItem {
    id?: number;
    kode?: string;
    dusun_lingkungan: string;
    desa_kelurahan: string;
    kecamatan: string;
    kabupaten_kota: string;
    provinsi?: string;
}

export interface WilayahOpsiItem {
    kode?: string;
    nama: string;
    provinsi?: string | null;
    kabupaten_kota?: string | null;
    kecamatan?: string | null;
}

export interface KuesionerSmdInput {
    // A. Akses Pelayanan & Pembiayaan Kesehatan
    a1_tempat_berobat: 'fasilitas_kesehatan' | 'tradisional' | 'diobati_sendiri' | 'lainnya';
    a1_tempat_berobat_lainnya: string;
    a2_jaminan_kesehatan: 'bpjs_kis' | 'asuransi_swasta' | 'tidak_punya';

    // B. Kesehatan Ibu dan Anak, KB, Gizi dan Imunisasi
    b1_ada_bumil_balita: 'ibu_hamil' | 'ibu_hamil_dan_balita' | 'bayi_balita' | 'tidak_ada';
    b2_rencana_tempat_melahirkan: '' | 'rumah_sakit' | 'bidan' | 'dukun' | 'rumah_sendiri';
    b3_periksa_kehamilan_6_kali: '' | YaTidak;
    b4_tempat_persalinan_terakhir: '' | 'fasilitas_kesehatan' | 'rumah' | 'dukun';
    b5_konsumsi_ttd: '' | YaTidak;
    b6_gangguan_kehamilan: '' | YaTidak;
    b6_gangguan_kehamilan_ket: string;
    b7a_kematian_bayi: '' | YaTidak;
    b7a_penyebab: string;
    b7b_kematian_balita: '' | YaTidak;
    b7b_penyebab: string;
    b7c_kematian_ibu_hamil: '' | YaTidak;
    b7c_penyebab: string;
    b7d_kematian_ibu_melahirkan: '' | YaTidak;
    b7d_penyebab: string;
    b7e_kematian_usia_produktif: '' | YaTidak;
    b7e_penyebab: string;
    b8_imunisasi_lengkap_atas_10_bln: '' | YaTidak;
    b8_alasan: string;
    b10_timbang_posyandu_8_kali: '' | YaTidak;
    b10_alasan: string;
    b11_balita_gizi_kurang: '' | YaTidak;
    b11_tindakan: string;
    b12_asi_eksklusif: '' | YaTidak;
    b12_alasan: string;
    b13_usia_mpasi: '' | 'kurang_6_bulan' | 'lebih_sama_6_bulan';
    b14_vitamin_a: '' | 'sudah' | 'belum';
    b15_alat_kontrasepsi: '' | YaTidak;
    b15_jenis_kb: string;
    b15_alasan_tidak_kb: string;
    b16_menu_seimbang: '' | YaTidak;
    b16_alasan: string;
    b17_garam_beriodium: '' | YaTidak;
    b17_alasan: string;

    // C. Surveilans
    c1_keluhan_sakit: Array<'batuk_pilek' | 'diare' | 'gatal_gatal' | 'lainnya' | 'tidak_pernah'>;
    c1_sakit_lainnya: string;
    c2_pengobatan_tbc: 'ya_teratur' | 'tidak_berobat' | 'tidak_ada_tbc';
    c3_hipertensi_diabetes: 'hipertensi' | 'diabetes_melitus' | 'hipertensi_dan_diabetes' | 'tidak_ada';
    c4_minum_obat_teratur: '' | YaTidak;

    // D. Rumah dan Lingkungan
    d1_sumber_air_bersih: Array<'sumur' | 'pdam' | 'sungai' | 'lainnya'>;
    d1_sumber_air_lainnya: string;
    d2_kualitas_air_bersih: Array<'jernih' | 'keruh' | 'berasa_berbau_keruh' | 'lainnya'>;
    d2_kualitas_air_lainnya: string;
    d3_jamban_keluarga: YaTidak;
    d4_aliran_jamban: '' | 'septictank' | 'selokan' | 'sungai' | 'kolam_ikan';
    d5_pembuangan_limbah: 'tergenang_pekarangan' | 'sawah_kebun' | 'selokan_sungai' | 'spal';
    d6_pembuangan_sampah: 'tertutup' | 'tidak_tertutup' | 'tidak_ada';
    d7_kandang_ternak: 'ada' | 'tidak';
    d7_posisi_kandang: '' | 'terpisah' | 'menempel';
    d8_toga_p3k: 'ya_minimal_3' | 'ya_kurang_3' | 'tidak';
    d8_alasan_tidak: string;

    // E. Perilaku Anggota Keluarga
    e2_cuci_tangan_sebelum_makan: YaTidak;
    e3_bab_di_jamban: YaTidak;
    e4_cuci_tangan_setelah_bab: YaTidak;
    e5_pemberantasan_sarang_nyamuk: YaTidak;
    e6_aktivitas_fisik_30_menit: 'sebagian' | 'semua' | 'tidak';
    e7_konsumsi_buah_seminggu: '1_2_kali' | '3_4_kali' | 'lebih_4_kali' | 'tidak_pernah';

    // F. Kesehatan Remaja
    f1_tahu_posyandu_remaja: '' | YaTidak;
    f2_pernah_ke_posyandu_remaja: '' | 'pernah' | 'belum';
    f3_remaja_merokok: '' | YaTidak;
    f3_lama_merokok: string;
    f4_masalah_reproduksi: '' | YaTidak;
    f4_keterangan: string;
    f5_sikap_masalah: '' | 'bicara_orangtua' | 'bicara_teman' | 'diam_dipendam' | 'perilaku_negatif' | 'lainnya';
    f5_sikap_lainnya: string;

    // G. Kesehatan Lansia
    g1_ada_posyandu_lansia: '' | YaTidak;
    g2_manfaatkan_posyandu_lansia: '' | YaTidak;
    g3_penyakit_lansia: Array<'rematik' | 'hipertensi' | 'tbc' | 'diabetes_melitus'>;
    g4_masalah_kesehatan_lainnya: string;
}

export interface Pengguna {
    id: number;
    nama_lengkap: string;
    email: string;
    no_hp: string | null;
    peran: PeranPengguna;
    label_peran: string;
    wilayah_tugas: string | null;
    foto_profil: string | null;
    status_aktif: boolean;
    terhubung_google: boolean;
    dibuat_pada?: string;
}

export interface AnggotaKeluargaInput {
    id?: number;
    nik: string;
    nama_lengkap: string;
    hubungan_keluarga: HubunganKeluarga;
    jenis_kelamin: 'L' | 'P';
    tempat_lahir: string;
    tanggal_lahir: string;
    agama: string;
    usia_tahun?: number | null;
    usia_lengkap?: string | null;
    golongan_darah: GolonganDarah;
    status_perkawinan: StatusPerkawinan;
    pendidikan_terakhir: string;
    pekerjaan: string;
    kepemilikan_bpjs: boolean;
    nomor_bpjs: string;
    status_hamil: boolean;
    status_balita: boolean;
    status_lansia: boolean;
    riwayat_penyakit: string;
    status_vaksin_imunisasi: string;
}

export interface KesehatanLingkunganInput {
    id?: number;
    sumber_air_bersih: string;
    akses_air_layak: boolean;
    ketersediaan_jamban: boolean;
    jenis_jamban: string;
    pembuangan_limbah: string;
    pengelolaan_sampah: string;
    kondisi_ventilasi: string;
    kondisi_lantai: string;
    ada_perokok_dalam_rumah: boolean;
    catatan_lingkungan: string;
}

export interface KeluargaPayload {
    nomor_kk: string;
    no_urut?: string | null;
    nama_posyandu: string;
    nama_kepala_keluarga: string;
    tanggal_lahir_kepala?: string | null;
    umur_kepala?: number | null;
    jenis_kelamin_kepala?: 'L' | 'P' | null;
    agama_kepala?: string | null;
    pendidikan_kepala?: string | null;
    pekerjaan_kepala?: string | null;
    alamat_lengkap: string;
    rt: string;
    rw: string;
    dusun_lingkungan: string;
    desa_kelurahan: string;
    kecamatan: string;
    kabupaten_kota: string;
    no_hp_keluarga: string;
    email_kepala?: string | null;
    kepemilikan_jkn: KepemilikanJkn;
    nomor_bpjs_kepala?: string | null;
    tanggal_pendataan: string;
    catatan_kader: string;
    anggota: AnggotaKeluargaInput[];
    kuesioner_smd: KuesionerSmdInput;
    kesehatan_lingkungan?: KesehatanLingkunganInput;
}

export interface DataKeluarga extends KeluargaPayload {
    id: number;
    id_kader: number;
    dibuat_pada: string;
    diperbarui_pada: string;
    jumlah_anggota?: number;
    kader?: {
        id: number;
        nama_lengkap: string;
        email: string;
        no_hp: string | null;
        wilayah_tugas: string | null;
    };
}

export interface StatistikDasbor {
    total_keluarga: number;
    total_anggota: number;
    jumlah_laki_laki?: number;
    jumlah_perempuan?: number;
    jumlah_balita: number;
    jumlah_ibu_hamil: number;
    jumlah_lansia: number;
    rumah_tanpa_jamban: number;
    rumah_dengan_perokok: number;
}

export interface RekapDesaItem {
    desa_kelurahan: string;
    total: number;
    jumlah_kk: number;
    jumlah_jiwa: number;
    jumlah_laki_laki: number;
    jumlah_perempuan: number;
}

export interface RingkasanDasborResponse {
    statistik: StatistikDasbor;
    pendataan_terbaru: DataKeluarga[];
    total_kader_aktif?: number;
    rekap_per_desa?: RekapDesaItem[];
    rekap_per_kader?: Array<{
        id: number;
        nama_lengkap: string;
        wilayah_tugas: string | null;
        jumlah_keluarga: number;
    }>;
}

export interface DaftarKeluargaResponse {
    data: DataKeluarga[];
    meta: {
        halaman_sekarang: number;
        halaman_terakhir: number;
        per_halaman: number;
        total: number;
    };
    filter_opsi: {
        desa_kelurahan: string[];
        kader: Array<{
            id: number;
            nama_lengkap: string;
            wilayah_tugas: string | null;
        }>;
    };
}

export interface AntreanOfflineKeluarga {
    id_lokal: string;
    dibuat_pada: string;
    payload: KeluargaPayload;
    pesan_gagal?: string | null;
}
