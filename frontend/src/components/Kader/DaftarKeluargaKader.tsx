import React, { useState } from 'react';
import Link from 'next/link';
import { DataKeluarga } from '@/src/types/pendataan';
import { formatTanggalIndonesia } from '@/src/utils/labelPendataan';
import ConfirmDialog from '@/src/components/Common/ConfirmDialog';

interface DaftarKeluargaKaderProps {
    daftar: DataKeluarga[];
    sedangMemuat: boolean;
    onHapus: (id: number) => Promise<void>;
}

const DaftarKeluargaKader: React.FC<DaftarKeluargaKaderProps> = ({ daftar, sedangMemuat, onHapus }) => {
    const [targetHapus, setTargetHapus] = useState<DataKeluarga | null>(null);
    const [sedangMenghapus, setSedangMenghapus] = useState(false);

    const konfirmasiHapus = async () => {
        if (!targetHapus) return;
        setSedangMenghapus(true);
        try {
            await onHapus(targetHapus.id);
            setTargetHapus(null);
        } finally {
            setSedangMenghapus(false);
        }
    };

    if (sedangMemuat) {
        return (
            <div className="panel space-y-3 p-6">
                <div className="h-5 w-1/3 animate-pulse rounded bg-white-light dark:bg-[#1b2e4b]" />
                <div className="h-20 animate-pulse rounded-xl bg-white-light/60 dark:bg-[#1b2e4b]/60" />
                <div className="h-20 animate-pulse rounded-xl bg-white-light/60 dark:bg-[#1b2e4b]/60" />
            </div>
        );
    }

    if (daftar.length === 0) {
        return (
            <div className="panel py-12 text-center">
                <h2 className="text-lg font-extrabold text-black dark:text-white">Belum Ada Data Keluarga</h2>
                <p className="mx-auto mt-1 max-w-md text-sm text-white-dark">
                    Mulai kumpulkan data keluarga di wilayah tugas Anda dengan menekan tombol Input Data Keluarga Baru.
                </p>
                <Link href="/kader/tambah" className="btn btn-primary mt-5 inline-flex min-h-[46px] items-center font-bold">
                    + Input Data Keluarga Baru
                </Link>
            </div>
        );
    }

    return (
        <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {daftar.map((item) => {
                    return (
                        <article
                            key={item.id}
                            className="panel flex flex-col justify-between gap-4 border border-white-light transition hover:border-primary/40 dark:border-[#1b2e4b]"
                        >
                            <div>
                                <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                                    <div>
                                        <span className="block font-mono text-xs font-bold text-primary">KK: {item.nomor_kk}</span>
                                        <h3 className="text-base font-extrabold text-black dark:text-white">{item.nama_kepala_keluarga}</h3>
                                    </div>
                                </div>

                                <p className="text-sm text-[#506690] dark:text-white-dark">
                                    {item.alamat_lengkap}, RT {item.rt}/RW {item.rw}, {item.desa_kelurahan}
                                </p>

                                <div className="mt-3 flex flex-wrap gap-2 text-xs text-white-dark">
                                    {item.nama_posyandu && (
                                        <span className="rounded bg-primary-light px-2 py-1 font-semibold text-primary dark:bg-primary/20">
                                            {item.nama_posyandu}
                                        </span>
                                    )}
                                    <span className="rounded bg-white-light/70 px-2 py-1 font-semibold dark:bg-[#121e32]">
                                        {item.jumlah_anggota ?? item.anggota?.length ?? 0} Anggota
                                    </span>
                                    <span className="rounded bg-white-light/70 px-2 py-1 font-semibold dark:bg-[#121e32]">
                                        Didata: {formatTanggalIndonesia(item.tanggal_pendataan)}
                                    </span>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 border-t border-white-light pt-3 dark:border-[#1b2e4b]">
                                <Link href={`/kader/${item.id}`} className="btn btn-sm btn-outline-primary min-h-[40px] flex-1 font-bold">
                                    Lihat / Ubah Data
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => setTargetHapus(item)}
                                    className="btn btn-sm btn-outline-danger min-h-[40px]"
                                >
                                    Hapus
                                </button>
                            </div>
                        </article>
                    );
                })}
            </div>

            <ConfirmDialog
                open={Boolean(targetHapus)}
                judul="Hapus Data Keluarga?"
                pesan={`Apakah Anda yakin ingin menghapus data keluarga "${targetHapus?.nama_kepala_keluarga}" (KK ${targetHapus?.nomor_kk})?`}
                sedangMemproses={sedangMenghapus}
                onConfirm={konfirmasiHapus}
                onCancel={() => setTargetHapus(null)}
            />
        </>
    );
};

export default DaftarKeluargaKader;
