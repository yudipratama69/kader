import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    AnggotaKeluargaInput,
    KeluargaPayload,
    KuesionerSmdInput,
    WilayahOpsiItem,
} from '@/src/types/pendataan';
import {
    formatTanggalIndonesia,
    gabungKuesionerSmd,
    hitungUsiaLengkap,
    hitungUsiaTahun,
    LABEL_HUBUNGAN,
    LABEL_JKN,
    OPSI_AGAMA,
    OPSI_PEKERJAAN,
    OPSI_PENDIDIKAN,
} from '@/src/utils/labelPendataan';
import { wilayahService } from '@/src/services/wilayahService';
import KuesionerSmdForm from './KuesionerSmdForm';
import RingkasanKuesionerSmd from '@/src/components/Common/RingkasanKuesionerSmd';
import SearchableComboBox, { ComboOption } from '@/src/components/Common/SearchableComboBox';

interface FormPendataanKeluargaProps {
    mode: 'tambah' | 'ubah';
    dataAwal?: Partial<KeluargaPayload>;
    sedangMenyimpan: boolean;
    pesanErrorServer?: string | null;
    catatanPetugas?: string | null;
    onSubmit: (payload: KeluargaPayload) => Promise<void>;
    onBatal: () => void;
}

const buatAnggotaKosong = (hubungan: AnggotaKeluargaInput['hubungan_keluarga'] = 'anak'): AnggotaKeluargaInput => ({
    nik: '',
    nama_lengkap: '',
    hubungan_keluarga: hubungan,
    jenis_kelamin: hubungan === 'istri' ? 'P' : 'L',
    tempat_lahir: '',
    tanggal_lahir: '',
    agama: 'Islam',
    golongan_darah: 'tidak_tahu',
    status_perkawinan: hubungan === 'kepala_keluarga' || hubungan === 'istri' || hubungan === 'suami' ? 'kawin' : 'belum_kawin',
    pendidikan_terakhir: 'SMA/SMK',
    pekerjaan: '',
    kepemilikan_bpjs: false,
    nomor_bpjs: '',
    status_hamil: false,
    status_balita: false,
    status_lansia: false,
    riwayat_penyakit: '',
    status_vaksin_imunisasi: '',
});

const DAFTAR_TAHAP = [
    { nomor: 1, judul: 'Data KK & Alamat' },
    { nomor: 2, judul: 'Anggota Keluarga' },
    { nomor: 3, judul: 'Kuesioner SMD (A–G)' },
    { nomor: 4, judul: 'Ringkasan & Kirim' },
];

const tambahOpsiComboUnik = (daftar: ComboOption[], nilaiSaatIni: string): ComboOption[] => {
    const bersih = nilaiSaatIni.trim();
    if (bersih && !daftar.some((o) => o.value.toLowerCase() === bersih.toLowerCase())) {
        return [{ value: bersih, label: bersih }, ...daftar];
    }
    return daftar;
};

const FormPendataanKeluarga: React.FC<FormPendataanKeluargaProps> = ({
    mode,
    dataAwal,
    sedangMenyimpan,
    pesanErrorServer,
    catatanPetugas,
    onSubmit,
    onBatal,
}) => {
    const kepalaAwal =
        dataAwal?.anggota?.find((a) => a.hubungan_keluarga === 'kepala_keluarga') || dataAwal?.anggota?.[0];
    const tglLahirKepalaAwal = dataAwal?.tanggal_lahir_kepala || kepalaAwal?.tanggal_lahir || '';
    const umurKepalaAwal =
        dataAwal?.umur_kepala !== undefined && dataAwal?.umur_kepala !== null
            ? String(dataAwal.umur_kepala)
            : tglLahirKepalaAwal
            ? String(hitungUsiaTahun(tglLahirKepalaAwal) ?? '')
            : '';

    const [tahap, setTahap] = useState(1);
    const stepHeadingRef = useRef<HTMLHeadingElement>(null);
    const errorAlertRef = useRef<HTMLDivElement>(null);
    const [errorLokal, setErrorLokal] = useState<string | null>(null);
    const [tersentuh, setTersentuh] = useState<Record<string, boolean>>({});
    const [cobaTahap1, setCobaTahap1] = useState(false);

    const [daftarKabupaten, setDaftarKabupaten] = useState<WilayahOpsiItem[]>(() =>
        wilayahService.daftarKabupatenBawaan()
    );
    const [daftarKecamatan, setDaftarKecamatan] = useState<WilayahOpsiItem[]>([]);
    const [daftarDesa, setDaftarDesa] = useState<WilayahOpsiItem[]>([]);
    const [memuatKecamatan, setMemuatKecamatan] = useState(false);
    const [memuatDesa, setMemuatDesa] = useState(false);

    const [nomorKk, setNomorKk] = useState(dataAwal?.nomor_kk || '');
    const [noUrut, setNoUrut] = useState(dataAwal?.no_urut || '');
    const [namaPosyandu, setNamaPosyandu] = useState(dataAwal?.nama_posyandu || '');
    const [namaKepala, setNamaKepala] = useState(dataAwal?.nama_kepala_keluarga || '');
    const [tglLahirKepala, setTglLahirKepala] = useState(tglLahirKepalaAwal);
    const [umurKepala, setUmurKepala] = useState(umurKepalaAwal);
    const [jenisKelaminKepala, setJenisKelaminKepala] = useState<'L' | 'P'>(
        dataAwal?.jenis_kelamin_kepala || kepalaAwal?.jenis_kelamin || 'L'
    );
    const [agamaKepala, setAgamaKepala] = useState(dataAwal?.agama_kepala || kepalaAwal?.agama || 'Islam');
    const [pendidikanKepala, setPendidikanKepala] = useState(
        dataAwal?.pendidikan_kepala || kepalaAwal?.pendidikan_terakhir || 'SMA/SMK'
    );
    const [pekerjaanKepala, setPekerjaanKepala] = useState(
        dataAwal?.pekerjaan_kepala || kepalaAwal?.pekerjaan || ''
    );
    const [emailKepala, setEmailKepala] = useState(dataAwal?.email_kepala || '');
    const [tanggalPendataan, setTanggalPendataan] = useState(
        dataAwal?.tanggal_pendataan || new Date().toISOString().slice(0, 10)
    );
    const [alamatLengkap, setAlamatLengkap] = useState(dataAwal?.alamat_lengkap || '');
    const [rt, setRt] = useState(dataAwal?.rt || '');
    const [rw, setRw] = useState(dataAwal?.rw || '');
    const [dusun, setDusun] = useState(dataAwal?.dusun_lingkungan || '');
    const [desa, setDesa] = useState(dataAwal?.desa_kelurahan || '');
    const [kecamatan, setKecamatan] = useState(dataAwal?.kecamatan || '');
    const [kabupaten, setKabupaten] = useState(dataAwal?.kabupaten_kota || '');
    const [kodeKabupaten, setKodeKabupaten] = useState<string>(() => {
        const awal = (dataAwal?.kabupaten_kota || '').trim().toLowerCase();
        return wilayahService.daftarKabupatenBawaan().find((k) => k.nama.toLowerCase() === awal)?.kode || '';
    });
    const [kodeKecamatan, setKodeKecamatan] = useState<string>('');
    const [noHpKeluarga, setNoHpKeluarga] = useState(dataAwal?.no_hp_keluarga || '');
    const [kepemilikanJkn, setKepemilikanJkn] = useState<KeluargaPayload['kepemilikan_jkn']>(
        dataAwal?.kepemilikan_jkn || 'semua_terdaftar'
    );
    const [nomorBpjsKepala, setNomorBpjsKepala] = useState(
        dataAwal?.nomor_bpjs_kepala || kepalaAwal?.nomor_bpjs || ''
    );
    const [catatanKader, setCatatanKader] = useState(dataAwal?.catatan_kader || '');

    const [anggota, setAnggota] = useState<AnggotaKeluargaInput[]>(
        dataAwal?.anggota && dataAwal.anggota.length > 0
            ? dataAwal.anggota.map((a) => ({
                  ...buatAnggotaKosong(a.hubungan_keluarga),
                  ...a,
                  nik: a.nik || '',
                  tempat_lahir: a.tempat_lahir || '',
                  agama: a.agama || 'Islam',
                  pendidikan_terakhir: a.pendidikan_terakhir || '',
                  pekerjaan: a.pekerjaan || '',
                  nomor_bpjs: a.nomor_bpjs || '',
                  riwayat_penyakit: a.riwayat_penyakit || '',
                  status_vaksin_imunisasi: a.status_vaksin_imunisasi || '',
              }))
            : [
                  {
                      ...buatAnggotaKosong('kepala_keluarga'),
                      agama: dataAwal?.agama_kepala || 'Islam',
                      pendidikan_terakhir: dataAwal?.pendidikan_kepala || 'SMA/SMK',
                  },
              ]
    );

    const [kuesionerSmd, setKuesionerSmd] = useState<KuesionerSmdInput>(() =>
        gabungKuesionerSmd(dataAwal?.kuesioner_smd)
    );

    useEffect(() => {
        stepHeadingRef.current?.focus();
    }, [tahap]);

    useEffect(() => {
        let aktif = true;
        wilayahService.kabupaten().then((hasil) => {
            if (aktif && hasil.length > 0) {
                setDaftarKabupaten(hasil);
            }
        });
        return () => {
            aktif = false;
        };
    }, []);

    useEffect(() => {
        if (!kabupaten.trim()) {
            setDaftarKecamatan([]);
            return;
        }
        let aktif = true;
        setMemuatKecamatan(true);
        wilayahService
            .kecamatan({ kode_kabupaten: kodeKabupaten || undefined, kabupaten_kota: kabupaten })
            .then((hasil) => {
                if (aktif) setDaftarKecamatan(hasil);
            })
            .finally(() => {
                if (aktif) setMemuatKecamatan(false);
            });
        return () => {
            aktif = false;
        };
    }, [kabupaten, kodeKabupaten]);

    useEffect(() => {
        if (!kabupaten.trim() || !kecamatan.trim()) {
            setDaftarDesa([]);
            return;
        }
        let aktif = true;
        setMemuatDesa(true);
        const kodeKecResolved =
            kodeKecamatan ||
            daftarKecamatan.find((k) => k.nama.toLowerCase() === kecamatan.trim().toLowerCase())?.kode;

        wilayahService
            .desa({
                kode_kecamatan: kodeKecResolved || undefined,
                kabupaten_kota: kabupaten,
                kecamatan,
            })
            .then((hasil) => {
                if (aktif) setDaftarDesa(hasil);
            })
            .finally(() => {
                if (aktif) setMemuatDesa(false);
            });
        return () => {
            aktif = false;
        };
    }, [kabupaten, kecamatan, kodeKecamatan, daftarKecamatan]);

    const hariIniIso = useMemo(() => new Date().toISOString().slice(0, 10), []);

    const opsiKabupaten = useMemo<ComboOption[]>(() => {
        const list = daftarKabupaten.map((k) => ({
            value: k.nama,
            label: k.nama,
            sublabel: k.provinsi || undefined,
            kode: k.kode,
        }));
        return tambahOpsiComboUnik(list, kabupaten);
    }, [daftarKabupaten, kabupaten]);

    const opsiKecamatan = useMemo<ComboOption[]>(() => {
        const list = daftarKecamatan.map((k) => ({
            value: k.nama,
            label: k.nama,
            kode: k.kode,
        }));
        return tambahOpsiComboUnik(list, kecamatan);
    }, [daftarKecamatan, kecamatan]);

    const opsiDesa = useMemo<ComboOption[]>(() => {
        const list = daftarDesa.map((d) => ({
            value: d.nama,
            label: d.nama,
            kode: d.kode,
        }));
        return tambahOpsiComboUnik(list, desa);
    }, [daftarDesa, desa]);

    const tandaiTersentuh = (field: string) => {
        setTersentuh((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
    };

    const statusFieldTidakValid = (field: string, kosongAtauSalah: boolean): boolean =>
        (cobaTahap1 || Boolean(tersentuh[field])) && kosongAtauSalah;

    const sinkronkanAnggotaKepala = (perubahan: Partial<AnggotaKeluargaInput>) => {
        setAnggota((prev) => {
            const idxKepala = prev.findIndex((a) => a.hubungan_keluarga === 'kepala_keluarga');
            if (idxKepala === -1) return prev;
            return prev.map((item, idx) => {
                if (idx !== idxKepala) return item;
                const diperbarui = { ...item, ...perubahan };
                if (perubahan.tanggal_lahir !== undefined) {
                    const usia = hitungUsiaTahun(perubahan.tanggal_lahir);
                    if (usia !== null) {
                        diperbarui.status_balita = usia < 5;
                        diperbarui.status_lansia = usia >= 60;
                    }
                }
                if (perubahan.jenis_kelamin === 'L') {
                    diperbarui.status_hamil = false;
                }
                return diperbarui;
            });
        });
    };

    const handleUbahTglLahirKepala = (nilaiTgl: string) => {
        setTglLahirKepala(nilaiTgl);
        const usiaOtomatis = hitungUsiaTahun(nilaiTgl);
        if (usiaOtomatis !== null) {
            setUmurKepala(String(usiaOtomatis));
        } else if (!nilaiTgl) {
            setUmurKepala('');
        }
        sinkronkanAnggotaKepala({ tanggal_lahir: nilaiTgl });
    };

    const handleUbahKabupaten = (kabBaru: string, opsi?: ComboOption) => {
        setKabupaten(kabBaru);
        setKodeKabupaten(opsi?.kode || '');
        setKecamatan('');
        setKodeKecamatan('');
        setDesa('');
    };

    const handleUbahKecamatan = (kecBaru: string, opsi?: ComboOption) => {
        setKecamatan(kecBaru);
        setKodeKecamatan(opsi?.kode || '');
        setDesa('');
    };

    const handleUbahDesa = (desaBaru: string) => {
        setDesa(desaBaru);
    };

    const ubahAnggota = (indeks: number, perubahan: Partial<AnggotaKeluargaInput>) => {
        let apakahKepala = false;
        setAnggota((prev) =>
            prev.map((item, idx) => {
                if (idx !== indeks) return item;
                apakahKepala = item.hubungan_keluarga === 'kepala_keluarga';
                const diperbarui = { ...item, ...perubahan };

                if (perubahan.tanggal_lahir !== undefined) {
                    const usia = hitungUsiaTahun(perubahan.tanggal_lahir);
                    if (usia !== null) {
                        diperbarui.status_balita = usia < 5;
                        diperbarui.status_lansia = usia >= 60;
                    }
                }
                if (perubahan.jenis_kelamin === 'L') {
                    diperbarui.status_hamil = false;
                }
                return diperbarui;
            })
        );

        if (apakahKepala) {
            if (perubahan.nama_lengkap !== undefined) setNamaKepala(perubahan.nama_lengkap);
            if (perubahan.tanggal_lahir !== undefined) {
                setTglLahirKepala(perubahan.tanggal_lahir);
                const usia = hitungUsiaTahun(perubahan.tanggal_lahir);
                if (usia !== null) setUmurKepala(String(usia));
            }
            if (perubahan.jenis_kelamin !== undefined) setJenisKelaminKepala(perubahan.jenis_kelamin);
            if (perubahan.agama !== undefined) setAgamaKepala(perubahan.agama);
            if (perubahan.pendidikan_terakhir !== undefined) setPendidikanKepala(perubahan.pendidikan_terakhir);
            if (perubahan.pekerjaan !== undefined) setPekerjaanKepala(perubahan.pekerjaan);
            if (perubahan.kepemilikan_bpjs === false) {
                setNomorBpjsKepala('');
            } else if (perubahan.nomor_bpjs !== undefined) {
                setNomorBpjsKepala(perubahan.nomor_bpjs);
            }
        }
    };

    const handleUbahKepemilikanJkn = (opsi: KeluargaPayload['kepemilikan_jkn']) => {
        setKepemilikanJkn(opsi);
        if (opsi === 'belum_terdaftar') {
            setNomorBpjsKepala('');
            sinkronkanAnggotaKepala({ kepemilikan_bpjs: false, nomor_bpjs: '' });
        } else if (opsi === 'semua_terdaftar') {
            sinkronkanAnggotaKepala({ kepemilikan_bpjs: true, nomor_bpjs: nomorBpjsKepala });
        }
    };

    const validasiTahap = (langkah: number): boolean => {
        setErrorLokal(null);

        if (langkah === 1) {
            setCobaTahap1(true);
            if (!/^\d{16}$/.test(nomorKk.trim())) {
                setErrorLokal('Nomor KK wajib diisi tepat 16 digit angka.');
                return false;
            }
            if (!namaKepala.trim()) {
                setErrorLokal('Nama Kepala Keluarga wajib diisi.');
                return false;
            }
            if (!namaPosyandu.trim()) {
                setErrorLokal('Nama Posyandu wajib diisi.');
                return false;
            }
            if (!tglLahirKepala && umurKepala.trim() === '') {
                setErrorLokal('Tanggal lahir atau umur Kepala Keluarga wajib diisi.');
                return false;
            }
            if (umurKepala.trim() !== '') {
                const angkaUmur = Number(umurKepala);
                if (!Number.isInteger(angkaUmur) || angkaUmur < 0 || angkaUmur > 150) {
                    setErrorLokal('Umur Kepala Keluarga harus berupa angka antara 0 sampai 150 tahun.');
                    return false;
                }
            }
            if (!agamaKepala.trim() || !pendidikanKepala.trim() || !pekerjaanKepala.trim()) {
                setErrorLokal('Agama, pendidikan, dan pekerjaan Kepala Keluarga wajib dilengkapi.');
                return false;
            }
            if (emailKepala.trim() !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailKepala.trim())) {
                setErrorLokal('Format alamat email Kepala Keluarga tidak valid.');
                return false;
            }
            if (
                !alamatLengkap.trim() ||
                !rt.trim() ||
                !rw.trim() ||
                !kabupaten.trim() ||
                !kecamatan.trim() ||
                !desa.trim() ||
                !dusun.trim()
            ) {
                setErrorLokal('Alamat lengkap, RT, RW, Kabupaten, Kecamatan, Desa/Kelurahan, dan Dusun wajib dilengkapi.');
                return false;
            }
            if (!tanggalPendataan) {
                setErrorLokal('Tanggal pendataan wajib diisi.');
                return false;
            }
        }

        if (langkah === 2) {
            if (anggota.length === 0) {
                setErrorLokal('Minimal harus terdapat 1 anggota keluarga.');
                return false;
            }
            for (let i = 0; i < anggota.length; i++) {
                const a = anggota[i];
                if (!a.nama_lengkap.trim()) {
                    setErrorLokal(`Nama lengkap anggota ke-${i + 1} wajib diisi.`);
                    return false;
                }
                if (a.nik.trim() !== '' && !/^\d{16}$/.test(a.nik.trim())) {
                    setErrorLokal(`NIK anggota ke-${i + 1} (${a.nama_lengkap}) harus 16 digit angka jika diisi.`);
                    return false;
                }
                if (!a.tanggal_lahir) {
                    setErrorLokal(`Tanggal lahir anggota ke-${i + 1} (${a.nama_lengkap}) wajib diisi.`);
                    return false;
                }
            }
        }

        if (langkah === 3) {
            if (!kuesionerSmd.d1_sumber_air_bersih.length) {
                setErrorLokal('Kuesioner Poin D.1 (sumber air bersih) minimal harus dipilih satu.');
                return false;
            }
            if (!kuesionerSmd.d2_kualitas_air_bersih.length) {
                setErrorLokal('Kuesioner Poin D.2 (kualitas air bersih) minimal harus dipilih satu.');
                return false;
            }
        }

        return true;
    };

    const lanjutTahap = () => {
        if (validasiTahap(tahap)) {
            setTahap((t) => Math.min(4, t + 1));
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            errorAlertRef.current?.focus();
        }
    };

    const kembaliTahap = () => {
        setErrorLokal(null);
        setTahap((t) => Math.max(1, t - 1));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const bangunPayload = (): KeluargaPayload => ({
        nomor_kk: nomorKk.trim(),
        no_urut: noUrut.trim() || null,
        nama_posyandu: namaPosyandu.trim(),
        nama_kepala_keluarga: namaKepala.trim(),
        tanggal_lahir_kepala: tglLahirKepala || null,
        umur_kepala: umurKepala.trim() !== '' ? Number(umurKepala) : null,
        jenis_kelamin_kepala: jenisKelaminKepala,
        agama_kepala: agamaKepala.trim() || null,
        pendidikan_kepala: pendidikanKepala.trim() || null,
        pekerjaan_kepala: pekerjaanKepala.trim() || null,
        alamat_lengkap: alamatLengkap.trim(),
        rt: rt.trim(),
        rw: rw.trim(),
        dusun_lingkungan: dusun.trim(),
        desa_kelurahan: desa.trim(),
        kecamatan: kecamatan.trim(),
        kabupaten_kota: kabupaten.trim(),
        no_hp_keluarga: noHpKeluarga.trim(),
        email_kepala: emailKepala.trim() || null,
        kepemilikan_jkn: kepemilikanJkn,
        nomor_bpjs_kepala: kepemilikanJkn === 'belum_terdaftar' ? null : nomorBpjsKepala.trim() || null,
        tanggal_pendataan: tanggalPendataan,
        catatan_kader: catatanKader.trim(),
        anggota: anggota.map((a) => ({
            ...a,
            nik: a.nik.trim(),
            nama_lengkap: a.nama_lengkap.trim(),
            tempat_lahir: a.tempat_lahir.trim(),
            agama: a.agama.trim(),
            nomor_bpjs: a.kepemilikan_bpjs ? a.nomor_bpjs.trim() : '',
        })),
        kuesioner_smd: {
            ...kuesionerSmd,
            c1_keluhan_sakit: kuesionerSmd.c1_keluhan_sakit.length ? kuesionerSmd.c1_keluhan_sakit : ['tidak_pernah'],
        },
    });

    const handleSubmitFinal = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validasiTahap(1) || !validasiTahap(2) || !validasiTahap(3)) {
            errorAlertRef.current?.focus();
            return;
        }
        await onSubmit(bangunPayload());
    };

    return (
        <div className="space-y-5">
            {catatanPetugas && (
                <div role="alert" className="rounded-xl border border-danger/30 bg-danger-light p-4 text-sm text-danger dark:bg-danger/15">
                    <strong className="block font-extrabold">Catatan Perbaikan dari Petugas Puskesmas:</strong>
                    <p className="mt-1">{catatanPetugas}</p>
                </div>
            )}

            {/* Indikator Progres Multi-Step */}
            <nav aria-label="Tahapan Pendataan Keluarga" className="panel p-4">
                <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {DAFTAR_TAHAP.map((item) => {
                        const selesai = tahap > item.nomor;
                        const aktif = tahap === item.nomor;
                        return (
                            <li key={item.nomor}>
                                <button
                                    type="button"
                                    aria-current={aktif ? 'step' : undefined}
                                    onClick={() => {
                                        if (item.nomor < tahap || validasiTahap(tahap)) {
                                            setTahap(item.nomor);
                                        }
                                    }}
                                    className={`flex min-h-[48px] w-full items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${
                                        aktif
                                            ? 'border-primary bg-primary text-white shadow-sm'
                                            : selesai
                                            ? 'border-success/40 bg-success-light text-success dark:bg-success/15'
                                            : 'border-white-light bg-white text-[#506690] dark:border-[#1b2e4b] dark:bg-[#0e1726] dark:text-white-dark'
                                    }`}
                                >
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-black/15 text-xs">
                                        {selesai ? '✓' : item.nomor}
                                    </span>
                                    <span className="leading-tight">{item.judul}</span>
                                </button>
                            </li>
                        );
                    })}
                </ol>
            </nav>

            {(errorLokal || pesanErrorServer) && (
                <div
                    ref={errorAlertRef}
                    tabIndex={-1}
                    role="alert"
                    className="rounded-xl border border-danger/30 bg-danger-light p-4 text-sm font-semibold text-danger dark:bg-danger/15"
                >
                    {errorLokal || pesanErrorServer}
                </div>
            )}

            <form onSubmit={handleSubmitFinal} className="space-y-6">
                {/* TAHAP 1: DATA KK & ALAMAT */}
                <section hidden={tahap !== 1} className="panel space-y-5 p-4 sm:p-6">
                    <div>
                        <h2 ref={tahap === 1 ? stepHeadingRef : undefined} tabIndex={-1} className="text-lg font-extrabold text-black dark:text-white">
                            1. Data Kepala Keluarga (KK) &amp; Alamat
                        </h2>
                        <p className="text-sm text-white-dark">
                            Lengkapi identitas Kepala Keluarga sesuai KK/KTP dan pilih wilayah tempat tinggal.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="sm:col-span-2">
                            <label htmlFor="nomor_kk" className="mb-1 block text-sm font-bold">
                                Nomor Kartu Keluarga (KK) <span className="text-danger">*</span>
                            </label>
                            <span id="hint-kk" className="mb-1 block text-xs text-white-dark">
                                Tepat 16 digit angka tanpa spasi
                            </span>
                            <input
                                id="nomor_kk"
                                name="nomor_kk"
                                type="text"
                                inputMode="numeric"
                                maxLength={16}
                                pattern="\d{16}"
                                enterKeyHint="next"
                                autoCapitalize="none"
                                spellCheck={false}
                                aria-describedby="hint-kk"
                                aria-invalid={statusFieldTidakValid('nomor_kk', !/^\d{16}$/.test(nomorKk.trim())) ? 'true' : 'false'}
                                value={nomorKk}
                                onChange={(e) => {
                                    tandaiTersentuh('nomor_kk');
                                    setNomorKk(e.target.value.replace(/\D/g, '').slice(0, 16));
                                }}
                                onBlur={() => tandaiTersentuh('nomor_kk')}
                                placeholder="3201xxxxxxxxxxxx"
                                className="form-input font-mono"
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="no_urut" className="mb-1 block text-sm font-bold">
                                No. Urut Kuesioner
                            </label>
                            <span className="mb-1 block text-xs text-white-dark">Opsional (formulir SMD)</span>
                            <input
                                id="no_urut"
                                name="no_urut"
                                type="text"
                                maxLength={20}
                                autoCapitalize="none"
                                spellCheck={false}
                                value={noUrut}
                                onChange={(e) => setNoUrut(e.target.value)}
                                placeholder="Contoh: 001"
                                className="form-input"
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label htmlFor="nama_kepala_keluarga" className="mb-1 block text-sm font-bold">
                                Nama Kepala Keluarga <span className="text-danger">*</span>
                            </label>
                            <input
                                id="nama_kepala_keluarga"
                                name="nama_kepala_keluarga"
                                type="text"
                                autoComplete="name"
                                enterKeyHint="next"
                                aria-invalid={statusFieldTidakValid('nama_kepala', !namaKepala.trim()) ? 'true' : 'false'}
                                value={namaKepala}
                                onChange={(e) => {
                                    const nama = e.target.value;
                                    tandaiTersentuh('nama_kepala');
                                    setNamaKepala(nama);
                                    sinkronkanAnggotaKepala({ nama_lengkap: nama });
                                }}
                                onBlur={() => tandaiTersentuh('nama_kepala')}
                                placeholder="Contoh: Budi Santoso"
                                className="form-input"
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="tanggal_pendataan" className="mb-1 block text-sm font-bold">
                                Tanggal Pendataan <span className="text-danger">*</span>
                            </label>
                            <input
                                id="tanggal_pendataan"
                                name="tanggal_pendataan"
                                type="date"
                                value={tanggalPendataan}
                                onChange={(e) => setTanggalPendataan(e.target.value)}
                                className="form-input"
                                required
                            />
                        </div>

                        <div className="sm:col-span-3">
                            <label htmlFor="nama_posyandu" className="mb-1 block text-sm font-bold">
                                Nama Posyandu <span className="text-danger">*</span>
                            </label>
                            <span id="hint-posyandu" className="mb-1 block text-xs text-white-dark">
                                Ketik nama Posyandu (wajib diisi, tidak boleh dikosongkan)
                            </span>
                            <input
                                id="nama_posyandu"
                                name="nama_posyandu"
                                type="text"
                                maxLength={150}
                                enterKeyHint="next"
                                aria-invalid={statusFieldTidakValid('nama_posyandu', !namaPosyandu.trim()) ? 'true' : 'false'}
                                aria-describedby={
                                    statusFieldTidakValid('nama_posyandu', !namaPosyandu.trim())
                                        ? 'hint-posyandu posyandu-error'
                                        : 'hint-posyandu'
                                }
                                value={namaPosyandu}
                                onChange={(e) => setNamaPosyandu(e.target.value)}
                                onBlur={() => tandaiTersentuh('nama_posyandu')}
                                placeholder="Contoh: Posyandu Melati RW 03"
                                className={`form-input ${
                                    statusFieldTidakValid('nama_posyandu', !namaPosyandu.trim()) ? 'user-invalid-fallback' : ''
                                }`}
                                required
                            />
                            {statusFieldTidakValid('nama_posyandu', !namaPosyandu.trim()) && (
                                <p id="posyandu-error" className="mt-1 text-xs font-semibold text-danger">
                                    Nama Posyandu wajib diisi.
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Identitas Lengkap Kepala Keluarga */}
                    <div className="rounded-xl border border-white-light bg-[#f8fafc] p-4 dark:border-[#1b2e4b] dark:bg-[#121e32]">
                        <h3 className="mb-3 text-sm font-extrabold text-primary">Identitas Lengkap Kepala Keluarga</h3>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <div>
                                <label htmlFor="tanggal_lahir_kepala" className="mb-1 block text-sm font-bold">
                                    Tanggal Lahir
                                </label>
                                <input
                                    id="tanggal_lahir_kepala"
                                    name="tanggal_lahir_kepala"
                                    type="date"
                                    max={hariIniIso}
                                    aria-describedby="hint-tgl-lahir-kk"
                                    value={tglLahirKepala}
                                    onChange={(e) => handleUbahTglLahirKepala(e.target.value)}
                                    className="form-input"
                                />
                                <span id="hint-tgl-lahir-kk" className="mt-1 block text-xs text-white-dark">
                                    Jika diisi, umur terisi otomatis.
                                </span>
                            </div>

                            <div>
                                <label htmlFor="umur_kepala" className="mb-1 flex items-center justify-between text-sm font-bold">
                                    <span>
                                        Umur (Tahun) <span className="text-danger">*</span>
                                    </span>
                                    {tglLahirKepala && (
                                        <span className="badge bg-primary-light px-2 py-0.5 text-[10px] text-primary dark:bg-primary/20">
                                            Otomatis
                                        </span>
                                    )}
                                </label>
                                <input
                                    id="umur_kepala"
                                    name="umur_kepala"
                                    type="number"
                                    min={0}
                                    max={150}
                                    inputMode="numeric"
                                    readOnly={Boolean(tglLahirKepala)}
                                    aria-describedby="hint-umur-kk"
                                    value={umurKepala}
                                    onChange={(e) => setUmurKepala(e.target.value.replace(/\D/g, '').slice(0, 3))}
                                    placeholder="Contoh: 38"
                                    className={`form-input ${tglLahirKepala ? 'bg-gray-100 font-bold text-primary dark:bg-[#0e1726]' : ''}`}
                                    required
                                />
                                <span id="hint-umur-kk" className="mt-1 block text-xs text-white-dark">
                                    {tglLahirKepala
                                        ? 'Dihitung otomatis dari tanggal lahir.'
                                        : 'Isi manual bila tanggal lahir tidak diketahui.'}
                                </span>
                            </div>

                            <fieldset>
                                <legend className="mb-1 text-sm font-bold">
                                    Jenis Kelamin <span className="text-danger">*</span>
                                </legend>
                                <div className="grid grid-cols-2 gap-2">
                                    {(['L', 'P'] as const).map((jk) => (
                                        <label
                                            key={jk}
                                            className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border py-2.5 text-sm font-bold ${
                                                jenisKelaminKepala === jk
                                                    ? 'border-primary bg-primary-light/60 text-primary dark:bg-primary/20'
                                                    : 'border-white-light bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]'
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="jenis_kelamin_kepala"
                                                value={jk}
                                                checked={jenisKelaminKepala === jk}
                                                onChange={() => {
                                                    setJenisKelaminKepala(jk);
                                                    sinkronkanAnggotaKepala({ jenis_kelamin: jk });
                                                }}
                                                className="form-radio"
                                            />
                                            <span>{jk === 'L' ? 'Laki-laki' : 'Perempuan'}</span>
                                        </label>
                                    ))}
                                </div>
                            </fieldset>

                            <div>
                                <label htmlFor="agama_kepala" className="mb-1 block text-sm font-bold">
                                    Agama <span className="text-danger">*</span>
                                </label>
                                <select
                                    id="agama_kepala"
                                    name="agama_kepala"
                                    value={agamaKepala}
                                    onChange={(e) => {
                                        tandaiTersentuh('agama_kepala');
                                        setAgamaKepala(e.target.value);
                                        sinkronkanAnggotaKepala({ agama: e.target.value });
                                    }}
                                    onBlur={() => tandaiTersentuh('agama_kepala')}
                                    aria-invalid={statusFieldTidakValid('agama_kepala', !agamaKepala.trim()) ? 'true' : 'false'}
                                    aria-describedby={statusFieldTidakValid('agama_kepala', !agamaKepala.trim()) ? 'agama-kk-error' : undefined}
                                    className={`form-select ${statusFieldTidakValid('agama_kepala', !agamaKepala.trim()) ? 'user-invalid-fallback' : ''}`}
                                    required
                                >
                                    <option value="" disabled>
                                        -- Pilih Agama --
                                    </option>
                                    {OPSI_AGAMA.map((ag) => (
                                        <option key={ag} value={ag}>
                                            {ag}
                                        </option>
                                    ))}
                                </select>
                                {statusFieldTidakValid('agama_kepala', !agamaKepala.trim()) && (
                                    <p id="agama-kk-error" className="mt-1 text-xs font-semibold text-danger">
                                        Pilih agama Kepala Keluarga.
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="pendidikan_kepala" className="mb-1 block text-sm font-bold">
                                    Pendidikan Terakhir <span className="text-danger">*</span>
                                </label>
                                <select
                                    id="pendidikan_kepala"
                                    name="pendidikan_kepala"
                                    value={pendidikanKepala}
                                    onChange={(e) => {
                                        tandaiTersentuh('pendidikan_kepala');
                                        setPendidikanKepala(e.target.value);
                                        sinkronkanAnggotaKepala({ pendidikan_terakhir: e.target.value });
                                    }}
                                    onBlur={() => tandaiTersentuh('pendidikan_kepala')}
                                    aria-invalid={statusFieldTidakValid('pendidikan_kepala', !pendidikanKepala.trim()) ? 'true' : 'false'}
                                    aria-describedby={statusFieldTidakValid('pendidikan_kepala', !pendidikanKepala.trim()) ? 'pendidikan-kk-error' : undefined}
                                    className={`form-select ${statusFieldTidakValid('pendidikan_kepala', !pendidikanKepala.trim()) ? 'user-invalid-fallback' : ''}`}
                                    required
                                >
                                    <option value="" disabled>
                                        -- Pilih Pendidikan --
                                    </option>
                                    {OPSI_PENDIDIKAN.map((p) => (
                                        <option key={p.nilai} value={p.nilai}>
                                            {p.label}
                                        </option>
                                    ))}
                                </select>
                                {statusFieldTidakValid('pendidikan_kepala', !pendidikanKepala.trim()) && (
                                    <p id="pendidikan-kk-error" className="mt-1 text-xs font-semibold text-danger">
                                        Pilih pendidikan terakhir Kepala Keluarga.
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="pekerjaan_kepala" className="mb-1 block text-sm font-bold">
                                    Pekerjaan <span className="text-danger">*</span>
                                </label>
                                <input
                                    id="pekerjaan_kepala"
                                    name="pekerjaan_kepala"
                                    type="text"
                                    list="daftar-pekerjaan-kk"
                                    value={pekerjaanKepala}
                                    onChange={(e) => {
                                        tandaiTersentuh('pekerjaan_kepala');
                                        setPekerjaanKepala(e.target.value);
                                        sinkronkanAnggotaKepala({ pekerjaan: e.target.value });
                                    }}
                                    onBlur={() => tandaiTersentuh('pekerjaan_kepala')}
                                    aria-invalid={statusFieldTidakValid('pekerjaan_kepala', !pekerjaanKepala.trim()) ? 'true' : 'false'}
                                    placeholder="Pilih atau ketik pekerjaan"
                                    className="form-input"
                                    required
                                />
                                <datalist id="daftar-pekerjaan-kk">
                                    {OPSI_PEKERJAAN.map((pek) => (
                                        <option key={pek} value={pek} />
                                    ))}
                                </datalist>
                            </div>

                            <div>
                                <label htmlFor="no_hp_keluarga" className="mb-1 block text-sm font-bold">
                                    No. HP / WhatsApp Keluarga
                                </label>
                                <input
                                    id="no_hp_keluarga"
                                    name="no_hp_keluarga"
                                    type="tel"
                                    autoComplete="tel"
                                    enterKeyHint="next"
                                    value={noHpKeluarga}
                                    onChange={(e) => setNoHpKeluarga(e.target.value)}
                                    placeholder="0812xxxxxxxx"
                                    className="form-input"
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <label htmlFor="email_kepala" className="mb-1 block text-sm font-bold">
                                    Email (Opsional)
                                </label>
                                <input
                                    id="email_kepala"
                                    name="email_kepala"
                                    type="email"
                                    autoComplete="email"
                                    autoCapitalize="none"
                                    spellCheck={false}
                                    enterKeyHint="next"
                                    value={emailKepala}
                                    onChange={(e) => setEmailKepala(e.target.value)}
                                    placeholder="contoh: budi.santoso@email.com"
                                    className="form-input"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Alamat & Pemetaan Master Wilayah */}
                    <div className="space-y-4 rounded-xl border border-white-light bg-[#f8fafc] p-4 dark:border-[#1b2e4b] dark:bg-[#121e32]">
                        <div>
                            <h3 className="text-sm font-extrabold text-primary">Alamat &amp; Wilayah Indonesia Terpetakan</h3>
                            <p className="text-xs text-white-dark">
                                Ketik untuk mencari pada combo box <strong>Kabupaten/Kota</strong> → <strong>Kecamatan</strong> →{' '}
                                <strong>Desa/Kelurahan</strong>, lalu ketik manual nama <strong>Dusun/Lingkungan</strong>.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label htmlFor="kabupaten_kota" className="mb-1 block text-sm font-bold">
                                    Kabupaten / Kota <span className="text-danger">*</span>
                                </label>
                                <SearchableComboBox
                                    id="kabupaten_kota"
                                    name="kabupaten_kota"
                                    autoComplete="address-level2"
                                    value={kabupaten}
                                    onChange={(nilai, opsi) => {
                                        tandaiTersentuh('kabupaten');
                                        handleUbahKabupaten(nilai, opsi);
                                    }}
                                    onBlur={() => tandaiTersentuh('kabupaten')}
                                    options={opsiKabupaten}
                                    placeholder="Cari / pilih Kabupaten atau Kota se-Indonesia..."
                                    searchPlaceholder="Ketik nama kota/kabupaten atau provinsi..."
                                    invalid={statusFieldTidakValid('kabupaten', !kabupaten.trim())}
                                    errorId="kabupaten-error"
                                    required
                                />
                                {statusFieldTidakValid('kabupaten', !kabupaten.trim()) && (
                                    <p id="kabupaten-error" className="mt-1 text-xs font-semibold text-danger">
                                        Pilih Kabupaten / Kota terlebih dahulu.
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="kecamatan" className="mb-1 block text-sm font-bold">
                                    Kecamatan <span className="text-danger">*</span>
                                </label>
                                <SearchableComboBox
                                    id="kecamatan"
                                    name="kecamatan"
                                    autoComplete="address-level3"
                                    disabled={!kabupaten.trim()}
                                    loading={memuatKecamatan}
                                    value={kecamatan}
                                    onChange={(nilai, opsi) => {
                                        tandaiTersentuh('kecamatan');
                                        handleUbahKecamatan(nilai, opsi);
                                    }}
                                    onBlur={() => tandaiTersentuh('kecamatan')}
                                    options={opsiKecamatan}
                                    placeholder={kabupaten.trim() ? 'Cari / pilih Kecamatan...' : 'Pilih Kabupaten/Kota dahulu'}
                                    searchPlaceholder="Ketik nama kecamatan..."
                                    invalid={
                                        (Boolean(kabupaten.trim()) || cobaTahap1) &&
                                        statusFieldTidakValid('kecamatan', !kecamatan.trim())
                                    }
                                    errorId="kecamatan-error"
                                    required
                                />
                                {(Boolean(kabupaten.trim()) || cobaTahap1) && statusFieldTidakValid('kecamatan', !kecamatan.trim()) && (
                                    <p id="kecamatan-error" className="mt-1 text-xs font-semibold text-danger">
                                        Pilih Kecamatan terlebih dahulu.
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="desa_kelurahan" className="mb-1 block text-sm font-bold">
                                    Desa / Kelurahan <span className="text-danger">*</span>
                                </label>
                                <SearchableComboBox
                                    id="desa_kelurahan"
                                    name="desa_kelurahan"
                                    autoComplete="address-level4"
                                    disabled={!kecamatan.trim()}
                                    loading={memuatDesa}
                                    value={desa}
                                    onChange={(nilai) => {
                                        tandaiTersentuh('desa');
                                        handleUbahDesa(nilai);
                                    }}
                                    onBlur={() => tandaiTersentuh('desa')}
                                    options={opsiDesa}
                                    placeholder={kecamatan.trim() ? 'Cari / pilih Desa / Kelurahan...' : 'Pilih Kecamatan dahulu'}
                                    searchPlaceholder="Ketik nama desa atau kelurahan..."
                                    invalid={
                                        (Boolean(kecamatan.trim()) || cobaTahap1) &&
                                        statusFieldTidakValid('desa', !desa.trim())
                                    }
                                    errorId="desa-error"
                                    required
                                />
                                {(Boolean(kecamatan.trim()) || cobaTahap1) && statusFieldTidakValid('desa', !desa.trim()) && (
                                    <p id="desa-error" className="mt-1 text-xs font-semibold text-danger">
                                        Pilih Desa / Kelurahan terlebih dahulu.
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="dusun_lingkungan" className="mb-1 block text-sm font-bold">
                                    Dusun / Lingkungan / Blok <span className="text-danger">*</span>
                                </label>
                                <input
                                    id="dusun_lingkungan"
                                    name="dusun_lingkungan"
                                    type="text"
                                    maxLength={100}
                                    enterKeyHint="next"
                                    value={dusun}
                                    onChange={(e) => {
                                        tandaiTersentuh('dusun');
                                        setDusun(e.target.value);
                                    }}
                                    onBlur={() => tandaiTersentuh('dusun')}
                                    aria-invalid={statusFieldTidakValid('dusun', !dusun.trim()) ? 'true' : 'false'}
                                    aria-describedby={statusFieldTidakValid('dusun', !dusun.trim()) ? 'dusun-error' : undefined}
                                    placeholder="Ketik nama dusun / lingkungan / blok..."
                                    className={`form-input ${statusFieldTidakValid('dusun', !dusun.trim()) ? 'user-invalid-fallback' : ''}`}
                                    required
                                />
                                {statusFieldTidakValid('dusun', !dusun.trim()) && (
                                    <p id="dusun-error" className="mt-1 text-xs font-semibold text-danger">
                                        Isi Dusun / Lingkungan terlebih dahulu.
                                    </p>
                                )}
                            </div>
                        </div>

                        {(kabupaten || kecamatan || desa || dusun) && (
                            <p role="status" className="rounded-lg bg-primary-light/50 px-3 py-2 text-xs font-semibold text-primary dark:bg-primary/15">
                                Wilayah terpilih:{' '}
                                {[kabupaten, kecamatan ? `Kec. ${kecamatan}` : '', desa ? `Desa/Kel. ${desa}` : '', dusun]
                                    .filter(Boolean)
                                    .join(' › ')}
                            </p>
                        )}

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                            <div className="sm:col-span-2">
                                <label htmlFor="alamat_lengkap" className="mb-1 block text-sm font-bold">
                                    Alamat Lengkap (Jalan / Gang / No. Rumah) <span className="text-danger">*</span>
                                </label>
                                <textarea
                                    id="alamat_lengkap"
                                    name="alamat_lengkap"
                                    rows={2}
                                    autoComplete="street-address"
                                    value={alamatLengkap}
                                    onChange={(e) => setAlamatLengkap(e.target.value)}
                                    placeholder="Contoh: Jl. Melati No. 14, Kp. Tengah"
                                    className="form-textarea"
                                    required
                                />
                            </div>

                            <div>
                                <label htmlFor="rt" className="mb-1 block text-sm font-bold">
                                    RT <span className="text-danger">*</span>
                                </label>
                                <input
                                    id="rt"
                                    name="rt"
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={5}
                                    value={rt}
                                    onChange={(e) => setRt(e.target.value)}
                                    placeholder="001"
                                    className="form-input"
                                    required
                                />
                            </div>

                            <div>
                                <label htmlFor="rw" className="mb-1 block text-sm font-bold">
                                    RW <span className="text-danger">*</span>
                                </label>
                                <input
                                    id="rw"
                                    name="rw"
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={5}
                                    value={rw}
                                    onChange={(e) => setRw(e.target.value)}
                                    placeholder="003"
                                    className="form-input"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-white-light bg-[#f8fafc] p-4 dark:border-[#1b2e4b] dark:bg-[#121e32]">
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <fieldset>
                                <legend className="mb-2 text-sm font-bold">Kepemilikan Jaminan Kesehatan (JKN / BPJS)</legend>
                                <div className="space-y-2">
                                    {(['semua_terdaftar', 'sebagian_terdaftar', 'belum_terdaftar'] as const).map((opsi) => (
                                        <label
                                            key={opsi}
                                            className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2.5 text-sm font-semibold ${
                                                kepemilikanJkn === opsi
                                                    ? 'border-primary bg-primary-light/60 dark:bg-primary/15'
                                                    : 'border-white-light bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]'
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="kepemilikan_jkn"
                                                value={opsi}
                                                checked={kepemilikanJkn === opsi}
                                                onChange={() => handleUbahKepemilikanJkn(opsi)}
                                                className="form-radio"
                                            />
                                            <span>{LABEL_JKN[opsi]}</span>
                                        </label>
                                    ))}
                                </div>
                            </fieldset>

                            {kepemilikanJkn !== 'belum_terdaftar' && (
                                <div className="flex flex-col justify-center rounded-xl border border-primary/25 bg-white p-4 dark:border-primary/30 dark:bg-[#0e1726]">
                                    <label htmlFor="nomor_bpjs_kepala" className="mb-1 block text-sm font-bold">
                                        Nomor Kartu BPJS / KIS Kepala Keluarga
                                    </label>
                                    <span id="hint-bpjs-kk" className="mb-2 block text-xs text-white-dark">
                                        Isi nomor kartu BPJS / KIS (umumnya 13 digit angka).
                                    </span>
                                    <input
                                        id="nomor_bpjs_kepala"
                                        name="nomor_bpjs_kepala"
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={25}
                                        autoCapitalize="none"
                                        spellCheck={false}
                                        aria-describedby="hint-bpjs-kk"
                                        value={nomorBpjsKepala}
                                        onChange={(e) => {
                                            const val = e.target.value.replace(/\D/g, '').slice(0, 25);
                                            setNomorBpjsKepala(val);
                                            sinkronkanAnggotaKepala({
                                                kepemilikan_bpjs: val !== '' || kepemilikanJkn === 'semua_terdaftar',
                                                nomor_bpjs: val,
                                            });
                                        }}
                                        placeholder="Contoh: 0001122334455"
                                        className="form-input font-mono"
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {/* TAHAP 2: ANGGOTA KELUARGA */}
                <section hidden={tahap !== 2} className="panel space-y-5 p-4 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 ref={tahap === 2 ? stepHeadingRef : undefined} tabIndex={-1} className="text-lg font-extrabold text-black dark:text-white">
                                2. Data Anggota Keluarga ({anggota.length} Orang)
                            </h2>
                            <p className="text-sm text-white-dark">Catat seluruh anggota keluarga sesuai Bagian I. Data Keluarga.</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setAnggota((prev) => [...prev, buatAnggotaKosong('anak')])}
                            className="btn btn-primary min-h-[44px]"
                        >
                            + Tambah Anggota
                        </button>
                    </div>

                    <div className="space-y-4">
                        {anggota.map((item, idx) => {
                            const usiaLengkap = hitungUsiaLengkap(item.tanggal_lahir);
                            return (
                                <div key={idx} className="rounded-xl border border-white-light bg-[#f8fafc] p-4 dark:border-[#1b2e4b] dark:bg-[#121e32]">
                                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white-light pb-2.5 dark:border-[#1b2e4b]">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="badge bg-primary text-white">Anggota #{idx + 1}</span>
                                            {usiaLengkap && (
                                                <span className="text-xs font-bold text-primary">({usiaLengkap.teks})</span>
                                            )}
                                        </div>
                                        {anggota.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => setAnggota((prev) => prev.filter((_, i) => i !== idx))}
                                                className="btn btn-sm btn-outline-danger min-h-[38px]"
                                            >
                                                Hapus Anggota
                                            </button>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                                        <div>
                                            <label htmlFor={`anggota-nama-${idx}`} className="mb-1 block text-sm font-bold">
                                                Nama Lengkap <span className="text-danger">*</span>
                                            </label>
                                            <input
                                                id={`anggota-nama-${idx}`}
                                                type="text"
                                                value={item.nama_lengkap}
                                                onChange={(e) => ubahAnggota(idx, { nama_lengkap: e.target.value })}
                                                placeholder="Nama sesuai KTP / KIA"
                                                className="form-input"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label htmlFor={`anggota-nik-${idx}`} className="mb-1 block text-sm font-bold">
                                                NIK (16 Digit — Opsional untuk Bayi Baru)
                                            </label>
                                            <input
                                                id={`anggota-nik-${idx}`}
                                                type="text"
                                                inputMode="numeric"
                                                maxLength={16}
                                                value={item.nik}
                                                onChange={(e) => ubahAnggota(idx, { nik: e.target.value.replace(/\D/g, '').slice(0, 16) })}
                                                placeholder="3201xxxxxxxxxxxx"
                                                className="form-input font-mono"
                                            />
                                        </div>

                                        <div>
                                            <label htmlFor={`anggota-hubungan-${idx}`} className="mb-1 block text-sm font-bold">
                                                Status dalam Keluarga <span className="text-danger">*</span>
                                            </label>
                                            <select
                                                id={`anggota-hubungan-${idx}`}
                                                value={item.hubungan_keluarga}
                                                onChange={(e) =>
                                                    ubahAnggota(idx, {
                                                        hubungan_keluarga: e.target.value as AnggotaKeluargaInput['hubungan_keluarga'],
                                                    })
                                                }
                                                className="form-select"
                                            >
                                                {Object.entries(LABEL_HUBUNGAN).map(([kode, label]) => (
                                                    <option key={kode} value={kode}>
                                                        {label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <fieldset>
                                            <legend className="mb-1 text-sm font-bold">
                                                Jenis Kelamin <span className="text-danger">*</span>
                                            </legend>
                                            <div className="grid grid-cols-2 gap-2">
                                                {(['L', 'P'] as const).map((jk) => (
                                                    <label
                                                        key={jk}
                                                        className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border py-2.5 text-sm font-bold ${
                                                            item.jenis_kelamin === jk
                                                                ? 'border-primary bg-primary-light/60 text-primary dark:bg-primary/20'
                                                                : 'border-white-light bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]'
                                                        }`}
                                                    >
                                                        <input
                                                            type="radio"
                                                            name={`jk-${idx}`}
                                                            value={jk}
                                                            checked={item.jenis_kelamin === jk}
                                                            onChange={() => ubahAnggota(idx, { jenis_kelamin: jk })}
                                                            className="form-radio"
                                                        />
                                                        <span>{jk === 'L' ? 'Laki-laki' : 'Perempuan'}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        </fieldset>

                                        <div>
                                            <label htmlFor={`anggota-tgl-${idx}`} className="mb-1 block text-sm font-bold">
                                                Tanggal Lahir <span className="text-danger">*</span>
                                            </label>
                                            <input
                                                id={`anggota-tgl-${idx}`}
                                                type="date"
                                                max={new Date().toISOString().slice(0, 10)}
                                                value={item.tanggal_lahir}
                                                onChange={(e) => ubahAnggota(idx, { tanggal_lahir: e.target.value })}
                                                className="form-input"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label htmlFor={`anggota-umur-${idx}`} className="mb-1 flex items-center justify-between text-sm font-bold">
                                                <span>Umur (Tahun Bulan Hari)</span>
                                                {usiaLengkap && (
                                                    <span className="badge bg-primary-light px-2 py-0.5 text-[10px] text-primary dark:bg-primary/20">
                                                        Otomatis
                                                    </span>
                                                )}
                                            </label>
                                            <input
                                                id={`anggota-umur-${idx}`}
                                                type="text"
                                                readOnly
                                                aria-describedby={`hint-umur-anggota-${idx}`}
                                                value={usiaLengkap ? usiaLengkap.teks : ''}
                                                placeholder="Otomatis terisi saat tanggal lahir diinput"
                                                className="form-input bg-gray-100 font-semibold text-primary dark:bg-[#0e1726]"
                                            />
                                            <span id={`hint-umur-anggota-${idx}`} className="mt-1 block text-xs text-white-dark">
                                                Dihitung otomatis dalam format tahun, bulan, dan hari.
                                            </span>
                                        </div>

                                        <div>
                                            <label htmlFor={`anggota-agama-${idx}`} className="mb-1 block text-sm font-bold">
                                                Agama
                                            </label>
                                            <select
                                                id={`anggota-agama-${idx}`}
                                                value={item.agama}
                                                onChange={(e) => ubahAnggota(idx, { agama: e.target.value })}
                                                className="form-select"
                                            >
                                                {OPSI_AGAMA.map((ag) => (
                                                    <option key={ag} value={ag}>
                                                        {ag}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label htmlFor={`anggota-tempat-${idx}`} className="mb-1 block text-sm font-bold">
                                                Tempat Lahir
                                            </label>
                                            <input
                                                id={`anggota-tempat-${idx}`}
                                                type="text"
                                                value={item.tempat_lahir}
                                                onChange={(e) => ubahAnggota(idx, { tempat_lahir: e.target.value })}
                                                placeholder="Contoh: Majalengka"
                                                className="form-input"
                                            />
                                        </div>

                                        <div>
                                            <label htmlFor={`anggota-pekerjaan-${idx}`} className="mb-1 block text-sm font-bold">
                                                Pekerjaan / Aktivitas
                                            </label>
                                            <input
                                                id={`anggota-pekerjaan-${idx}`}
                                                type="text"
                                                list="daftar-pekerjaan-kk"
                                                value={item.pekerjaan}
                                                onChange={(e) => ubahAnggota(idx, { pekerjaan: e.target.value })}
                                                placeholder="Contoh: Ibu Rumah Tangga / Pelajar"
                                                className="form-input"
                                            />
                                        </div>

                                        <div>
                                            <label htmlFor={`anggota-pendidikan-${idx}`} className="mb-1 block text-sm font-bold">
                                                Pendidikan Terakhir
                                            </label>
                                            <select
                                                id={`anggota-pendidikan-${idx}`}
                                                value={item.pendidikan_terakhir}
                                                onChange={(e) => ubahAnggota(idx, { pendidikan_terakhir: e.target.value })}
                                                className="form-select"
                                            >
                                                <option value="">-- Pilih --</option>
                                                {OPSI_PENDIDIKAN.map((p) => (
                                                    <option key={p.nilai} value={p.nilai}>
                                                        {p.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label htmlFor={`anggota-goldar-${idx}`} className="mb-1 block text-sm font-bold">
                                                Golongan Darah
                                            </label>
                                            <select
                                                id={`anggota-goldar-${idx}`}
                                                value={item.golongan_darah}
                                                onChange={(e) =>
                                                    ubahAnggota(idx, {
                                                        golongan_darah: e.target.value as AnggotaKeluargaInput['golongan_darah'],
                                                    })
                                                }
                                                className="form-select"
                                            >
                                                <option value="tidak_tahu">Tidak Tahu</option>
                                                <option value="A">A</option>
                                                <option value="B">B</option>
                                                <option value="AB">AB</option>
                                                <option value="O">O</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="mt-4 grid grid-cols-1 gap-3 border-t border-white-light pt-3 dark:border-[#1b2e4b] sm:grid-cols-2">
                                        <div className="flex flex-wrap gap-4">
                                            <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
                                                <input
                                                    type="checkbox"
                                                    checked={item.kepemilikan_bpjs}
                                                    onChange={(e) =>
                                                        ubahAnggota(idx, {
                                                            kepemilikan_bpjs: e.target.checked,
                                                            nomor_bpjs: e.target.checked ? item.nomor_bpjs : '',
                                                        })
                                                    }
                                                    className="form-checkbox"
                                                />
                                                <span>Punya BPJS</span>
                                            </label>
                                            {item.jenis_kelamin === 'P' && (
                                                <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-secondary">
                                                    <input
                                                        type="checkbox"
                                                        checked={item.status_hamil}
                                                        onChange={(e) => ubahAnggota(idx, { status_hamil: e.target.checked })}
                                                        className="form-checkbox"
                                                    />
                                                    <span>Sedang Hamil</span>
                                                </label>
                                            )}
                                        </div>

                                        {item.kepemilikan_bpjs && (
                                            <div>
                                                <label htmlFor={`anggota-bpjs-${idx}`} className="mb-1 block text-xs font-bold">
                                                    Nomor Kartu BPJS / KIS
                                                </label>
                                                <input
                                                    id={`anggota-bpjs-${idx}`}
                                                    type="text"
                                                    inputMode="numeric"
                                                    value={item.nomor_bpjs}
                                                    onChange={(e) => ubahAnggota(idx, { nomor_bpjs: e.target.value })}
                                                    placeholder="000xxxxxxxxxx"
                                                    className="form-input"
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <button
                        type="button"
                        onClick={() => setAnggota((prev) => [...prev, buatAnggotaKosong('anak')])}
                        className="btn btn-outline-primary min-h-[46px] w-full border-dashed font-bold"
                    >
                        + Tambah Anggota Keluarga Lainnya
                    </button>
                </section>

                {/* TAHAP 3: KUESIONER SMD (POIN A SAMPAI G) */}
                <section hidden={tahap !== 3} className="panel space-y-5 p-4 sm:p-6">
                    <div>
                        <h2 ref={tahap === 3 ? stepHeadingRef : undefined} tabIndex={-1} className="text-lg font-extrabold text-black dark:text-white">
                            3. Kuesioner Survey Mawas Diri (Poin A–G)
                        </h2>
                        <p className="text-sm text-white-dark">
                            Lengkapi jawaban kuesioner mulai dari poin A (Akses Pelayanan) hingga poin G (Kesehatan Lansia).
                        </p>
                    </div>

                    <KuesionerSmdForm
                        nilai={kuesionerSmd}
                        onChange={(perubahan) => setKuesionerSmd((prev) => ({ ...prev, ...perubahan }))}
                        catatanKader={catatanKader}
                        onCatatanKaderChange={setCatatanKader}
                    />
                </section>

                {/* TAHAP 4: RINGKASAN & KIRIM */}
                <section hidden={tahap !== 4} className="panel space-y-5 p-4 sm:p-6">
                    <div>
                        <h2 ref={tahap === 4 ? stepHeadingRef : undefined} tabIndex={-1} className="text-lg font-extrabold text-black dark:text-white">
                            4. Ringkasan Sebelum Disimpan
                        </h2>
                        <p className="text-sm text-white-dark">Periksa kembali data keluarga, anggota, serta jawaban kuesioner poin A–G sebelum disimpan.</p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="rounded-xl border border-white-light p-4 dark:border-[#1b2e4b]">
                            <h3 className="mb-2 text-sm font-extrabold uppercase tracking-wide text-primary">Identitas Kepala Keluarga &amp; Alamat</h3>
                            <dl className="space-y-1.5 text-sm">
                                <div className="flex justify-between gap-2">
                                    <dt className="text-white-dark">No. KK / No. Urut:</dt>
                                    <dd className="font-mono font-bold">
                                        {nomorKk || '-'} {noUrut ? `(Urut: ${noUrut})` : ''}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <dt className="text-white-dark">Posyandu:</dt>
                                    <dd className="text-right font-semibold">{namaPosyandu || '-'}</dd>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <dt className="text-white-dark">Kepala Keluarga:</dt>
                                    <dd className="text-right font-bold">{namaKepala || '-'}</dd>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <dt className="text-white-dark">Tgl Lahir / Umur:</dt>
                                    <dd className="text-right">
                                        {tglLahirKepala ? formatTanggalIndonesia(tglLahirKepala) : '-'} ({umurKepala || '-'} tahun)
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <dt className="text-white-dark">JK / Agama:</dt>
                                    <dd className="text-right">
                                        {jenisKelaminKepala === 'L' ? 'Laki-laki' : 'Perempuan'} • {agamaKepala || '-'}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <dt className="text-white-dark">Pendidikan / Pekerjaan:</dt>
                                    <dd className="text-right">
                                        {pendidikanKepala || '-'} • {pekerjaanKepala || '-'}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <dt className="text-white-dark">No. HP / Email:</dt>
                                    <dd className="text-right">
                                        {noHpKeluarga || '-'} • {emailKepala || '-'}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <dt className="text-white-dark">Alamat:</dt>
                                    <dd className="text-right">
                                        {alamatLengkap}, RT {rt}/RW {rw}
                                        {dusun ? `, ${dusun}` : ''}, {desa}, Kec. {kecamatan}
                                        {kabupaten ? `, ${kabupaten}` : ''}
                                    </dd>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <dt className="text-white-dark">JKN / BPJS:</dt>
                                    <dd className="text-right font-semibold">
                                        {LABEL_JKN[kepemilikanJkn]}
                                        {kepemilikanJkn !== 'belum_terdaftar' && nomorBpjsKepala
                                            ? ` • No. BPJS KK: ${nomorBpjsKepala}`
                                            : ''}
                                    </dd>
                                </div>
                            </dl>
                        </div>

                        <div className="rounded-xl border border-white-light p-4 dark:border-[#1b2e4b]">
                            <h3 className="mb-2 text-sm font-extrabold uppercase tracking-wide text-success">
                                Anggota Keluarga ({anggota.length})
                            </h3>
                            <ul className="divide-y divide-white-light text-sm dark:divide-[#1b2e4b]">
                                {anggota.map((a, i) => {
                                    const usia = hitungUsiaLengkap(a.tanggal_lahir);
                                    return (
                                        <li key={i} className="flex flex-wrap items-center justify-between gap-2 py-1.5">
                                            <div>
                                                <span className="font-bold">{a.nama_lengkap}</span>{' '}
                                                <span className="text-xs text-white-dark">({LABEL_HUBUNGAN[a.hubungan_keluarga]})</span>
                                                {usia && <span className="block text-xs text-primary">{usia.teks}</span>}
                                            </div>
                                            <div className="flex flex-wrap gap-1 text-xs">
                                                {a.status_balita && <span className="badge bg-info-light text-info">Balita</span>}
                                                {a.status_hamil && <span className="badge bg-secondary-light text-secondary">Bumil</span>}
                                                {a.status_lansia && <span className="badge bg-warning-light text-[#8a5300]">Lansia</span>}
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    </div>

                    <div>
                        <h3 className="mb-2 text-sm font-extrabold uppercase tracking-wide text-primary">
                            Ringkasan Kuesioner SMD (Poin A–G)
                        </h3>
                        <RingkasanKuesionerSmd smd={kuesionerSmd} />
                    </div>
                </section>

                {/* Bar Navigasi Bawah Form */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white-light bg-white p-4 shadow-sm dark:border-[#1b2e4b] dark:bg-black">
                    {tahap === 1 ? (
                        <button type="button" onClick={onBatal} className="btn btn-outline-dark min-h-[46px]">
                            Batal
                        </button>
                    ) : (
                        <button type="button" onClick={kembaliTahap} className="btn btn-outline-dark min-h-[46px]">
                            ← Kembali
                        </button>
                    )}

                    {tahap < 4 ? (
                        <button type="button" onClick={lanjutTahap} className="btn btn-primary min-h-[46px] px-6 font-bold">
                            Lanjut Tahap {tahap + 1} →
                        </button>
                    ) : (
                        <button type="submit" disabled={sedangMenyimpan} className="btn btn-success min-h-[48px] px-6 font-extrabold">
                            {sedangMenyimpan
                                ? 'Menyimpan Data...'
                                : mode === 'tambah'
                                ? 'Simpan Data Keluarga'
                                : 'Simpan Perubahan Data'}
                        </button>
                    )}
                </div>
            </form>
        </div>
    );
};

export default FormPendataanKeluarga;
