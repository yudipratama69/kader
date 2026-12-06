import React, { useState } from 'react';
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
    LABEL_D8_TOGA,
    LABEL_E6_AKTIVITAS,
    LABEL_E7_BUAH,
    LABEL_F5_SIKAP,
    LABEL_G3_LANSIA,
} from '@/src/utils/labelPendataan';

interface KuesionerSmdFormProps {
    nilai: KuesionerSmdInput;
    onChange: (perubahan: Partial<KuesionerSmdInput>) => void;
    catatanKader: string;
    onCatatanKaderChange: (nilai: string) => void;
}

type KodeBagian = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';

const BAGIAN_SMD: Array<{ kode: KodeBagian; judul: string }> = [
    { kode: 'A', judul: 'A. Akses Pelayanan & Pembiayaan Kesehatan' },
    { kode: 'B', judul: 'B. Kesehatan Ibu & Anak, KB, Gizi & Imunisasi' },
    { kode: 'C', judul: 'C. Surveilans' },
    { kode: 'D', judul: 'D. Rumah dan Lingkungan' },
    { kode: 'E', judul: 'E. Perilaku Anggota Keluarga' },
    { kode: 'F', judul: 'F. Kesehatan Remaja' },
    { kode: 'G', judul: 'G. Kesehatan Lansia' },
];

interface RadioGroupProps {
    legend: string;
    name: string;
    value: string;
    options: Array<{ value: string; label: string }>;
    onChange: (val: string) => void;
    columns?: 1 | 2 | 3;
    allowClear?: boolean;
}

const RadioPilihan: React.FC<RadioGroupProps> = ({
    legend,
    name,
    value,
    options,
    onChange,
    columns = 2,
    allowClear = false,
}) => {
    const gridClass =
        columns === 1
            ? 'grid-cols-1'
            : columns === 3
            ? 'grid-cols-1 sm:grid-cols-3'
            : 'grid-cols-1 sm:grid-cols-2';

    return (
        <fieldset className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <legend className="text-sm font-bold text-black dark:text-white">{legend}</legend>
                {allowClear && value !== '' && (
                    <button
                        type="button"
                        onClick={() => onChange('')}
                        className="text-xs font-bold text-primary hover:underline"
                    >
                        Kosongkan
                    </button>
                )}
            </div>
            <div className={`grid ${gridClass} gap-2`}>
                {options.map((opt) => {
                    const checked = value === opt.value;
                    return (
                        <label
                            key={opt.value}
                            className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2.5 text-sm font-semibold transition ${
                                checked
                                    ? 'border-primary bg-primary-light/60 text-primary dark:bg-primary/20 dark:text-white'
                                    : 'border-white-light bg-white text-dark hover:border-primary/40 dark:border-[#1b2e4b] dark:bg-[#0e1726] dark:text-white-dark'
                            }`}
                        >
                            <input
                                type="radio"
                                name={name}
                                value={opt.value}
                                checked={checked}
                                onChange={() => onChange(opt.value)}
                                className="form-radio shrink-0"
                            />
                            <span className="leading-snug">{opt.label}</span>
                        </label>
                    );
                })}
            </div>
        </fieldset>
    );
};

const KuesionerSmdForm: React.FC<KuesionerSmdFormProps> = ({
    nilai,
    onChange,
    catatanKader,
    onCatatanKaderChange,
}) => {
    const [bagianTerbuka, setBagianTerbuka] = useState<Record<KodeBagian, boolean>>({
        A: true,
        B: true,
        C: true,
        D: true,
        E: true,
        F: false,
        G: false,
    });

    const semuaTerbuka = Object.values(bagianTerbuka).every(Boolean);

    const toggleSemua = () => {
        const target = !semuaTerbuka;
        setBagianTerbuka({
            A: target,
            B: target,
            C: target,
            D: target,
            E: target,
            F: target,
            G: target,
        });
    };

    const lompatKeBagian = (kode: KodeBagian) => {
        setBagianTerbuka((prev) => ({ ...prev, [kode]: true }));
        const el = document.getElementById(`smd-bagian-${kode}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const toggleMultiArray = <T extends string>(
        field: 'c1_keluhan_sakit' | 'd1_sumber_air_bersih' | 'd2_kualitas_air_bersih' | 'g3_penyakit_lansia',
        item: T,
        exclusiveValue?: T
    ) => {
        const current = (nilai[field] as T[]) || [];
        const exists = current.includes(item);

        let next: T[];
        if (exists) {
            next = current.filter((v) => v !== item);
        } else if (exclusiveValue && item === exclusiveValue) {
            next = [item];
        } else {
            next = exclusiveValue ? [...current.filter((v) => v !== exclusiveValue), item] : [...current, item];
        }

        onChange({ [field]: next } as Partial<KuesionerSmdInput>);
    };

    const adaBumil = nilai.b1_ada_bumil_balita === 'ibu_hamil' || nilai.b1_ada_bumil_balita === 'ibu_hamil_dan_balita';
    const adaBalita = nilai.b1_ada_bumil_balita === 'bayi_balita' || nilai.b1_ada_bumil_balita === 'ibu_hamil_dan_balita';
    const adaPtm = nilai.c3_hipertensi_diabetes !== 'tidak_ada';

    return (
        <div className="space-y-4">
            {/* Bar Navigasi Cepat Poin A-G & Buka/Tutup Semua */}
            <div className="rounded-xl border border-white-light bg-[#f8fafc] p-3 dark:border-[#1b2e4b] dark:bg-[#121e32]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5" role="navigation" aria-label="Lompat ke bagian kuesioner A sampai G">
                        {BAGIAN_SMD.map((b) => (
                            <button
                                key={b.kode}
                                type="button"
                                onClick={() => lompatKeBagian(b.kode)}
                                className={`min-h-[38px] rounded-lg px-3 py-1 text-xs font-extrabold transition ${
                                    bagianTerbuka[b.kode]
                                        ? 'bg-primary text-white shadow-sm'
                                        : 'border border-white-light bg-white text-dark hover:border-primary dark:border-[#1b2e4b] dark:bg-[#0e1726] dark:text-white-dark'
                                }`}
                            >
                                Poin {b.kode}
                            </button>
                        ))}
                    </div>
                    <button
                        type="button"
                        aria-expanded={semuaTerbuka}
                        onClick={toggleSemua}
                        className="btn btn-sm btn-outline-primary min-h-[38px] text-xs font-bold"
                    >
                        {semuaTerbuka ? 'Tutup Semua' : 'Buka Semua Poin A–G'}
                    </button>
                </div>
            </div>

            {/* A. AKSES PELAYANAN DAN PEMBIAYAAN KESEHATAN */}
            <details
                id="smd-bagian-A"
                open={bagianTerbuka.A}
                onToggle={(e) => {
                    const isOpen = (e.currentTarget as HTMLDetailsElement).open;
                    setBagianTerbuka((prev) => (prev.A === isOpen ? prev : { ...prev, A: isOpen }));
                }}
                className="rounded-xl border border-white-light bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]"
            >
                <summary className="cursor-pointer list-none px-4 py-3.5 text-base font-extrabold text-primary">
                    <span>A. Akses Pelayanan dan Pembiayaan Kesehatan</span>
                </summary>
                <div className="space-y-4 border-t border-white-light p-4 dark:border-[#1b2e4b]">
                    <RadioPilihan
                        legend="1. Bila Anda atau anggota keluarga lainnya sakit, di mana berobatnya?"
                        name="a1_tempat_berobat"
                        value={nilai.a1_tempat_berobat}
                        options={Object.entries(LABEL_A1_BEROBAT).map(([value, label]) => ({ value, label }))}
                        onChange={(v) => onChange({ a1_tempat_berobat: v as KuesionerSmdInput['a1_tempat_berobat'] })}
                    />

                    {nilai.a1_tempat_berobat === 'lainnya' && (
                        <div>
                            <label htmlFor="a1_tempat_berobat_lainnya" className="mb-1 block text-xs font-bold">
                                Sebutkan tempat berobat lainnya:
                            </label>
                            <input
                                id="a1_tempat_berobat_lainnya"
                                type="text"
                                value={nilai.a1_tempat_berobat_lainnya}
                                onChange={(e) => onChange({ a1_tempat_berobat_lainnya: e.target.value })}
                                placeholder="Contoh: Klinik pratama / apotek"
                                className="form-input"
                            />
                        </div>
                    )}

                    <RadioPilihan
                        legend="2. Jaminan Kesehatan yang dimiliki?"
                        name="a2_jaminan_kesehatan"
                        value={nilai.a2_jaminan_kesehatan}
                        columns={3}
                        options={Object.entries(LABEL_A2_JAMINAN).map(([value, label]) => ({ value, label }))}
                        onChange={(v) => onChange({ a2_jaminan_kesehatan: v as KuesionerSmdInput['a2_jaminan_kesehatan'] })}
                    />
                </div>
            </details>

            {/* B. KESEHATAN IBU DAN ANAK, KB, GIZI DAN IMUNISASI */}
            <details
                id="smd-bagian-B"
                open={bagianTerbuka.B}
                onToggle={(e) => {
                    const isOpen = (e.currentTarget as HTMLDetailsElement).open;
                    setBagianTerbuka((prev) => (prev.B === isOpen ? prev : { ...prev, B: isOpen }));
                }}
                className="rounded-xl border border-white-light bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]"
            >
                <summary className="cursor-pointer list-none px-4 py-3.5 text-base font-extrabold text-primary">
                    <span>B. Kesehatan Ibu dan Anak, KB, Gizi dan Imunisasi</span>
                </summary>
                <div className="space-y-5 border-t border-white-light p-4 dark:border-[#1b2e4b]">
                    <RadioPilihan
                        legend="1. Apakah di keluarga Anda ada Ibu Hamil, Bayi/Balita?"
                        name="b1_ada_bumil_balita"
                        value={nilai.b1_ada_bumil_balita}
                        options={Object.entries(LABEL_B1_BUMIL_BALITA).map(([value, label]) => ({ value, label }))}
                        onChange={(v) => onChange({ b1_ada_bumil_balita: v as KuesionerSmdInput['b1_ada_bumil_balita'] })}
                    />

                    {adaBumil && (
                        <RadioPilihan
                            legend="2. Bila ada ibu hamil, di mana rencana tempat melahirkan?"
                            name="b2_rencana_tempat_melahirkan"
                            value={nilai.b2_rencana_tempat_melahirkan}
                            allowClear
                            options={Object.entries(LABEL_B2_TEMPAT_LAHIR).map(([value, label]) => ({ value, label }))}
                            onChange={(v) =>
                                onChange({ b2_rencana_tempat_melahirkan: v as KuesionerSmdInput['b2_rencana_tempat_melahirkan'] })
                            }
                        />
                    )}

                    {(adaBumil || adaBalita) && (
                        <div className="space-y-4 rounded-xl border border-primary/25 bg-primary-light/25 p-3.5 dark:bg-primary/10">
                            <p className="text-xs font-extrabold uppercase tracking-wide text-primary">
                                Bagi Keluarga yang Mempunyai Ibu Hamil / Bayi / Balita (Pertanyaan 3–6)
                            </p>

                            <RadioPilihan
                                legend="3. Pada kehamilan terakhir, apakah ibu melakukan pemeriksaan kehamilan minimal 6 kali?"
                                name="b3_periksa_kehamilan_6_kali"
                                value={nilai.b3_periksa_kehamilan_6_kali}
                                allowClear
                                options={[
                                    { value: 'ya', label: 'a. Ya' },
                                    { value: 'tidak', label: 'b. Tidak' },
                                ]}
                                onChange={(v) => onChange({ b3_periksa_kehamilan_6_kali: v as KuesionerSmdInput['b3_periksa_kehamilan_6_kali'] })}
                            />

                            <RadioPilihan
                                legend="4. Pada persalinan terakhir, di manakah tempat bersalinnya?"
                                name="b4_tempat_persalinan_terakhir"
                                value={nilai.b4_tempat_persalinan_terakhir}
                                columns={3}
                                allowClear
                                options={Object.entries(LABEL_B4_PERSALINAN).map(([value, label]) => ({ value, label }))}
                                onChange={(v) =>
                                    onChange({ b4_tempat_persalinan_terakhir: v as KuesionerSmdInput['b4_tempat_persalinan_terakhir'] })
                                }
                            />

                            <RadioPilihan
                                legend="5. Apakah pada saat hamil ibu rutin mengkonsumsi Tablet Tambah Darah?"
                                name="b5_konsumsi_ttd"
                                value={nilai.b5_konsumsi_ttd}
                                allowClear
                                options={[
                                    { value: 'ya', label: 'Ya' },
                                    { value: 'tidak', label: 'Tidak' },
                                ]}
                                onChange={(v) => onChange({ b5_konsumsi_ttd: v as KuesionerSmdInput['b5_konsumsi_ttd'] })}
                            />

                            <div className="space-y-2">
                                <RadioPilihan
                                    legend="6. Pada kehamilan terakhir apa ibu mengalami gangguan kehamilan?"
                                    name="b6_gangguan_kehamilan"
                                    value={nilai.b6_gangguan_kehamilan}
                                    allowClear
                                    options={[
                                        { value: 'ya', label: 'Ya' },
                                        { value: 'tidak', label: 'Tidak' },
                                    ]}
                                    onChange={(v) => onChange({ b6_gangguan_kehamilan: v as KuesionerSmdInput['b6_gangguan_kehamilan'] })}
                                />
                                {nilai.b6_gangguan_kehamilan === 'ya' && (
                                    <input
                                        type="text"
                                        aria-label="Sebutkan gangguan kehamilan"
                                        value={nilai.b6_gangguan_kehamilan_ket}
                                        onChange={(e) => onChange({ b6_gangguan_kehamilan_ket: e.target.value })}
                                        placeholder="Sebutkan gangguan kehamilan..."
                                        className="form-input"
                                    />
                                )}
                            </div>
                        </div>
                    )}

                    {/* B.7 Kematian */}
                    <fieldset className="space-y-3 rounded-xl border border-white-light p-3.5 dark:border-[#1b2e4b]">
                        <legend className="px-1 text-sm font-bold text-black dark:text-white">
                            7. Di keluarga Anda, apakah pernah terjadi kematian:
                        </legend>
                        {[
                            { key: 'b7a_kematian_bayi', causeKey: 'b7a_penyebab', label: 'a. Bayi' },
                            { key: 'b7b_kematian_balita', causeKey: 'b7b_penyebab', label: 'b. Balita' },
                            { key: 'b7c_kematian_ibu_hamil', causeKey: 'b7c_penyebab', label: 'c. Ibu hamil' },
                            { key: 'b7d_kematian_ibu_melahirkan', causeKey: 'b7d_penyebab', label: 'd. Ibu melahirkan' },
                            {
                                key: 'b7e_kematian_usia_produktif',
                                causeKey: 'b7e_penyebab',
                                label: 'e. Remaja dan Usia Produktif (usia 10–49 tahun)',
                            },
                        ].map((row) => {
                            const val = nilai[row.key as keyof KuesionerSmdInput] as string;
                            const causeVal = nilai[row.causeKey as keyof KuesionerSmdInput] as string;
                            return (
                                <div key={row.key} className="space-y-2 border-b border-white-light pb-2.5 last:border-b-0 last:pb-0 dark:border-[#1b2e4b]">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="text-sm font-semibold">{row.label}</span>
                                        <div className="flex gap-3">
                                            {(['ya', 'tidak'] as const).map((opt) => (
                                                <label key={opt} className="flex cursor-pointer items-center gap-1.5 text-sm font-semibold">
                                                    <input
                                                        type="radio"
                                                        name={row.key}
                                                        value={opt}
                                                        checked={val === opt}
                                                        onChange={() => onChange({ [row.key]: opt } as Partial<KuesionerSmdInput>)}
                                                        className="form-radio"
                                                    />
                                                    <span>{opt === 'ya' ? '1. Ya' : '2. Tidak'}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                    {val === 'ya' && (
                                        <input
                                            type="text"
                                            aria-label={`Penyebab kematian ${row.label}`}
                                            value={causeVal}
                                            onChange={(e) => onChange({ [row.causeKey]: e.target.value } as Partial<KuesionerSmdInput>)}
                                            placeholder="Tuliskan penyebabnya..."
                                            className="form-input"
                                        />
                                    )}
                                </div>
                            );
                        })}
                    </fieldset>

                    {/* B.8 - B.13 (khususnya bila punya bayi/balita, tetap fleksibel diisi atau dikosongkan) */}
                    <div className="space-y-4 rounded-xl border border-white-light p-3.5 dark:border-[#1b2e4b]">
                        <p className="text-xs font-extrabold uppercase tracking-wide text-white-dark">
                            Pertanyaan 8–13 (Untuk Keluarga yang Memiliki Bayi / Balita)
                        </p>

                        <div className="space-y-2">
                            <RadioPilihan
                                legend="8. Apakah anak terakhir Anda memperoleh Imunisasi lengkap? (Usia > 10 bulan)"
                                name="b8_imunisasi_lengkap_atas_10_bln"
                                value={nilai.b8_imunisasi_lengkap_atas_10_bln}
                                allowClear
                                options={[
                                    { value: 'ya', label: 'a. Ya' },
                                    { value: 'tidak', label: 'b. Tidak' },
                                ]}
                                onChange={(v) =>
                                    onChange({ b8_imunisasi_lengkap_atas_10_bln: v as KuesionerSmdInput['b8_imunisasi_lengkap_atas_10_bln'] })
                                }
                            />
                            {nilai.b8_imunisasi_lengkap_atas_10_bln === 'tidak' && (
                                <input
                                    type="text"
                                    aria-label="Alasan imunisasi anak > 10 bulan tidak lengkap"
                                    value={nilai.b8_alasan}
                                    onChange={(e) => onChange({ b8_alasan: e.target.value })}
                                    placeholder="Alasan..."
                                    className="form-input"
                                />
                            )}
                        </div>

                        <div className="space-y-2">
                            <RadioPilihan
                                legend="9. Apakah Bayi/Balita Anda selalu ditimbang (minimal 8 kali per tahun) di Posyandu?"
                                name="b10_timbang_posyandu_8_kali"
                                value={nilai.b10_timbang_posyandu_8_kali}
                                allowClear
                                options={[
                                    { value: 'ya', label: 'Ya' },
                                    { value: 'tidak', label: 'Tidak' },
                                ]}
                                onChange={(v) => onChange({ b10_timbang_posyandu_8_kali: v as KuesionerSmdInput['b10_timbang_posyandu_8_kali'] })}
                            />
                            {nilai.b10_timbang_posyandu_8_kali === 'tidak' && (
                                <input
                                    type="text"
                                    aria-label="Alasan tidak rutin timbang di posyandu"
                                    value={nilai.b10_alasan}
                                    onChange={(e) => onChange({ b10_alasan: e.target.value })}
                                    placeholder="Alasan..."
                                    className="form-input"
                                />
                            )}
                        </div>

                        <div className="space-y-2">
                            <RadioPilihan
                                legend="10. Apakah dalam keluarga Anda ada Balita dengan status Gizi Kurang/BGM/Buruk?"
                                name="b11_balita_gizi_kurang"
                                value={nilai.b11_balita_gizi_kurang}
                                allowClear
                                options={[
                                    { value: 'ya', label: 'a. Ya' },
                                    { value: 'tidak', label: 'b. Tidak' },
                                ]}
                                onChange={(v) => onChange({ b11_balita_gizi_kurang: v as KuesionerSmdInput['b11_balita_gizi_kurang'] })}
                            />
                            {nilai.b11_balita_gizi_kurang === 'ya' && (
                                <input
                                    type="text"
                                    aria-label="Tindakan yang dilakukan untuk balita gizi kurang"
                                    value={nilai.b11_tindakan}
                                    onChange={(e) => onChange({ b11_tindakan: e.target.value })}
                                    placeholder="Apa tindakan yang Anda lakukan..."
                                    className="form-input"
                                />
                            )}
                        </div>

                        <div className="space-y-2">
                            <RadioPilihan
                                legend="11. Apakah bayi Anda diberikan ASI Eksklusif selama 6 bulan (hanya diberikan ASI saja)?"
                                name="b12_asi_eksklusif"
                                value={nilai.b12_asi_eksklusif}
                                allowClear
                                options={[
                                    { value: 'ya', label: 'a. Ya' },
                                    { value: 'tidak', label: 'b. Tidak' },
                                ]}
                                onChange={(v) => onChange({ b12_asi_eksklusif: v as KuesionerSmdInput['b12_asi_eksklusif'] })}
                            />
                            {nilai.b12_asi_eksklusif === 'tidak' && (
                                <input
                                    type="text"
                                    aria-label="Alasan tidak ASI eksklusif"
                                    value={nilai.b12_alasan}
                                    onChange={(e) => onChange({ b12_alasan: e.target.value })}
                                    placeholder="Alasan..."
                                    className="form-input"
                                />
                            )}
                        </div>

                        <RadioPilihan
                            legend="12. Mulai usia berapa anak terakhir Anda diberi MPASI (Makanan Pendamping ASI)?"
                            name="b13_usia_mpasi"
                            value={nilai.b13_usia_mpasi}
                            allowClear
                            options={[
                                { value: 'kurang_6_bulan', label: 'a. < 6 Bulan' },
                                { value: 'lebih_sama_6_bulan', label: 'b. >= 6 Bulan' },
                            ]}
                            onChange={(v) => onChange({ b13_usia_mpasi: v as KuesionerSmdInput['b13_usia_mpasi'] })}
                        />

                        <RadioPilihan
                            legend="13. Apakah bayi/balita Anda sudah mendapatkan tablet Vitamin A?"
                            name="b14_vitamin_a"
                            value={nilai.b14_vitamin_a}
                            allowClear
                            options={[
                                { value: 'sudah', label: 'a. Sudah' },
                                { value: 'belum', label: 'b. Belum' },
                            ]}
                            onChange={(v) => onChange({ b14_vitamin_a: v as KuesionerSmdInput['b14_vitamin_a'] })}
                        />
                    </div>

                    {/* B.14 - B.16 */}
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <RadioPilihan
                                legend="14. Apakah Anda atau pasangan Anda menggunakan Alat Kontrasepsi?"
                                name="b15_alat_kontrasepsi"
                                value={nilai.b15_alat_kontrasepsi}
                                allowClear
                                options={[
                                    { value: 'ya', label: 'a. Ya' },
                                    { value: 'tidak', label: 'b. Tidak' },
                                ]}
                                onChange={(v) => onChange({ b15_alat_kontrasepsi: v as KuesionerSmdInput['b15_alat_kontrasepsi'] })}
                            />
                            {nilai.b15_alat_kontrasepsi === 'ya' && (
                                <input
                                    type="text"
                                    aria-label="Sebutkan jenis alat kontrasepsi"
                                    value={nilai.b15_jenis_kb}
                                    onChange={(e) => onChange({ b15_jenis_kb: e.target.value })}
                                    placeholder="Sebutkan jenisnya (contoh: Suntik 3 Bulan / IUD / Pil / Implan)..."
                                    className="form-input"
                                />
                            )}
                            {nilai.b15_alat_kontrasepsi === 'tidak' && (
                                <input
                                    type="text"
                                    aria-label="Alasan tidak menggunakan alat kontrasepsi"
                                    value={nilai.b15_alasan_tidak_kb}
                                    onChange={(e) => onChange({ b15_alasan_tidak_kb: e.target.value })}
                                    placeholder="Alasan tidak menggunakan KB..."
                                    className="form-input"
                                />
                            )}
                        </div>

                        <div className="space-y-2">
                            <RadioPilihan
                                legend="15. Apakah keluarga Anda selalu mengkonsumsi aneka ragam makanan/menu seimbang?"
                                name="b16_menu_seimbang"
                                value={nilai.b16_menu_seimbang}
                                options={[
                                    { value: 'ya', label: 'a. Ya' },
                                    { value: 'tidak', label: 'b. Tidak' },
                                ]}
                                onChange={(v) => onChange({ b16_menu_seimbang: v as KuesionerSmdInput['b16_menu_seimbang'] })}
                            />
                            {nilai.b16_menu_seimbang === 'tidak' && (
                                <input
                                    type="text"
                                    aria-label="Alasan tidak mengkonsumsi menu seimbang"
                                    value={nilai.b16_alasan}
                                    onChange={(e) => onChange({ b16_alasan: e.target.value })}
                                    placeholder="Alasan..."
                                    className="form-input"
                                />
                            )}
                        </div>

                        <div className="space-y-2">
                            <RadioPilihan
                                legend="16. Apakah keluarga Anda selalu menggunakan garam ber-Iodium?"
                                name="b17_garam_beriodium"
                                value={nilai.b17_garam_beriodium}
                                options={[
                                    { value: 'ya', label: 'a. Ya' },
                                    { value: 'tidak', label: 'b. Tidak' },
                                ]}
                                onChange={(v) => onChange({ b17_garam_beriodium: v as KuesionerSmdInput['b17_garam_beriodium'] })}
                            />
                            {nilai.b17_garam_beriodium === 'tidak' && (
                                <input
                                    type="text"
                                    aria-label="Alasan tidak menggunakan garam beriodium"
                                    value={nilai.b17_alasan}
                                    onChange={(e) => onChange({ b17_alasan: e.target.value })}
                                    placeholder="Alasan..."
                                    className="form-input"
                                />
                            )}
                        </div>
                    </div>
                </div>
            </details>

            {/* C. SURVEILANS */}
            <details
                id="smd-bagian-C"
                open={bagianTerbuka.C}
                onToggle={(e) => {
                    const isOpen = (e.currentTarget as HTMLDetailsElement).open;
                    setBagianTerbuka((prev) => (prev.C === isOpen ? prev : { ...prev, C: isOpen }));
                }}
                className="rounded-xl border border-white-light bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]"
            >
                <summary className="cursor-pointer list-none px-4 py-3.5 text-base font-extrabold text-primary">
                    <span>C. Surveilans</span>
                </summary>
                <div className="space-y-4 border-t border-white-light p-4 dark:border-[#1b2e4b]">
                    <fieldset className="space-y-2">
                        <legend className="text-sm font-bold text-black dark:text-white">
                            1. Dalam 3 bulan terakhir, apakah ada anggota keluarga yang sakit? (bisa pilih lebih dari satu)
                        </legend>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {Object.entries(LABEL_C1_SAKIT).map(([kode, label]) => {
                                const checked = nilai.c1_keluhan_sakit.includes(kode as any);
                                return (
                                    <label
                                        key={kode}
                                        className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2.5 text-sm font-semibold ${
                                            checked
                                                ? 'border-primary bg-primary-light/60 text-primary dark:bg-primary/20 dark:text-white'
                                                : 'border-white-light dark:border-[#1b2e4b]'
                                        }`}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={() =>
                                                toggleMultiArray(
                                                    'c1_keluhan_sakit',
                                                    kode as KuesionerSmdInput['c1_keluhan_sakit'][number],
                                                    'tidak_pernah'
                                                )
                                            }
                                            className="form-checkbox"
                                        />
                                        <span>{label}</span>
                                    </label>
                                );
                            })}
                        </div>
                        {nilai.c1_keluhan_sakit.includes('lainnya') && (
                            <input
                                type="text"
                                aria-label="Keluhan sakit lainnya dalam 3 bulan terakhir"
                                value={nilai.c1_sakit_lainnya}
                                onChange={(e) => onChange({ c1_sakit_lainnya: e.target.value })}
                                placeholder="Sebutkan sakit lainnya..."
                                className="form-input"
                            />
                        )}
                    </fieldset>

                    <RadioPilihan
                        legend="2. Jika ada keluarga yang menderita penyakit TBC apakah berobat selama 6 bulan?"
                        name="c2_pengobatan_tbc"
                        value={nilai.c2_pengobatan_tbc}
                        columns={1}
                        options={Object.entries(LABEL_C2_TBC).map(([value, label]) => ({ value, label }))}
                        onChange={(v) => onChange({ c2_pengobatan_tbc: v as KuesionerSmdInput['c2_pengobatan_tbc'] })}
                    />

                    <RadioPilihan
                        legend="3. Apakah ada anggota keluarga yang menderita Hipertensi (Darah Tinggi) atau Diabetes Melitus (Kencing Manis)?"
                        name="c3_hipertensi_diabetes"
                        value={nilai.c3_hipertensi_diabetes}
                        options={Object.entries(LABEL_C3_PTM).map(([value, label]) => ({ value, label }))}
                        onChange={(v) => onChange({ c3_hipertensi_diabetes: v as KuesionerSmdInput['c3_hipertensi_diabetes'] })}
                    />

                    {adaPtm && (
                        <RadioPilihan
                            legend="4. Jika ada penderita Hipertensi / Diabetes, apakah meminum obat secara teratur?"
                            name="c4_minum_obat_teratur"
                            value={nilai.c4_minum_obat_teratur}
                            options={[
                                { value: 'ya', label: 'Ya' },
                                { value: 'tidak', label: 'Tidak' },
                            ]}
                            onChange={(v) => onChange({ c4_minum_obat_teratur: v as KuesionerSmdInput['c4_minum_obat_teratur'] })}
                        />
                    )}
                </div>
            </details>

            {/* D. RUMAH DAN LINGKUNGAN */}
            <details
                id="smd-bagian-D"
                open={bagianTerbuka.D}
                onToggle={(e) => {
                    const isOpen = (e.currentTarget as HTMLDetailsElement).open;
                    setBagianTerbuka((prev) => (prev.D === isOpen ? prev : { ...prev, D: isOpen }));
                }}
                className="rounded-xl border border-white-light bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]"
            >
                <summary className="cursor-pointer list-none px-4 py-3.5 text-base font-extrabold text-primary">
                    <span>D. Rumah dan Lingkungan</span>
                </summary>
                <div className="space-y-4 border-t border-white-light p-4 dark:border-[#1b2e4b]">
                    <fieldset className="space-y-2">
                        <legend className="text-sm font-bold text-black dark:text-white">
                            1. Apakah terdapat Air Bersih, mengambil dari sumber? (jawaban bisa lebih dari satu)
                        </legend>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                            {Object.entries(LABEL_D1_AIR).map(([kode, label]) => {
                                const checked = nilai.d1_sumber_air_bersih.includes(kode as any);
                                return (
                                    <label
                                        key={kode}
                                        className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold ${
                                            checked
                                                ? 'border-primary bg-primary-light/60 text-primary dark:bg-primary/20 dark:text-white'
                                                : 'border-white-light dark:border-[#1b2e4b]'
                                        }`}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={() =>
                                                toggleMultiArray('d1_sumber_air_bersih', kode as KuesionerSmdInput['d1_sumber_air_bersih'][number])
                                            }
                                            className="form-checkbox"
                                        />
                                        <span>{label}</span>
                                    </label>
                                );
                            })}
                        </div>
                        {nilai.d1_sumber_air_bersih.includes('lainnya') && (
                            <input
                                type="text"
                                aria-label="Sumber air bersih lainnya"
                                value={nilai.d1_sumber_air_lainnya}
                                onChange={(e) => onChange({ d1_sumber_air_lainnya: e.target.value })}
                                placeholder="Sebutkan sumber air lainnya..."
                                className="form-input"
                            />
                        )}
                    </fieldset>

                    <fieldset className="space-y-2">
                        <legend className="text-sm font-bold text-black dark:text-white">
                            2. Kualitas Air Bersih yang dipakai sehari-hari? (jawaban bisa lebih dari satu)
                        </legend>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {Object.entries(LABEL_D2_KUALITAS_AIR).map(([kode, label]) => {
                                const checked = nilai.d2_kualitas_air_bersih.includes(kode as any);
                                return (
                                    <label
                                        key={kode}
                                        className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold ${
                                            checked
                                                ? 'border-primary bg-primary-light/60 text-primary dark:bg-primary/20 dark:text-white'
                                                : 'border-white-light dark:border-[#1b2e4b]'
                                        }`}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={() =>
                                                toggleMultiArray('d2_kualitas_air_bersih', kode as KuesionerSmdInput['d2_kualitas_air_bersih'][number])
                                            }
                                            className="form-checkbox"
                                        />
                                        <span>{label}</span>
                                    </label>
                                );
                            })}
                        </div>
                        {nilai.d2_kualitas_air_bersih.includes('lainnya') && (
                            <input
                                type="text"
                                aria-label="Kualitas air bersih lainnya"
                                value={nilai.d2_kualitas_air_lainnya}
                                onChange={(e) => onChange({ d2_kualitas_air_lainnya: e.target.value })}
                                placeholder="Sebutkan kualitas air lainnya..."
                                className="form-input"
                            />
                        )}
                    </fieldset>

                    <RadioPilihan
                        legend="3. Apakah Anda dan keluarga memiliki jamban keluarga di rumah?"
                        name="d3_jamban_keluarga"
                        value={nilai.d3_jamban_keluarga}
                        options={[
                            { value: 'ya', label: 'a. Ya' },
                            { value: 'tidak', label: 'b. Tidak' },
                        ]}
                        onChange={(v) => onChange({ d3_jamban_keluarga: v as KuesionerSmdInput['d3_jamban_keluarga'] })}
                    />

                    <RadioPilihan
                        legend="4. Kemana aliran pembuangan Jamban/WC di rumah Anda?"
                        name="d4_aliran_jamban"
                        value={nilai.d4_aliran_jamban}
                        allowClear
                        options={Object.entries(LABEL_D4_JAMBAN).map(([value, label]) => ({ value, label }))}
                        onChange={(v) => onChange({ d4_aliran_jamban: v as KuesionerSmdInput['d4_aliran_jamban'] })}
                    />

                    <RadioPilihan
                        legend="5. Kemanakah pembuangan air limbah rumah tangga Anda dibuang?"
                        name="d5_pembuangan_limbah"
                        value={nilai.d5_pembuangan_limbah}
                        options={Object.entries(LABEL_D5_LIMBAH).map(([value, label]) => ({ value, label }))}
                        onChange={(v) => onChange({ d5_pembuangan_limbah: v as KuesionerSmdInput['d5_pembuangan_limbah'] })}
                    />

                    <RadioPilihan
                        legend="6. Pembuangan sampah di rumah:"
                        name="d6_pembuangan_sampah"
                        value={nilai.d6_pembuangan_sampah}
                        columns={3}
                        options={Object.entries(LABEL_D6_SAMPAH).map(([value, label]) => ({ value, label }))}
                        onChange={(v) => onChange({ d6_pembuangan_sampah: v as KuesionerSmdInput['d6_pembuangan_sampah'] })}
                    />

                    <div className="space-y-3">
                        <RadioPilihan
                            legend="7. Apakah ada kandang ternak di rumah?"
                            name="d7_kandang_ternak"
                            value={nilai.d7_kandang_ternak}
                            options={[
                                { value: 'ada', label: 'a. Ada' },
                                { value: 'tidak', label: 'b. Tidak' },
                            ]}
                            onChange={(v) => onChange({ d7_kandang_ternak: v as KuesionerSmdInput['d7_kandang_ternak'] })}
                        />
                        {nilai.d7_kandang_ternak === 'ada' && (
                            <RadioPilihan
                                legend="Jika punya kandang ternak, posisinya:"
                                name="d7_posisi_kandang"
                                value={nilai.d7_posisi_kandang}
                                options={[
                                    { value: 'terpisah', label: 'Terpisah dari rumah' },
                                    { value: 'menempel', label: 'Menempel/menjadi satu dengan rumah' },
                                ]}
                                onChange={(v) => onChange({ d7_posisi_kandang: v as KuesionerSmdInput['d7_posisi_kandang'] })}
                            />
                        )}
                    </div>

                    <div className="space-y-2">
                        <RadioPilihan
                            legend="8. Apakah mempunyai TOGA (Jahe, Kunyit, Kencur, dll.) atau P3K (Betadine, Minyak Kayu Putih, dll.)?"
                            name="d8_toga_p3k"
                            value={nilai.d8_toga_p3k}
                            columns={3}
                            options={Object.entries(LABEL_D8_TOGA).map(([value, label]) => ({ value, label }))}
                            onChange={(v) => onChange({ d8_toga_p3k: v as KuesionerSmdInput['d8_toga_p3k'] })}
                        />
                        {nilai.d8_toga_p3k === 'tidak' && (
                            <input
                                type="text"
                                aria-label="Alasan tidak memiliki TOGA atau P3K"
                                value={nilai.d8_alasan_tidak}
                                onChange={(e) => onChange({ d8_alasan_tidak: e.target.value })}
                                placeholder="Alasan..."
                                className="form-input"
                            />
                        )}
                    </div>
                </div>
            </details>

            {/* E. PERILAKU ANGGOTA KELUARGA */}
            <details
                id="smd-bagian-E"
                open={bagianTerbuka.E}
                onToggle={(e) => {
                    const isOpen = (e.currentTarget as HTMLDetailsElement).open;
                    setBagianTerbuka((prev) => (prev.E === isOpen ? prev : { ...prev, E: isOpen }));
                }}
                className="rounded-xl border border-white-light bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]"
            >
                <summary className="cursor-pointer list-none px-4 py-3.5 text-base font-extrabold text-primary">
                    <span>E. Perilaku Anggota Keluarga</span>
                </summary>
                <div className="space-y-4 border-t border-white-light p-4 dark:border-[#1b2e4b]">
                    <RadioPilihan
                        legend="1. Apakah anggota keluarga Anda terbiasa mencuci tangan dengan sabun sebelum makan?"
                        name="e2_cuci_tangan_sebelum_makan"
                        value={nilai.e2_cuci_tangan_sebelum_makan}
                        options={[
                            { value: 'ya', label: 'a. Ya' },
                            { value: 'tidak', label: 'b. Tidak' },
                        ]}
                        onChange={(v) =>
                            onChange({ e2_cuci_tangan_sebelum_makan: v as KuesionerSmdInput['e2_cuci_tangan_sebelum_makan'] })
                        }
                    />

                    <RadioPilihan
                        legend="2. Apakah keluarga Anda biasa Buang Air Besar di jamban?"
                        name="e3_bab_di_jamban"
                        value={nilai.e3_bab_di_jamban}
                        options={[
                            { value: 'ya', label: 'a. Ya' },
                            { value: 'tidak', label: 'b. Tidak' },
                        ]}
                        onChange={(v) => onChange({ e3_bab_di_jamban: v as KuesionerSmdInput['e3_bab_di_jamban'] })}
                    />

                    <RadioPilihan
                        legend="3. Apakah keluarga Anda biasa cuci tangan dengan sabun setelah BAB?"
                        name="e4_cuci_tangan_setelah_bab"
                        value={nilai.e4_cuci_tangan_setelah_bab}
                        options={[
                            { value: 'ya', label: 'a. Ya' },
                            { value: 'tidak', label: 'b. Tidak' },
                        ]}
                        onChange={(v) =>
                            onChange({ e4_cuci_tangan_setelah_bab: v as KuesionerSmdInput['e4_cuci_tangan_setelah_bab'] })
                        }
                    />

                    <RadioPilihan
                        legend="4. Apakah anggota keluarga Anda melakukan pemberantasan sarang nyamuk minimal 1 minggu sekali?"
                        name="e5_pemberantasan_sarang_nyamuk"
                        value={nilai.e5_pemberantasan_sarang_nyamuk}
                        options={[
                            { value: 'ya', label: 'a. Ya' },
                            { value: 'tidak', label: 'b. Tidak' },
                        ]}
                        onChange={(v) =>
                            onChange({ e5_pemberantasan_sarang_nyamuk: v as KuesionerSmdInput['e5_pemberantasan_sarang_nyamuk'] })
                        }
                    />

                    <RadioPilihan
                        legend="5. Apakah keluarga Anda biasa melakukan aktivitas fisik minimal 30 menit setiap hari?"
                        name="e6_aktivitas_fisik_30_menit"
                        value={nilai.e6_aktivitas_fisik_30_menit}
                        columns={3}
                        options={Object.entries(LABEL_E6_AKTIVITAS).map(([value, label]) => ({ value, label }))}
                        onChange={(v) =>
                            onChange({ e6_aktivitas_fisik_30_menit: v as KuesionerSmdInput['e6_aktivitas_fisik_30_menit'] })
                        }
                    />

                    <RadioPilihan
                        legend="6. Berapa kali Anda dan keluarga mengkonsumsi buah dalam 1 minggu?"
                        name="e7_konsumsi_buah_seminggu"
                        value={nilai.e7_konsumsi_buah_seminggu}
                        options={Object.entries(LABEL_E7_BUAH).map(([value, label]) => ({ value, label }))}
                        onChange={(v) =>
                            onChange({ e7_konsumsi_buah_seminggu: v as KuesionerSmdInput['e7_konsumsi_buah_seminggu'] })
                        }
                    />
                </div>
            </details>

            {/* F. KESEHATAN REMAJA */}
            <details
                id="smd-bagian-F"
                open={bagianTerbuka.F}
                onToggle={(e) => {
                    const isOpen = (e.currentTarget as HTMLDetailsElement).open;
                    setBagianTerbuka((prev) => (prev.F === isOpen ? prev : { ...prev, F: isOpen }));
                }}
                className="rounded-xl border border-white-light bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]"
            >
                <summary className="cursor-pointer list-none px-4 py-3.5 text-base font-extrabold text-primary">
                    <span>F. Kesehatan Remaja (isi bila ada remaja di keluarga)</span>
                </summary>
                <div className="space-y-4 border-t border-white-light p-4 dark:border-[#1b2e4b]">
                    <RadioPilihan
                        legend="1. Apakah Remaja tahu tentang adanya Posyandu Remaja?"
                        name="f1_tahu_posyandu_remaja"
                        value={nilai.f1_tahu_posyandu_remaja}
                        allowClear
                        options={[
                            { value: 'ya', label: 'a. Ya' },
                            { value: 'tidak', label: 'b. Tidak' },
                        ]}
                        onChange={(v) => onChange({ f1_tahu_posyandu_remaja: v as KuesionerSmdInput['f1_tahu_posyandu_remaja'] })}
                    />

                    <RadioPilihan
                        legend="2. Jika sudah tahu tentang Posyandu Remaja, apakah Remaja sudah pernah ke Posyandu Remaja?"
                        name="f2_pernah_ke_posyandu_remaja"
                        value={nilai.f2_pernah_ke_posyandu_remaja}
                        allowClear
                        options={[
                            { value: 'pernah', label: 'a. Pernah' },
                            { value: 'belum', label: 'b. Belum' },
                        ]}
                        onChange={(v) =>
                            onChange({ f2_pernah_ke_posyandu_remaja: v as KuesionerSmdInput['f2_pernah_ke_posyandu_remaja'] })
                        }
                    />

                    <div className="space-y-2">
                        <RadioPilihan
                            legend="3. Apakah remaja merokok?"
                            name="f3_remaja_merokok"
                            value={nilai.f3_remaja_merokok}
                            allowClear
                            options={[
                                { value: 'ya', label: 'Ya' },
                                { value: 'tidak', label: 'Tidak' },
                            ]}
                            onChange={(v) => onChange({ f3_remaja_merokok: v as KuesionerSmdInput['f3_remaja_merokok'] })}
                        />
                        {nilai.f3_remaja_merokok === 'ya' && (
                            <input
                                type="text"
                                aria-label="Sudah berapa lama remaja merokok"
                                value={nilai.f3_lama_merokok}
                                onChange={(e) => onChange({ f3_lama_merokok: e.target.value })}
                                placeholder="Sudah berapa lama? (contoh: 1 tahun)"
                                className="form-input"
                            />
                        )}
                    </div>

                    <div className="space-y-2">
                        <RadioPilihan
                            legend="4. Apakah terdapat masalah reproduksi pada remaja Putri/Putra?"
                            name="f4_masalah_reproduksi"
                            value={nilai.f4_masalah_reproduksi}
                            allowClear
                            options={[
                                { value: 'ya', label: 'Ya' },
                                { value: 'tidak', label: 'Tidak' },
                            ]}
                            onChange={(v) => onChange({ f4_masalah_reproduksi: v as KuesionerSmdInput['f4_masalah_reproduksi'] })}
                        />
                        {nilai.f4_masalah_reproduksi === 'ya' && (
                            <input
                                type="text"
                                aria-label="Sebutkan masalah reproduksi remaja"
                                value={nilai.f4_keterangan}
                                onChange={(e) => onChange({ f4_keterangan: e.target.value })}
                                placeholder="Sebutkan masalah reproduksi..."
                                className="form-input"
                            />
                        )}
                    </div>

                    <div className="space-y-2">
                        <RadioPilihan
                            legend="5. Bagaimana sikap remaja bila menghadapi masalah?"
                            name="f5_sikap_masalah"
                            value={nilai.f5_sikap_masalah}
                            columns={1}
                            allowClear
                            options={Object.entries(LABEL_F5_SIKAP).map(([value, label]) => ({ value, label }))}
                            onChange={(v) => onChange({ f5_sikap_masalah: v as KuesionerSmdInput['f5_sikap_masalah'] })}
                        />
                        {nilai.f5_sikap_masalah === 'lainnya' && (
                            <input
                                type="text"
                                aria-label="Sikap remaja lainnya"
                                value={nilai.f5_sikap_lainnya}
                                onChange={(e) => onChange({ f5_sikap_lainnya: e.target.value })}
                                placeholder="Sebutkan sikap lainnya..."
                                className="form-input"
                            />
                        )}
                    </div>
                </div>
            </details>

            {/* G. KESEHATAN LANSIA */}
            <details
                id="smd-bagian-G"
                open={bagianTerbuka.G}
                onToggle={(e) => {
                    const isOpen = (e.currentTarget as HTMLDetailsElement).open;
                    setBagianTerbuka((prev) => (prev.G === isOpen ? prev : { ...prev, G: isOpen }));
                }}
                className="rounded-xl border border-white-light bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]"
            >
                <summary className="cursor-pointer list-none px-4 py-3.5 text-base font-extrabold text-primary">
                    <span>G. Kesehatan Lansia (isi bila ada lansia di keluarga)</span>
                </summary>
                <div className="space-y-4 border-t border-white-light p-4 dark:border-[#1b2e4b]">
                    <RadioPilihan
                        legend="1. Apakah terdapat Posyandu Lansia di tempat Anda?"
                        name="g1_ada_posyandu_lansia"
                        value={nilai.g1_ada_posyandu_lansia}
                        allowClear
                        options={[
                            { value: 'ya', label: 'a. Ya' },
                            { value: 'tidak', label: 'b. Tidak' },
                        ]}
                        onChange={(v) => onChange({ g1_ada_posyandu_lansia: v as KuesionerSmdInput['g1_ada_posyandu_lansia'] })}
                    />

                    <RadioPilihan
                        legend="2. Apakah Lansia memanfaatkan/datang ke Posyandu Lansia?"
                        name="g2_manfaatkan_posyandu_lansia"
                        value={nilai.g2_manfaatkan_posyandu_lansia}
                        allowClear
                        options={[
                            { value: 'ya', label: 'a. Ya' },
                            { value: 'tidak', label: 'b. Tidak' },
                        ]}
                        onChange={(v) =>
                            onChange({ g2_manfaatkan_posyandu_lansia: v as KuesionerSmdInput['g2_manfaatkan_posyandu_lansia'] })
                        }
                    />

                    <fieldset className="space-y-2">
                        <legend className="text-sm font-bold text-black dark:text-white">
                            3. Penyakit apakah yang pernah dialami oleh Lansia?
                        </legend>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {Object.entries(LABEL_G3_LANSIA).map(([kode, label]) => {
                                const checked = nilai.g3_penyakit_lansia.includes(kode as any);
                                return (
                                    <label
                                        key={kode}
                                        className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2.5 text-sm font-semibold ${
                                            checked
                                                ? 'border-primary bg-primary-light/60 text-primary dark:bg-primary/20 dark:text-white'
                                                : 'border-white-light dark:border-[#1b2e4b]'
                                        }`}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={() =>
                                                toggleMultiArray('g3_penyakit_lansia', kode as KuesionerSmdInput['g3_penyakit_lansia'][number])
                                            }
                                            className="form-checkbox"
                                        />
                                        <span>{label}</span>
                                    </label>
                                );
                            })}
                        </div>
                    </fieldset>

                    <div>
                        <label htmlFor="g4_masalah_kesehatan_lainnya" className="mb-1 block text-sm font-bold">
                            4. Masalah kesehatan lainnya yang mungkin sedang dirasakan saat ini (sebutkan gejalanya):
                        </label>
                        <textarea
                            id="g4_masalah_kesehatan_lainnya"
                            rows={2}
                            value={nilai.g4_masalah_kesehatan_lainnya}
                            onChange={(e) => onChange({ g4_masalah_kesehatan_lainnya: e.target.value })}
                            placeholder="Sebutkan gejala atau keluhan yang dirasakan..."
                            className="form-textarea"
                        />
                    </div>
                </div>
            </details>

            {/* Catatan Tambahan Kader */}
            <div className="rounded-xl border border-white-light bg-white p-4 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
                <label htmlFor="catatan_kader_smd" className="mb-1 block text-sm font-bold">
                    Catatan Khusus Kader untuk Puskesmas (Opsional)
                </label>
                <textarea
                    id="catatan_kader_smd"
                    rows={2}
                    value={catatanKader}
                    onChange={(e) => onCatatanKaderChange(e.target.value)}
                    placeholder="Contoh: Keluarga perlu tindak lanjut kunjungan bidan atau edukasi PHBS"
                    className="form-textarea"
                />
            </div>
        </div>
    );
};

export default KuesionerSmdForm;
