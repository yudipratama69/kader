import React from 'react';
import { KuesionerSmdInput } from '@/src/types/pendataan';
import {
    LABEL_A1_BEROBAT,
    LABEL_A2_JAMINAN,
    LABEL_B1_BUMIL_BALITA,
    LABEL_B2_TEMPAT_LAHIR,
    LABEL_B4_PERSALINAN,
    LABEL_C1_SAKIT,
    LABEL_C2_TBC,
    LABEL_C3_PTM,
    LABEL_D1_AIR,
    LABEL_D2_KUALITAS_AIR,
    LABEL_D4_JAMBAN,
    LABEL_D5_LIMBAH,
    LABEL_D6_SAMPAH,
    LABEL_D7_POSISI,
    LABEL_D8_TOGA,

    LABEL_E6_AKTIVITAS,
    LABEL_E7_BUAH,
    LABEL_F5_SIKAP,
    LABEL_G3_LANSIA,
} from '@/src/utils/labelPendataan';

interface RingkasanKuesionerSmdProps {
    smd?: Partial<KuesionerSmdInput> | null;
}

const fmtYaTidak = (v?: string | null) => (v === 'ya' ? 'Ya' : v === 'tidak' ? 'Tidak' : '-');

const RingkasanKuesionerSmd: React.FC<RingkasanKuesionerSmdProps> = ({ smd }) => {
    if (!smd) {
        return <p className="text-xs text-white-dark">Isian Kuesioner SMD (A–G) belum tersedia.</p>;
    }

    const daftarKematian = [
        smd.b7a_kematian_bayi === 'ya' ? `Bayi (${smd.b7a_penyebab || '-'})` : null,
        smd.b7b_kematian_balita === 'ya' ? `Balita (${smd.b7b_penyebab || '-'})` : null,
        smd.b7c_kematian_ibu_hamil === 'ya' ? `Ibu Hamil (${smd.b7c_penyebab || '-'})` : null,
        smd.b7d_kematian_ibu_melahirkan === 'ya' ? `Ibu Melahirkan (${smd.b7d_penyebab || '-'})` : null,
        smd.b7e_kematian_usia_produktif === 'ya' ? `Usia Produktif (${smd.b7e_penyebab || '-'})` : null,
    ].filter(Boolean);

    return (
        <div className="grid grid-cols-1 gap-3 text-xs md:grid-cols-2">
            {/* A */}
            <div className="rounded-xl border border-white-light p-3 dark:border-[#1b2e4b]">
                <h4 className="mb-1.5 font-extrabold text-primary">A. Akses Pelayanan &amp; Pembiayaan</h4>
                <ul className="space-y-1">
                    <li>
                        <strong>Tempat Berobat:</strong> {LABEL_A1_BEROBAT[smd.a1_tempat_berobat || ''] || '-'}
                        {smd.a1_tempat_berobat === 'lainnya' && smd.a1_tempat_berobat_lainnya ? ` (${smd.a1_tempat_berobat_lainnya})` : ''}
                    </li>
                    <li>
                        <strong>Jaminan Kesehatan:</strong> {LABEL_A2_JAMINAN[smd.a2_jaminan_kesehatan || ''] || '-'}
                    </li>
                </ul>
            </div>

            {/* B */}
            <div className="rounded-xl border border-white-light p-3 dark:border-[#1b2e4b]">
                <h4 className="mb-1.5 font-extrabold text-primary">B. KIA, KB, Gizi &amp; Imunisasi</h4>
                <ul className="space-y-1">
                    <li>
                        <strong>Bumil / Balita:</strong> {LABEL_B1_BUMIL_BALITA[smd.b1_ada_bumil_balita || ''] || '-'}
                    </li>
                    {smd.b2_rencana_tempat_melahirkan && (
                        <li>
                            <strong>Rencana Tempat Lahir:</strong> {LABEL_B2_TEMPAT_LAHIR[smd.b2_rencana_tempat_melahirkan] || '-'}
                        </li>
                    )}
                    {smd.b3_periksa_kehamilan_6_kali && (
                        <li>
                            <strong>Periksa Hamil ≥6x:</strong> {fmtYaTidak(smd.b3_periksa_kehamilan_6_kali)} •{' '}
                            <strong>TTD:</strong> {fmtYaTidak(smd.b5_konsumsi_ttd)}
                        </li>
                    )}
                    {smd.b4_tempat_persalinan_terakhir && (
                        <li>
                            <strong>Persalinan Terakhir:</strong> {LABEL_B4_PERSALINAN[smd.b4_tempat_persalinan_terakhir] || '-'}
                        </li>
                    )}
                    <li>
                        <strong>Riwayat Kematian:</strong> {daftarKematian.length > 0 ? daftarKematian.join(', ') : 'Tidak ada'}
                    </li>
                    {smd.b12_asi_eksklusif && (
                        <li>
                            <strong>ASI Eksklusif:</strong> {fmtYaTidak(smd.b12_asi_eksklusif)} • <strong>Vit A:</strong>{' '}
                            {smd.b14_vitamin_a || '-'}
                        </li>
                    )}
                    {smd.b15_alat_kontrasepsi && (
                        <li>
                            <strong>KB:</strong> {fmtYaTidak(smd.b15_alat_kontrasepsi)}
                            {smd.b15_alat_kontrasepsi === 'ya' && smd.b15_jenis_kb ? ` (${smd.b15_jenis_kb})` : ''}
                            {smd.b15_alat_kontrasepsi === 'tidak' && smd.b15_alasan_tidak_kb ? ` (${smd.b15_alasan_tidak_kb})` : ''}
                        </li>
                    )}
                    <li>
                        <strong>Menu Seimbang:</strong> {fmtYaTidak(smd.b16_menu_seimbang)} • <strong>Garam Beriodium:</strong>{' '}
                        {fmtYaTidak(smd.b17_garam_beriodium)}
                    </li>
                </ul>
            </div>

            {/* C */}
            <div className="rounded-xl border border-white-light p-3 dark:border-[#1b2e4b]">
                <h4 className="mb-1.5 font-extrabold text-primary">C. Surveilans</h4>
                <ul className="space-y-1">
                    <li>
                        <strong>Sakit 3 Bln Terakhir:</strong>{' '}
                        {smd.c1_keluhan_sakit?.length
                            ? smd.c1_keluhan_sakit.map((k) => LABEL_C1_SAKIT[k] || k).join(', ')
                            : '-'}
                        {smd.c1_sakit_lainnya ? ` (${smd.c1_sakit_lainnya})` : ''}
                    </li>
                    <li>
                        <strong>TBC 6 Bulan:</strong> {LABEL_C2_TBC[smd.c2_pengobatan_tbc || ''] || '-'}
                    </li>
                    <li>
                        <strong>Hipertensi / DM:</strong> {LABEL_C3_PTM[smd.c3_hipertensi_diabetes || ''] || '-'}
                        {smd.c4_minum_obat_teratur ? ` (Obat teratur: ${fmtYaTidak(smd.c4_minum_obat_teratur)})` : ''}
                    </li>
                </ul>
            </div>

            {/* D */}
            <div className="rounded-xl border border-white-light p-3 dark:border-[#1b2e4b]">
                <h4 className="mb-1.5 font-extrabold text-primary">D. Rumah dan Lingkungan</h4>
                <ul className="space-y-1">
                    <li>
                        <strong>Air Bersih:</strong>{' '}
                        {smd.d1_sumber_air_bersih?.length
                            ? smd.d1_sumber_air_bersih.map((k) => LABEL_D1_AIR[k] || k).join(', ')
                            : '-'}
                        {smd.d1_sumber_air_lainnya ? ` (${smd.d1_sumber_air_lainnya})` : ''}
                    </li>
                    <li>
                        <strong>Kualitas Air:</strong>{' '}
                        {smd.d2_kualitas_air_bersih?.length
                            ? smd.d2_kualitas_air_bersih.map((k) => LABEL_D2_KUALITAS_AIR[k] || k).join(', ')
                            : '-'}
                    </li>
                    <li>
                        <strong>Jamban:</strong> {fmtYaTidak(smd.d3_jamban_keluarga)}{' '}
                        {smd.d4_aliran_jamban ? `(${LABEL_D4_JAMBAN[smd.d4_aliran_jamban] || smd.d4_aliran_jamban})` : ''}
                    </li>
                    <li>
                        <strong>Limbah:</strong> {LABEL_D5_LIMBAH[smd.d5_pembuangan_limbah || ''] || '-'} •{' '}
                        <strong>Sampah:</strong> {LABEL_D6_SAMPAH[smd.d6_pembuangan_sampah || ''] || '-'}
                    </li>
                    <li>
                        <strong>Kandang Ternak:</strong> {smd.d7_kandang_ternak === 'ada' ? `Ada (${LABEL_D7_POSISI[smd.d7_posisi_kandang || ''] || '-'})` : 'Tidak Ada'} •{' '}
                        <strong>TOGA/P3K:</strong> {LABEL_D8_TOGA[smd.d8_toga_p3k || ''] || '-'}
                    </li>
                </ul>
            </div>

            {/* E */}
            <div className="rounded-xl border border-white-light p-3 dark:border-[#1b2e4b]">
                <h4 className="mb-1.5 font-extrabold text-primary">E. Perilaku Anggota Keluarga</h4>
                <ul className="space-y-1">

                    <li>
                        <strong>CTPS Sebelum Makan / Setelah BAB:</strong> {fmtYaTidak(smd.e2_cuci_tangan_sebelum_makan)} /{' '}
                        {fmtYaTidak(smd.e4_cuci_tangan_setelah_bab)}
                    </li>
                    <li>
                        <strong>BAB di Jamban:</strong> {fmtYaTidak(smd.e3_bab_di_jamban)} • <strong>PSN 1x/mgg:</strong>{' '}
                        {fmtYaTidak(smd.e5_pemberantasan_sarang_nyamuk)}
                    </li>
                    <li>
                        <strong>Aktivitas Fisik ≥30m:</strong> {LABEL_E6_AKTIVITAS[smd.e6_aktivitas_fisik_30_menit || ''] || '-'} •{' '}
                        <strong>Buah:</strong> {LABEL_E7_BUAH[smd.e7_konsumsi_buah_seminggu || ''] || '-'}
                    </li>
                </ul>
            </div>

            {/* F & G */}
            <div className="rounded-xl border border-white-light p-3 dark:border-[#1b2e4b]">
                <h4 className="mb-1.5 font-extrabold text-primary">F. Kesehatan Remaja &amp; G. Lansia</h4>
                <ul className="space-y-1">
                    <li>
                        <strong>Posyandu Remaja (Tahu / Pernah):</strong> {fmtYaTidak(smd.f1_tahu_posyandu_remaja)} /{' '}
                        {smd.f2_pernah_ke_posyandu_remaja || '-'}
                    </li>
                    <li>
                        <strong>Remaja Merokok / Masalah Reproduksi:</strong> {fmtYaTidak(smd.f3_remaja_merokok)} /{' '}
                        {fmtYaTidak(smd.f4_masalah_reproduksi)}
                    </li>
                    {smd.f5_sikap_masalah && (
                        <li>
                            <strong>Sikap Masalah Remaja:</strong> {LABEL_F5_SIKAP[smd.f5_sikap_masalah] || smd.f5_sikap_masalah}
                        </li>
                    )}

                    <li>
                        <strong>Posyandu Lansia (Ada / Dimanfaatkan):</strong> {fmtYaTidak(smd.g1_ada_posyandu_lansia)} /{' '}
                        {fmtYaTidak(smd.g2_manfaatkan_posyandu_lansia)}
                    </li>
                    <li>
                        <strong>Penyakit Lansia:</strong>{' '}
                        {smd.g3_penyakit_lansia?.length
                            ? smd.g3_penyakit_lansia.map((k) => LABEL_G3_LANSIA[k] || k).join(', ')
                            : 'Tidak ada'}
                    </li>
                    {smd.g4_masalah_kesehatan_lainnya && (
                        <li>
                            <strong>Keluhan Lainnya:</strong> {smd.g4_masalah_kesehatan_lainnya}
                        </li>
                    )}
                </ul>
            </div>
        </div>
    );
};

export default RingkasanKuesionerSmd;
