import { KuesionerSmdInput } from '@/src/types/pendataan';

export const OPSI_AGAMA = [
    'Islam',
    'Kristen',
    'Katolik',
    'Hindu',
    'Buddha',
    'Konghucu',
    'Lainnya',
] as const;

export const OPSI_PENDIDIKAN = [
    { nilai: 'Belum Sekolah', label: 'Belum Sekolah' },
    { nilai: 'TK/PAUD', label: 'TK / PAUD' },
    { nilai: 'SD', label: 'SD / Sederajat' },
    { nilai: 'SMP', label: 'SMP / Sederajat' },
    { nilai: 'SMA/SMK', label: 'SMA / SMK / Sederajat' },
    { nilai: 'D3', label: 'Diploma (D1–D3)' },
    { nilai: 'S1', label: 'Sarjana (S1)' },
    { nilai: 'S2/S3', label: 'Pascasarjana (S2/S3)' },
] as const;

export const OPSI_PEKERJAAN = [
    'Ibu Rumah Tangga',
    'Petani',
    'Buruh Harian',
    'Wiraswasta',
    'Pedagang',
    'Karyawan Swasta',
    'PNS / TNI / Polri',
    'Guru / Tenaga Pendidik',
    'Pelajar / Mahasiswa',
    'Pensiunan',
    'Tidak / Belum Bekerja',
] as const;

export const LABEL_HUBUNGAN: Record<string, string> = {
    kepala_keluarga: 'Kepala Keluarga',
    istri: 'Istri',
    suami: 'Suami',
    anak: 'Anak',
    orang_tua: 'Orang Tua',
    lainnya: 'Lainnya',
};

export const LABEL_JKN: Record<string, string> = {
    semua_terdaftar: 'Semua Anggota Terdaftar JKN',
    sebagian_terdaftar: 'Sebagian Terdaftar JKN',
    belum_terdaftar: 'Belum Terdaftar JKN',
};

export const LABEL_A1_BEROBAT: Record<string, string> = {
    fasilitas_kesehatan: 'Fasilitas Kesehatan',
    tradisional: 'Tradisional (Dukun / Alternatif)',
    diobati_sendiri: 'Diobati Sendiri',
    lainnya: 'Lain-lain',
};

export const LABEL_A2_JAMINAN: Record<string, string> = {
    bpjs_kis: 'BPJS / KIS',
    asuransi_swasta: 'Asuransi Swasta',
    tidak_punya: 'Tidak Punya',
};

export const LABEL_B1_BUMIL_BALITA: Record<string, string> = {
    ibu_hamil: 'Ya, ada Ibu Hamil',
    ibu_hamil_dan_balita: 'Ya, ada Ibu Hamil dan Balita',
    bayi_balita: 'Ya, ada Bayi / Balita',
    tidak_ada: 'Tidak ada',
};

export const LABEL_B2_TEMPAT_LAHIR: Record<string, string> = {
    rumah_sakit: 'Rumah Sakit',
    bidan: 'Bidan',
    dukun: 'Dukun',
    rumah_sendiri: 'Rumah Sendiri',
};

export const LABEL_B4_PERSALINAN: Record<string, string> = {
    fasilitas_kesehatan: 'Fasilitas Kesehatan (RS/Poned/BPM)',
    rumah: 'Rumah',
    dukun: 'Dukun',
};

export const LABEL_B13_MPASI: Record<string, string> = {
    kurang_6_bulan: '< 6 Bulan',
    lebih_sama_6_bulan: '>= 6 Bulan',
};

export const LABEL_C1_SAKIT: Record<string, string> = {
    batuk_pilek: 'Batuk, Pilek',
    diare: 'Diare',
    gatal_gatal: 'Gatal-gatal',
    lainnya: 'Yang Lain',
    tidak_pernah: 'Tidak Pernah',
};

export const LABEL_C2_TBC: Record<string, string> = {
    ya_teratur: 'Ya, Berobat teratur',
    tidak_berobat: 'Tidak Berobat',
    tidak_ada_tbc: 'Tidak ada anggota keluarga yang menderita TBC',
};

export const LABEL_C3_PTM: Record<string, string> = {
    hipertensi: 'Hipertensi',
    diabetes_melitus: 'Diabetes Melitus',
    hipertensi_dan_diabetes: 'Hipertensi & Diabetes',
    tidak_ada: 'Tidak Ada',
};

export const LABEL_D1_AIR: Record<string, string> = {
    sumur: 'Sumur',
    pdam: 'PDAM',
    sungai: 'Sungai',
    lainnya: 'Lainnya',
};

export const LABEL_D2_KUALITAS_AIR: Record<string, string> = {
    jernih: 'Tidak berasa, tidak berbau, tidak berwarna',
    keruh: 'Tidak berasa, tidak berbau tetapi keruh',
    berasa_berbau_keruh: 'Berasa, berbau dan keruh',
    lainnya: 'Lainnya',
};

export const LABEL_D4_JAMBAN: Record<string, string> = {
    septictank: 'Septictank',
    selokan: 'Selokan',
    sungai: 'Sungai',
    kolam_ikan: 'Kolam Ikan',
};

export const LABEL_D5_LIMBAH: Record<string, string> = {
    tergenang_pekarangan: 'Tergenang di pekarangan',
    sawah_kebun: 'Ke sawah atau kebun',
    selokan_sungai: 'Ke selokan atau Sungai',
    spal: 'Sarana pembuangan khusus / SPAL',
};

export const LABEL_D6_SAMPAH: Record<string, string> = {
    tertutup: 'Tempat sampah tertutup',
    tidak_tertutup: 'Tempat sampah tidak tertutup',
    tidak_ada: 'Tidak ada tempat pembuangan sampah',
};

export const LABEL_D7_POSISI: Record<string, string> = {
    terpisah: 'Terpisah dari rumah',
    menempel: 'Menempel / menjadi satu dengan rumah',
};

export const LABEL_D8_TOGA: Record<string, string> = {
    ya_minimal_3: 'Ya, Minimal 3 jenis',
    ya_kurang_3: 'Ya, kurang dari 3 jenis',
    tidak: 'Tidak',
};

export const LABEL_E6_AKTIVITAS: Record<string, string> = {
    sebagian: 'Ya, hanya sebagian anggota keluarga',
    semua: 'Ya, semua anggota keluarga',
    tidak: 'Tidak',
};

export const LABEL_E7_BUAH: Record<string, string> = {
    '1_2_kali': '1–2 kali',
    '3_4_kali': '3–4 kali',
    lebih_4_kali: 'Lebih dari 4 kali',
    tidak_pernah: 'Tidak Pernah',
};

export const LABEL_F5_SIKAP: Record<string, string> = {
    bicara_orangtua: 'Berbicara dengan orangtua dan keluarga',
    bicara_teman: 'Berbicara kepada teman',
    diam_dipendam: 'Diam saja dipendam sendiri',
    perilaku_negatif: 'Mengalihkan ke perilaku negatif (merokok, mabuk dll)',
    lainnya: 'Lainnya',
};

export const LABEL_G3_LANSIA: Record<string, string> = {
    rematik: 'Rematik',
    hipertensi: 'Hipertensi (Darah Tinggi)',
    tbc: 'TBC',
    diabetes_melitus: 'Diabetes Melitus (Kencing Manis)',
};

export const KUESIONER_SMD_DEFAULT: KuesionerSmdInput = {
    a1_tempat_berobat: 'fasilitas_kesehatan',
    a1_tempat_berobat_lainnya: '',
    a2_jaminan_kesehatan: 'bpjs_kis',
    b1_ada_bumil_balita: 'tidak_ada',
    b2_rencana_tempat_melahirkan: '',
    b3_periksa_kehamilan_6_kali: '',
    b4_tempat_persalinan_terakhir: '',
    b5_konsumsi_ttd: '',
    b6_gangguan_kehamilan: '',
    b6_gangguan_kehamilan_ket: '',
    b7a_kematian_bayi: 'tidak',
    b7a_penyebab: '',
    b7b_kematian_balita: 'tidak',
    b7b_penyebab: '',
    b7c_kematian_ibu_hamil: 'tidak',
    b7c_penyebab: '',
    b7d_kematian_ibu_melahirkan: 'tidak',
    b7d_penyebab: '',
    b7e_kematian_usia_produktif: 'tidak',
    b7e_penyebab: '',
    b8_imunisasi_lengkap_atas_10_bln: '',
    b8_alasan: '',
    b10_timbang_posyandu_8_kali: '',
    b10_alasan: '',
    b11_balita_gizi_kurang: '',
    b11_tindakan: '',
    b12_asi_eksklusif: '',
    b12_alasan: '',
    b13_usia_mpasi: '',
    b14_vitamin_a: '',
    b15_alat_kontrasepsi: '',
    b15_jenis_kb: '',
    b15_alasan_tidak_kb: '',
    b16_menu_seimbang: 'ya',
    b16_alasan: '',
    b17_garam_beriodium: 'ya',
    b17_alasan: '',
    c1_keluhan_sakit: ['tidak_pernah'],
    c1_sakit_lainnya: '',
    c2_pengobatan_tbc: 'tidak_ada_tbc',
    c3_hipertensi_diabetes: 'tidak_ada',
    c4_minum_obat_teratur: '',
    d1_sumber_air_bersih: ['pdam'],
    d1_sumber_air_lainnya: '',
    d2_kualitas_air_bersih: ['jernih'],
    d2_kualitas_air_lainnya: '',
    d3_jamban_keluarga: 'ya',
    d4_aliran_jamban: 'septictank',
    d5_pembuangan_limbah: 'spal',
    d6_pembuangan_sampah: 'tertutup',
    d7_kandang_ternak: 'tidak',
    d7_posisi_kandang: '',
    d8_toga_p3k: 'ya_minimal_3',
    d8_alasan_tidak: '',
    e2_cuci_tangan_sebelum_makan: 'ya',
    e3_bab_di_jamban: 'ya',
    e4_cuci_tangan_setelah_bab: 'ya',
    e5_pemberantasan_sarang_nyamuk: 'ya',
    e6_aktivitas_fisik_30_menit: 'sebagian',
    e7_konsumsi_buah_seminggu: '1_2_kali',
    f1_tahu_posyandu_remaja: '',
    f2_pernah_ke_posyandu_remaja: '',
    f3_remaja_merokok: '',
    f3_lama_merokok: '',
    f4_masalah_reproduksi: '',
    f4_keterangan: '',
    f5_sikap_masalah: '',
    f5_sikap_lainnya: '',
    g1_ada_posyandu_lansia: '',
    g2_manfaatkan_posyandu_lansia: '',
    g3_penyakit_lansia: [],
    g4_masalah_kesehatan_lainnya: '',
};

export function gabungKuesionerSmd(data?: Partial<KuesionerSmdInput> | null): KuesionerSmdInput {
    return {
        ...KUESIONER_SMD_DEFAULT,
        ...(data || {}),
        a1_tempat_berobat_lainnya: data?.a1_tempat_berobat_lainnya ?? '',
        b2_rencana_tempat_melahirkan: data?.b2_rencana_tempat_melahirkan ?? '',
        b3_periksa_kehamilan_6_kali: data?.b3_periksa_kehamilan_6_kali ?? '',
        b4_tempat_persalinan_terakhir: data?.b4_tempat_persalinan_terakhir ?? '',
        b5_konsumsi_ttd: data?.b5_konsumsi_ttd ?? '',
        b6_gangguan_kehamilan: data?.b6_gangguan_kehamilan ?? '',
        b6_gangguan_kehamilan_ket: data?.b6_gangguan_kehamilan_ket ?? '',
        b7a_kematian_bayi: data?.b7a_kematian_bayi ?? 'tidak',
        b7a_penyebab: data?.b7a_penyebab ?? '',
        b7b_kematian_balita: data?.b7b_kematian_balita ?? 'tidak',
        b7b_penyebab: data?.b7b_penyebab ?? '',
        b7c_kematian_ibu_hamil: data?.b7c_kematian_ibu_hamil ?? 'tidak',
        b7c_penyebab: data?.b7c_penyebab ?? '',
        b7d_kematian_ibu_melahirkan: data?.b7d_kematian_ibu_melahirkan ?? 'tidak',
        b7d_penyebab: data?.b7d_penyebab ?? '',
        b7e_kematian_usia_produktif: data?.b7e_kematian_usia_produktif ?? 'tidak',
        b7e_penyebab: data?.b7e_penyebab ?? '',
        b8_imunisasi_lengkap_atas_10_bln: data?.b8_imunisasi_lengkap_atas_10_bln ?? '',
        b8_alasan: data?.b8_alasan ?? '',
        b10_timbang_posyandu_8_kali: data?.b10_timbang_posyandu_8_kali ?? '',
        b10_alasan: data?.b10_alasan ?? '',
        b11_balita_gizi_kurang: data?.b11_balita_gizi_kurang ?? '',
        b11_tindakan: data?.b11_tindakan ?? '',
        b12_asi_eksklusif: data?.b12_asi_eksklusif ?? '',
        b12_alasan: data?.b12_alasan ?? '',
        b13_usia_mpasi: data?.b13_usia_mpasi ?? '',
        b14_vitamin_a: data?.b14_vitamin_a ?? '',
        b15_alat_kontrasepsi: data?.b15_alat_kontrasepsi ?? '',
        b15_jenis_kb: data?.b15_jenis_kb ?? '',
        b15_alasan_tidak_kb: data?.b15_alasan_tidak_kb ?? '',
        b16_menu_seimbang: data?.b16_menu_seimbang ?? 'ya',
        b16_alasan: data?.b16_alasan ?? '',
        b17_garam_beriodium: data?.b17_garam_beriodium ?? 'ya',
        b17_alasan: data?.b17_alasan ?? '',
        c1_keluhan_sakit: data?.c1_keluhan_sakit?.length ? data.c1_keluhan_sakit : ['tidak_pernah'],
        c1_sakit_lainnya: data?.c1_sakit_lainnya ?? '',
        c4_minum_obat_teratur: data?.c4_minum_obat_teratur ?? '',
        d1_sumber_air_bersih: data?.d1_sumber_air_bersih?.length ? data.d1_sumber_air_bersih : ['pdam'],
        d1_sumber_air_lainnya: data?.d1_sumber_air_lainnya ?? '',
        d2_kualitas_air_bersih: data?.d2_kualitas_air_bersih?.length ? data.d2_kualitas_air_bersih : ['jernih'],
        d2_kualitas_air_lainnya: data?.d2_kualitas_air_lainnya ?? '',
        d4_aliran_jamban: data?.d4_aliran_jamban ?? '',
        d7_posisi_kandang: data?.d7_posisi_kandang ?? '',
        d8_alasan_tidak: data?.d8_alasan_tidak ?? '',
        f1_tahu_posyandu_remaja: data?.f1_tahu_posyandu_remaja ?? '',
        f2_pernah_ke_posyandu_remaja: data?.f2_pernah_ke_posyandu_remaja ?? '',
        f3_remaja_merokok: data?.f3_remaja_merokok ?? '',
        f3_lama_merokok: data?.f3_lama_merokok ?? '',
        f4_masalah_reproduksi: data?.f4_masalah_reproduksi ?? '',
        f4_keterangan: data?.f4_keterangan ?? '',
        f5_sikap_masalah: data?.f5_sikap_masalah ?? '',
        f5_sikap_lainnya: data?.f5_sikap_lainnya ?? '',
        g1_ada_posyandu_lansia: data?.g1_ada_posyandu_lansia ?? '',
        g2_manfaatkan_posyandu_lansia: data?.g2_manfaatkan_posyandu_lansia ?? '',
        g3_penyakit_lansia: data?.g3_penyakit_lansia ?? [],
        g4_masalah_kesehatan_lainnya: data?.g4_masalah_kesehatan_lainnya ?? '',
    };
}

function parseTanggalLokal(tanggal?: string | null): Date | null {
    if (!tanggal) return null;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(tanggal.trim());
    if (match) {
        const tahun = Number(match[1]);
        const bulan = Number(match[2]) - 1;
        const hari = Number(match[3]);
        const d = new Date(tahun, bulan, hari);
        return Number.isNaN(d.getTime()) ? null : d;
    }
    const d = new Date(tanggal);
    return Number.isNaN(d.getTime()) ? null : d;
}

export interface UsiaLengkap {
    tahun: number;
    bulan: number;
    hari: number;
    teks: string;
}

export function hitungUsiaLengkap(tanggalLahir?: string | null): UsiaLengkap | null {
    const lahir = parseTanggalLokal(tanggalLahir);
    if (!lahir) return null;

    const sekarang = new Date();
    const hariIni = new Date(sekarang.getFullYear(), sekarang.getMonth(), sekarang.getDate());
    if (lahir > hariIni) return null;

    let tahun = hariIni.getFullYear() - lahir.getFullYear();
    let bulan = hariIni.getMonth() - lahir.getMonth();
    let hari = hariIni.getDate() - lahir.getDate();

    let refTahun = hariIni.getFullYear();
    let refBulan = hariIni.getMonth();
    while (hari < 0) {
        const jumlahHariBulanSebelumnya = new Date(refTahun, refBulan, 0).getDate();
        hari += jumlahHariBulanSebelumnya;
        bulan -= 1;
        if (refBulan === 0) {
            refBulan = 11;
            refTahun -= 1;
        } else {
            refBulan -= 1;
        }
    }

    if (bulan < 0) {
        bulan += 12;
        tahun -= 1;
    }

    return {
        tahun,
        bulan,
        hari,
        teks: `${tahun} tahun ${bulan} bulan ${hari} hari`,
    };
}

export function hitungUsiaTahun(tanggalLahir?: string | null): number | null {
    return hitungUsiaLengkap(tanggalLahir)?.tahun ?? null;
}

export function formatTanggalIndonesia(tanggal?: string | null): string {
    if (!tanggal) return '-';
    const d = parseTanggalLokal(tanggal);
    if (!d) return tanggal;
    return d.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}
