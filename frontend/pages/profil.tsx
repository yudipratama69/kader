import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useDispatch } from 'react-redux';
import { setPageTitle } from '@/store/themeConfigSlice';
import { useAuth } from '@/src/context/AuthContext';
import { autentikasiService } from '@/src/services/autentikasiService';
import { usePwaInstall } from '@/src/hooks/usePwaInstall';

const ProfilPage = () => {
    const dispatch = useDispatch();
    const router = useRouter();
    const { pengguna, memuatAuth, setSesiPengguna, antreanOffline, sinkronkanAntrean, keluar } = useAuth();
    const { bisaInstall, sedangMemasang, modeOffline, pasangAplikasi } = usePwaInstall();

    const [namaLengkap, setNamaLengkap] = useState('');
    const [noHp, setNoHp] = useState('');
    const [wilayahTugas, setWilayahTugas] = useState('');
    const [sedangSimpan, setSedangSimpan] = useState(false);
    const [pesan, setPesan] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        dispatch(setPageTitle('Profil & Pengaturan PWA'));
    }, [dispatch]);

    useEffect(() => {
        if (!memuatAuth && !pengguna) {
            router.replace('/masuk');
        }
    }, [memuatAuth, pengguna, router]);

    useEffect(() => {
        if (pengguna) {
            setNamaLengkap(pengguna.nama_lengkap);
            setNoHp(pengguna.no_hp || '');
            setWilayahTugas(pengguna.wilayah_tugas || '');
        }
    }, [pengguna]);

    const handleSimpan = async (e: React.FormEvent) => {
        e.preventDefault();
        setPesan(null);
        setError(null);
        setSedangSimpan(true);
        try {
            const res = await autentikasiService.perbaruiProfil({
                nama_lengkap: namaLengkap,
                no_hp: noHp,
                wilayah_tugas: wilayahTugas,
            });
            setSesiPengguna(res.pengguna);
            setPesan(res.pesan);
        } catch (err: any) {
            setError(err?.message || 'Gagal memperbarui profil.');
        } finally {
            setSedangSimpan(false);
        }
    };

    if (memuatAuth || !pengguna) {
        return null;
    }

    return (
        <div className="mx-auto max-w-3xl space-y-6">
            <div>
                <h1 className="text-2xl font-extrabold text-black dark:text-white">Profil &amp; Status Aplikasi PWA</h1>
                <p className="text-sm text-white-dark">Kelola identitas akun Anda serta status instalasi aplikasi di perangkat.</p>
            </div>

            {pesan && (
                <div role="status" className="rounded-lg border border-success/30 bg-success-light px-4 py-3 text-sm font-bold text-success">
                    {pesan}
                </div>
            )}
            {error && (
                <div role="alert" className="rounded-lg border border-danger/30 bg-danger-light px-4 py-3 text-sm font-bold text-danger">
                    {error}
                </div>
            )}

            <form onSubmit={handleSimpan} className="panel space-y-4 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white-light pb-3 dark:border-[#1b2e4b]">
                    <div>
                        <span className="badge bg-primary text-white">{pengguna.label_peran}</span>
                        <p className="mt-1 text-sm text-white-dark">{pengguna.email}</p>
                    </div>
                    <span className={`badge ${pengguna.terhubung_google ? 'bg-success-light text-success' : 'bg-white-light text-dark'}`}>
                        {pengguna.terhubung_google ? 'Terhubung Email Google HP' : 'Akun Email & Sandi'}
                    </span>
                </div>

                <div>
                    <label htmlFor="profil-nama" className="mb-1 block text-sm font-bold">
                        Nama Lengkap <span className="text-danger">*</span>
                    </label>
                    <input
                        id="profil-nama"
                        type="text"
                        autoComplete="name"
                        value={namaLengkap}
                        onChange={(e) => setNamaLengkap(e.target.value)}
                        className="form-input"
                        required
                    />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label htmlFor="profil-hp" className="mb-1 block text-sm font-bold">
                            No. HP / WhatsApp
                        </label>
                        <input
                            id="profil-hp"
                            type="tel"
                            autoComplete="tel"
                            value={noHp}
                            onChange={(e) => setNoHp(e.target.value)}
                            className="form-input"
                        />
                    </div>
                    <div>
                        <label htmlFor="profil-wilayah" className="mb-1 block text-sm font-bold">
                            Wilayah Tugas / Posyandu / Puskesmas
                        </label>
                        <input
                            id="profil-wilayah"
                            type="text"
                            value={wilayahTugas}
                            onChange={(e) => setWilayahTugas(e.target.value)}
                            className="form-input"
                        />
                    </div>
                </div>

                <button type="submit" disabled={sedangSimpan} className="btn btn-primary min-h-[46px] font-bold">
                    {sedangSimpan ? 'Menyimpan...' : 'Simpan Perubahan Profil'}
                </button>
            </form>

            <section className="panel space-y-3 p-5">
                <h2 className="text-base font-extrabold">Status Progressive Web App (PWA)</h2>
                <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                    <span>
                        Koneksi Jaringan:{' '}
                        <strong className={modeOffline ? 'text-warning' : 'text-success'}>
                            {modeOffline ? 'Offline (Menggunakan Cache Perangkat)' : 'Online'}
                        </strong>
                    </span>
                    {bisaInstall && (
                        <button type="button" onClick={pasangAplikasi} disabled={sedangMemasang} className="btn btn-outline-primary btn-sm min-h-[40px]">
                            {sedangMemasang ? 'Memasang...' : 'Pasang Aplikasi ke Layar Utama'}
                        </button>
                    )}
                </div>

                {pengguna.peran === 'kader' && (
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white-light pt-3 text-sm dark:border-[#1b2e4b]">
                        <span>Antrean Pendataan Offline: <strong>{antreanOffline.length} keluarga</strong></span>
                        {antreanOffline.length > 0 && (
                            <button
                                type="button"
                                disabled={modeOffline}
                                onClick={async () => {
                                    const res = await sinkronkanAntrean();
                                    setPesan(`${res.berhasil} data berhasil dikirim, ${res.gagal} gagal.`);
                                }}
                                className="btn btn-info btn-sm min-h-[40px]"
                            >
                                Sinkronkan Sekarang
                            </button>
                        )}
                    </div>
                )}
            </section>

            <div className="flex justify-end">
                <button
                    type="button"
                    onClick={async () => {
                        await keluar();
                        router.replace('/masuk');
                    }}
                    className="btn btn-outline-danger min-h-[46px] w-full font-bold sm:w-auto"
                >
                    Keluar dari Akun
                </button>
            </div>
        </div>
    );
};

export default ProfilPage;
