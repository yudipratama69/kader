import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useDispatch } from 'react-redux';
import { setPageTitle } from '@/store/themeConfigSlice';
import { useAuth } from '@/src/context/AuthContext';
import { keluargaService } from '@/src/services/keluargaService';
import { offlineQueueService } from '@/src/services/offlineQueueService';
import { DataKeluarga, RingkasanDasborResponse } from '@/src/types/pendataan';
import DaftarKeluargaKader from '@/src/components/Kader/DaftarKeluargaKader';

const KaderDashboardPage = () => {
    const dispatch = useDispatch();
    const router = useRouter();
    const { pengguna, memuatAuth, antreanOffline, muatUlangAntrean } = useAuth();

    const [ringkasan, setRingkasan] = useState<RingkasanDasborResponse | null>(null);
    const [daftar, setDaftar] = useState<DataKeluarga[]>([]);
    const [sedangMemuat, setSedangMemuat] = useState(true);
    const [cari, setCari] = useState('');
    const [pesanStatus, setPesanStatus] = useState<string | null>(null);

    useEffect(() => {
        dispatch(setPageTitle('Pendataan Keluarga (Kader)'));
    }, [dispatch]);

    useEffect(() => {
        if (memuatAuth) return;
        if (!pengguna) {
            router.replace('/masuk');
        } else if (pengguna.peran !== 'kader') {
            router.replace('/puskesmas');
        }
    }, [memuatAuth, pengguna, router]);

    const muatData = useCallback(async () => {
        if (!pengguna || pengguna.peran !== 'kader') return;
        setSedangMemuat(true);
        try {
            const [resRingkasan, resDaftar] = await Promise.all([
                keluargaService.ringkasanDasbor(),
                keluargaService.daftar({
                    cari,
                    per_halaman: 50,
                }),
            ]);
            setRingkasan(resRingkasan);
            setDaftar(resDaftar.data);
        } catch {
            // Abaikan bila offline; antrean lokal tetap tampil
        } finally {
            setSedangMemuat(false);
        }
    }, [pengguna, cari]);

    useEffect(() => {
        muatData();
    }, [muatData]);

    const handleHapus = async (id: number) => {
        await keluargaService.hapus(id);
        setPesanStatus('Data keluarga berhasil dihapus.');
        await muatData();
    };

    if (memuatAuth || !pengguna || pengguna.peran !== 'kader') {
        return null;
    }

    const stats = ringkasan?.statistik;

    return (
        <div className="space-y-6">
            {/* Header & CTA Utama */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-black dark:text-white">Menu Pendataan Keluarga</h1>
                    <p className="text-sm text-white-dark">
                        Halo, <strong>{pengguna.nama_lengkap}</strong> — kelola hasil kunjungan keluarga Anda di sini.
                    </p>
                </div>
                <Link href="/kader/tambah" className="btn btn-primary min-h-[48px] w-full justify-center px-5 text-sm font-extrabold sm:w-auto">
                    + Input Data Keluarga Baru
                </Link>
            </div>

            {pesanStatus && (
                <div role="status" className="rounded-lg border border-success/30 bg-success-light px-4 py-3 text-sm font-semibold text-success">
                    {pesanStatus}
                </div>
            )}

            {/* Kartu Statistik Kader */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="panel p-4">
                    <span className="text-xs font-bold uppercase text-white-dark">Total Keluarga</span>
                    <p className="mt-1 text-2xl font-extrabold text-primary">{stats?.total_keluarga ?? daftar.length} KK</p>
                </div>
                <div className="panel p-4">
                    <span className="text-xs font-bold uppercase text-white-dark">Total Jiwa</span>
                    <p className="mt-1 text-2xl font-extrabold text-info">{stats?.total_anggota ?? 0} Jiwa</p>
                    <span className="text-xs text-white-dark">
                        L: {stats?.jumlah_laki_laki ?? 0} • P: {stats?.jumlah_perempuan ?? 0}
                    </span>
                </div>
                <div className="panel p-4">
                    <span className="text-xs font-bold uppercase text-white-dark">Ibu Hamil &amp; Balita</span>
                    <p className="mt-1 text-lg font-extrabold text-secondary">
                        {stats?.jumlah_ibu_hamil ?? 0} Bumil • {stats?.jumlah_balita ?? 0} Balita
                    </p>
                </div>
                <div className="panel p-4">
                    <span className="text-xs font-bold uppercase text-white-dark">Lansia</span>
                    <p className="mt-1 text-2xl font-extrabold text-warning">{stats?.jumlah_lansia ?? 0}</p>
                </div>
            </div>

            {/* Antrean Offline Lokal (jika ada) */}
            {antreanOffline.length > 0 && (
                <section className="panel border border-info/40 bg-info-light/30 p-4 dark:bg-info/10">
                    <h2 className="mb-2 text-base font-extrabold text-info">Draf Tersimpan Offline ({antreanOffline.length})</h2>
                    <ul className="space-y-2 text-sm">
                        {antreanOffline.map((item) => (
                            <li key={item.id_lokal} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white p-3 dark:bg-[#0e1726]">
                                <div>
                                    <span className="font-bold">{item.payload.nama_kepala_keluarga}</span>{' '}
                                    <span className="font-mono text-xs text-white-dark">({item.payload.nomor_kk})</span>
                                    {item.pesan_gagal && <p className="text-xs text-danger">{item.pesan_gagal}</p>}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        offlineQueueService.hapus(item.id_lokal);
                                        muatUlangAntrean();
                                    }}
                                    className="btn btn-sm btn-outline-danger min-h-[36px]"
                                >
                                    Hapus Antrean
                                </button>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {/* Pencarian & Filter */}
            <search className="panel p-4">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        muatData();
                    }}
                    className="flex flex-col gap-3 sm:flex-row sm:items-end"
                >
                    <div className="flex-1">
                        <label htmlFor="cari-keluarga-kader" className="mb-1 block text-xs font-bold uppercase text-white-dark">
                            Cari Nama Kepala Keluarga / No. KK / NIK
                        </label>
                        <input
                            id="cari-keluarga-kader"
                            type="search"
                            enterKeyHint="search"
                            value={cari}
                            onChange={(e) => setCari(e.target.value)}
                            placeholder="Ketik nama atau 16 digit No. KK..."
                            className="form-input"
                        />
                    </div>
                    <button type="submit" className="btn btn-primary min-h-[44px]">
                        Cari
                    </button>
                </form>
            </search>

            <DaftarKeluargaKader daftar={daftar} sedangMemuat={sedangMemuat} onHapus={handleHapus} />
        </div>
    );
};

export default KaderDashboardPage;
