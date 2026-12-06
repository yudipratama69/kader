import React from 'react';
import { DataKeluarga } from '@/src/types/pendataan';
import { formatTanggalIndonesia } from '@/src/utils/labelPendataan';

interface DaftarKeluargaPuskesmasProps {
    daftar: DataKeluarga[];
    sedangMemuat: boolean;
    onPilihDetail: (keluarga: DataKeluarga) => void;
}

const DaftarKeluargaPuskesmas: React.FC<DaftarKeluargaPuskesmasProps> = ({
    daftar,
    sedangMemuat,
    onPilihDetail,
}) => {
    if (sedangMemuat) {
        return (
            <div className="panel space-y-3 p-6">
                <div className="h-5 w-1/3 animate-pulse rounded bg-white-light dark:bg-[#1b2e4b]" />
                <div className="h-14 animate-pulse rounded bg-white-light/60 dark:bg-[#1b2e4b]/60" />
                <div className="h-14 animate-pulse rounded bg-white-light/60 dark:bg-[#1b2e4b]/60" />
                <div className="h-14 animate-pulse rounded bg-white-light/60 dark:bg-[#1b2e4b]/60" />
            </div>
        );
    }

    if (daftar.length === 0) {
        return (
            <div className="panel py-12 text-center">
                <h2 className="text-lg font-extrabold text-black dark:text-white">Tidak Ada Data Keluarga Sesuai Filter</h2>
                <p className="mt-1 text-sm text-white-dark">Coba ubah kata kunci pencarian atau filter desa/kader.</p>
            </div>
        );
    }

    return (
        <div className="panel p-4 sm:p-5">
            <div tabIndex={0} role="region" aria-labelledby="puskesmas-table-caption" className="table-wrapper">
                <table className="responsive-keluarga-table">
                    <caption id="puskesmas-table-caption" className="mb-3 text-left text-base font-extrabold text-black dark:text-white">
                        Daftar Data Pengumpulan Keluarga oleh Kader ({daftar.length} Data)
                    </caption>
                    <thead>
                        <tr className="bg-white-light/50 text-left text-xs font-extrabold uppercase text-[#506690] dark:bg-[#121e32] dark:text-white-dark">
                            <th scope="col" className="px-3 py-3">Kepala Keluarga / No. KK</th>
                            <th scope="col" className="px-3 py-3">Alamat &amp; Wilayah</th>
                            <th scope="col" className="px-3 py-3">Anggota</th>
                            <th scope="col" className="px-3 py-3">Kader Penginput</th>
                            <th scope="col" className="px-3 py-3">Tanggal</th>
                            <th scope="col" className="px-3 py-3 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white-light text-sm dark:divide-[#1b2e4b]">
                        {daftar.map((item) => {
                            const jmlAnggota = item.jumlah_anggota ?? item.anggota?.length ?? 0;

                            return (
                                <tr key={item.id} className="hover:bg-primary/[0.03]">
                                    <th scope="row" className="px-3 py-3 text-left font-bold text-black dark:text-white">
                                        <div>{item.nama_kepala_keluarga}</div>
                                        <div className="font-mono text-xs font-normal text-primary">{item.nomor_kk}</div>
                                    </th>
                                    <td data-label="Wilayah" className="px-3 py-3 text-xs sm:text-sm">
                                        <div className="font-semibold">
                                            RT {item.rt}/RW {item.rw}, {item.desa_kelurahan}
                                        </div>
                                        {item.nama_posyandu && (
                                            <div className="text-xs font-semibold text-primary">{item.nama_posyandu}</div>
                                        )}
                                        <div className="text-xs text-white-dark">{item.alamat_lengkap}</div>
                                    </td>
                                    <td data-label="Anggota" className="px-3 py-3 font-semibold">
                                        {jmlAnggota} Jiwa
                                    </td>
                                    <td data-label="Kader" className="px-3 py-3 text-xs sm:text-sm">
                                        <div className="font-semibold">{item.kader?.nama_lengkap || '-'}</div>
                                        <div className="text-xs text-white-dark">{item.kader?.wilayah_tugas || '-'}</div>
                                    </td>
                                    <td data-label="Tgl Pendataan" className="px-3 py-3 whitespace-nowrap text-xs">
                                        {formatTanggalIndonesia(item.tanggal_pendataan)}
                                    </td>
                                    <td data-label="Aksi" className="px-3 py-3 text-right">
                                        <div className="flex justify-end">
                                            <button
                                                type="button"
                                                onClick={() => onPilihDetail(item)}
                                                className="btn btn-sm btn-primary min-h-[38px] text-xs font-bold"
                                            >
                                                Lihat Detail
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default DaftarKeluargaPuskesmas;
