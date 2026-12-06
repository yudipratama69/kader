import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useDispatch } from 'react-redux';
import { setPageTitle } from '@/store/themeConfigSlice';
import { useAuth } from '@/src/context/AuthContext';
import { keluargaService } from '@/src/services/keluargaService';
import { DataKeluarga, RingkasanDasborResponse } from '@/src/types/pendataan';
import DaftarKeluargaPuskesmas from '@/src/components/Puskesmas/DaftarKeluargaPuskesmas';
import DetailVerifikasiModal from '@/src/components/Puskesmas/DetailVerifikasiModal';

const PuskesmasDashboardPage = () => {
    const dispatch = useDispatch();
    const router = useRouter();
    const { pengguna, memuatAuth } = useAuth();

    const [ringkasan, setRingkasan] = useState<RingkasanDasborResponse | null>(null);
    const [daftar, setDaftar] = useState<DataKeluarga[]>([]);
    const [opsiDesa, setOpsiDesa] = useState<string[]>([]);
    const [opsiKader, setOpsiKader] = useState<Array<{ id: number; nama_lengkap: string; wilayah_tugas: string | null }>>([]);
    const [halaman, setHalaman] = useState(1);
    const [totalHalaman, setTotalHalaman] = useState(1);
    const [totalData, setTotalData] = useState(0);

    const [cari, setCari] = useState('');
    const [filterDesa, setFilterDesa] = useState('');
    const [filterKader, setFilterKader] = useState('');

    const [sedangMemuat, setSedangMemuat] = useState(true);
    const [sedangEkspor, setSedangEkspor] = useState(false);
    const [keluargaTerpilih, setKeluargaTerpilih] = useState<DataKeluarga | null>(null);

    useEffect(() => {
        dispatch(setPageTitle('Daftar Data Keluarga (Petugas Puskesmas)'));
    }, [dispatch]);

    useEffect(() => {
        if (memuatAuth) return;
        if (!pengguna) {
            router.replace('/masuk');
        } else if (pengguna.peran !== 'petugas_puskesmas') {
            router.replace('/kader');
        }
    }, [memuatAuth, pengguna, router]);

    const muatData = useCallback(async () => {
        if (!pengguna || pengguna.peran !== 'petugas_puskesmas') return;
        setSedangMemuat(true);
        try {
            const [resRingkasan, resDaftar] = await Promise.all([
                keluargaService.ringkasanDasbor(),
                keluargaService.daftar({
                    cari,
                    desa_kelurahan: filterDesa,
                    id_kader: filterKader,
                    page: halaman,
                    per_halaman: 15,
                }),
            ]);

            setRingkasan(resRingkasan);
            setDaftar(resDaftar.data);
            setOpsiDesa(resDaftar.filter_opsi.desa_kelurahan);
            setOpsiKader(resDaftar.filter_opsi.kader);
            setTotalHalaman(resDaftar.meta.halaman_terakhir);
            setTotalData(resDaftar.meta.total);
        } finally {
            setSedangMemuat(false);
        }
    }, [pengguna, cari, filterDesa, filterKader, halaman]);

    useEffect(() => {
        muatData();
    }, [muatData]);

    const handleBukaDetail = async (item: DataKeluarga) => {
        setKeluargaTerpilih(item);
        try {
            const detail = await keluargaService.detail(item.id);
            setKeluargaTerpilih(detail.data);
        } catch {
            // Tetap tampilkan data ringkas jika gagal muat ulang
        }
    };

    const handleEksporExcel = async () => {
        setSedangEkspor(true);
        try {
            await keluargaService.eksporExcel({
                cari,
                desa_kelurahan: filterDesa,
                id_kader: filterKader,
            });
        } finally {
            setSedangEkspor(false);
        }
    };

    if (memuatAuth || !pengguna || pengguna.peran !== 'petugas_puskesmas') {
        return null;
    }

    const stats = ringkasan?.statistik;
    const rekapDesa = ringkasan?.rekap_per_desa || [];
    const totalKkDesa = rekapDesa.reduce((acc, d) => acc + (d.jumlah_kk ?? d.total ?? 0), 0);
    const totalJiwaDesa = rekapDesa.reduce((acc, d) => acc + (d.jumlah_jiwa ?? 0), 0);
    const totalLakiDesa = rekapDesa.reduce((acc, d) => acc + (d.jumlah_laki_laki ?? 0), 0);
    const totalPerempuanDesa = rekapDesa.reduce((acc, d) => acc + (d.jumlah_perempuan ?? 0), 0);

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-black dark:text-white">Data Pengumpulan Keluarga oleh Kader</h1>
                    <p className="text-sm text-white-dark">
                        Pantau, periksa rincian, dan ekspor seluruh data keluarga yang telah dikumpulkan oleh kader.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={handleEksporExcel}
                    disabled={sedangEkspor}
                    className="btn btn-success min-h-[46px] w-full justify-center font-bold sm:w-auto"
                >
                    {sedangEkspor ? 'Menyiapkan Excel...' : 'Unduh Laporan Excel (.xlsx)'}
                </button>
            </div>

            {/* KPI Ringkasan Puskesmas */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="panel p-4">
                    <span className="text-xs font-bold uppercase text-white-dark">Total Keluarga &amp; Jiwa</span>
                    <p className="mt-1 text-2xl font-extrabold text-primary">{stats?.total_keluarga ?? totalData} KK</p>
                    <span className="text-xs text-white-dark">
                        {stats?.total_anggota ?? 0} jiwa (L: {stats?.jumlah_laki_laki ?? 0} • P: {stats?.jumlah_perempuan ?? 0})
                    </span>
                </div>
                <div className="panel p-4">
                    <span className="text-xs font-bold uppercase text-white-dark">Kader Aktif</span>
                    <p className="mt-1 text-2xl font-extrabold text-info">{ringkasan?.total_kader_aktif ?? 0} Kader</p>
                    <span className="text-xs text-white-dark">{rekapDesa.length} desa terdata</span>
                </div>
                <div className="panel p-4">
                    <span className="text-xs font-bold uppercase text-white-dark">Ibu Hamil &amp; Balita</span>
                    <p className="mt-1 text-lg font-extrabold text-secondary">
                        {stats?.jumlah_ibu_hamil ?? 0} Bumil • {stats?.jumlah_balita ?? 0} Balita
                    </p>
                    <span className="text-xs text-white-dark">Sasaran KIA &amp; tumbuh kembang</span>
                </div>
                <div className="panel p-4">
                    <span className="text-xs font-bold uppercase text-white-dark">Lansia &amp; Sanitasi</span>
                    <p className="mt-1 text-lg font-extrabold text-warning">{stats?.jumlah_lansia ?? 0} Lansia</p>
                    <span className="text-xs text-white-dark">{stats?.rumah_tanpa_jamban ?? 0} rumah tanpa jamban</span>
                </div>
            </div>

            {/* Rekap per Kader & Desa */}
            {(ringkasan?.rekap_per_kader?.length || rekapDesa.length) ? (
                <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
                    <section className="panel p-4 xl:col-span-5">
                        <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wide text-primary">Kontribusi Pendataan per Kader</h2>
                        <ul className="divide-y divide-white-light text-sm dark:divide-[#1b2e4b]">
                            {ringkasan?.rekap_per_kader?.map((k) => (
                                <li key={k.id} className="flex items-center justify-between gap-2 py-2">
                                    <div>
                                        <span className="font-bold">{k.nama_lengkap}</span>
                                        {k.wilayah_tugas && <span className="block text-xs text-white-dark">{k.wilayah_tugas}</span>}
                                    </div>
                                    <span className="badge bg-primary-light font-bold text-primary dark:bg-primary/20">
                                        {k.jumlah_keluarga} KK
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section className="panel p-4 xl:col-span-7">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <h2 className="text-sm font-extrabold uppercase tracking-wide text-success">
                                    Rekap KK, Jiwa &amp; Jenis Kelamin per Desa/Kelurahan
                                </h2>
                                <p className="text-xs text-white-dark">
                                    Klik nama desa untuk menyaring daftar keluarga, atau unduh laporan Excel terkelompok per desa.
                                </p>
                            </div>
                            {filterDesa && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setFilterDesa('');
                                        setHalaman(1);
                                    }}
                                    className="btn btn-sm btn-outline-primary text-xs font-bold"
                                >
                                    Reset Filter: {filterDesa}
                                </button>
                            )}
                        </div>

                        {rekapDesa.length === 0 ? (
                            <p className="py-4 text-center text-sm text-white-dark">Belum ada data sebaran desa.</p>
                        ) : (
                            <div
                                tabIndex={0}
                                role="region"
                                aria-labelledby="rekap-desa-caption"
                                className="table-wrapper rounded-lg border border-white-light dark:border-[#1b2e4b]"
                            >
                                <table className="responsive-desa-table text-xs sm:text-sm">
                                    <caption id="rekap-desa-caption" className="sr-only">
                                        Rekapitulasi jumlah KK, jumlah jiwa, serta rincian jenis kelamin laki-laki dan perempuan per desa atau kelurahan
                                    </caption>
                                    <thead>
                                        <tr className="bg-white-light/70 text-left text-xs font-extrabold uppercase text-[#506690] dark:bg-[#121e32] dark:text-white-dark">
                                            <th scope="col" className="px-3 py-2.5">
                                                Desa / Kelurahan
                                            </th>
                                            <th scope="col" className="px-3 py-2.5 text-right">
                                                Jumlah KK
                                            </th>
                                            <th scope="col" className="px-3 py-2.5 text-right">
                                                Jumlah Jiwa
                                            </th>
                                            <th scope="col" className="px-3 py-2.5 text-right">
                                                Laki-laki (L)
                                            </th>
                                            <th scope="col" className="px-3 py-2.5 text-right">
                                                Perempuan (P)
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white-light dark:divide-[#1b2e4b]">
                                        {rekapDesa.map((d) => {
                                            const aktif = filterDesa === d.desa_kelurahan;
                                            return (
                                                <tr
                                                    key={d.desa_kelurahan}
                                                    className={aktif ? 'bg-success-light/40 dark:bg-success/10' : 'hover:bg-primary/[0.03]'}
                                                >
                                                    <th scope="row" className="px-3 py-2.5 text-left font-bold text-black dark:text-white">
                                                        <button
                                                            type="button"
                                                            aria-pressed={aktif}
                                                            onClick={() => {
                                                                setFilterDesa(aktif ? '' : d.desa_kelurahan);
                                                                setHalaman(1);
                                                            }}
                                                            className={`text-left hover:underline ${
                                                                aktif ? 'text-success' : 'text-primary dark:text-white'
                                                            }`}
                                                        >
                                                            {d.desa_kelurahan}
                                                        </button>
                                                    </th>
                                                    <td data-label="Jumlah KK" className="px-3 py-2.5 text-right font-extrabold text-primary">
                                                        {d.jumlah_kk ?? d.total}
                                                    </td>
                                                    <td data-label="Jumlah Jiwa" className="px-3 py-2.5 text-right font-bold">
                                                        {d.jumlah_jiwa ?? 0}
                                                    </td>
                                                    <td data-label="Laki-laki (L)" className="px-3 py-2.5 text-right font-semibold text-info">
                                                        {d.jumlah_laki_laki ?? 0}
                                                    </td>
                                                    <td data-label="Perempuan (P)" className="px-3 py-2.5 text-right font-semibold text-secondary">
                                                        {d.jumlah_perempuan ?? 0}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                    <tfoot>
                                        <tr className="border-t-2 border-white-light bg-[#f8fafc] font-extrabold text-black dark:border-[#1b2e4b] dark:bg-[#121e32] dark:text-white">
                                            <th scope="row" className="px-3 py-2.5 text-left">
                                                Total Keseluruhan ({rekapDesa.length} Desa)
                                            </th>
                                            <td data-label="Total KK" className="px-3 py-2.5 text-right text-primary">
                                                {totalKkDesa}
                                            </td>
                                            <td data-label="Total Jiwa" className="px-3 py-2.5 text-right">
                                                {totalJiwaDesa}
                                            </td>
                                            <td data-label="Total Laki-laki (L)" className="px-3 py-2.5 text-right text-info">
                                                {totalLakiDesa}
                                            </td>
                                            <td data-label="Total Perempuan (P)" className="px-3 py-2.5 text-right text-secondary">
                                                {totalPerempuanDesa}
                                            </td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        )}
                    </section>
                </div>
            ) : null}

            {/* Filter & Pencarian */}
            <search className="panel p-4">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        setHalaman(1);
                        muatData();
                    }}
                    className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
                >
                    <div className="lg:col-span-2">
                        <label htmlFor="cari-puskesmas" className="mb-1 block text-xs font-bold uppercase text-white-dark">
                            Cari No. KK / Kepala Keluarga / NIK / Alamat
                        </label>
                        <input
                            id="cari-puskesmas"
                            type="search"
                            enterKeyHint="search"
                            value={cari}
                            onChange={(e) => {
                                setCari(e.target.value);
                                setHalaman(1);
                            }}
                            placeholder="Ketik kata kunci pencarian..."
                            className="form-input"
                        />
                    </div>

                    <div>
                        <label htmlFor="filter-desa-puskesmas" className="mb-1 block text-xs font-bold uppercase text-white-dark">
                            Desa / Kelurahan
                        </label>
                        <select
                            id="filter-desa-puskesmas"
                            value={filterDesa}
                            onChange={(e) => {
                                setFilterDesa(e.target.value);
                                setHalaman(1);
                            }}
                            className="form-select"
                        >
                            <option value="">Semua Desa</option>
                            {opsiDesa.map((d) => (
                                <option key={d} value={d}>
                                    {d}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label htmlFor="filter-kader-puskesmas" className="mb-1 block text-xs font-bold uppercase text-white-dark">
                            Kader Penginput
                        </label>
                        <select
                            id="filter-kader-puskesmas"
                            value={filterKader}
                            onChange={(e) => {
                                setFilterKader(e.target.value);
                                setHalaman(1);
                            }}
                            className="form-select"
                        >
                            <option value="">Semua Kader</option>
                            {opsiKader.map((k) => (
                                <option key={k.id} value={k.id}>
                                    {k.nama_lengkap}
                                </option>
                            ))}
                        </select>
                    </div>
                </form>
            </search>

            <DaftarKeluargaPuskesmas
                daftar={daftar}
                sedangMemuat={sedangMemuat}
                onPilihDetail={handleBukaDetail}
            />

            {/* Paginasi */}
            {totalHalaman > 1 && (
                <div className="flex items-center justify-between gap-3">
                    <button
                        type="button"
                        disabled={halaman <= 1}
                        onClick={() => setHalaman((p) => Math.max(1, p - 1))}
                        className="btn btn-outline-dark min-h-[42px] disabled:opacity-50"
                    >
                        ← Sebelumnya
                    </button>
                    <span className="text-sm font-bold text-white-dark">
                        Halaman {halaman} dari {totalHalaman}
                    </span>
                    <button
                        type="button"
                        disabled={halaman >= totalHalaman}
                        onClick={() => setHalaman((p) => Math.min(totalHalaman, p + 1))}
                        className="btn btn-outline-dark min-h-[42px] disabled:opacity-50"
                    >
                        Berikutnya →
                    </button>
                </div>
            )}

            <DetailVerifikasiModal
                keluarga={keluargaTerpilih}
                open={Boolean(keluargaTerpilih)}
                onClose={() => setKeluargaTerpilih(null)}
            />
        </div>
    );
};

export default PuskesmasDashboardPage;
