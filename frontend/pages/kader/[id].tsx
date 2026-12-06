import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useDispatch } from 'react-redux';
import { setPageTitle } from '@/store/themeConfigSlice';
import { useAuth } from '@/src/context/AuthContext';
import { keluargaService } from '@/src/services/keluargaService';
import { DataKeluarga, KeluargaPayload } from '@/src/types/pendataan';
import FormPendataanKeluarga from '@/src/components/Kader/FormPendataanKeluarga';

const UbahKeluargaPage = () => {
    const dispatch = useDispatch();
    const router = useRouter();
    const { id } = router.query;
    const { pengguna, memuatAuth } = useAuth();

    const [dataKeluarga, setDataKeluarga] = useState<DataKeluarga | null>(null);
    const [sedangMemuat, setSedangMemuat] = useState(true);
    const [sedangMenyimpan, setSedangMenyimpan] = useState(false);
    const [errorServer, setErrorServer] = useState<string | null>(null);

    useEffect(() => {
        dispatch(setPageTitle('Ubah Data Keluarga'));
    }, [dispatch]);

    useEffect(() => {
        if (memuatAuth) return;
        if (!pengguna) {
            router.replace('/masuk');
        } else if (pengguna.peran !== 'kader') {
            router.replace('/puskesmas');
        }
    }, [memuatAuth, pengguna, router]);

    useEffect(() => {
        if (!id || !pengguna || pengguna.peran !== 'kader') return;
        setSedangMemuat(true);
        keluargaService
            .detail(String(id))
            .then((res) => setDataKeluarga(res.data))
            .catch((err: any) => setErrorServer(err?.message || 'Data keluarga tidak ditemukan.'))
            .finally(() => setSedangMemuat(false));
    }, [id, pengguna]);

    const handlePerbarui = async (payload: KeluargaPayload) => {
        if (!id) return;
        setErrorServer(null);
        setSedangMenyimpan(true);
        try {
            await keluargaService.perbarui(String(id), payload);
            router.push('/kader');
        } catch (err: any) {
            setErrorServer(err?.message || 'Gagal memperbarui data keluarga.');
        } finally {
            setSedangMenyimpan(false);
        }
    };

    if (memuatAuth || !pengguna || pengguna.peran !== 'kader') {
        return null;
    }

    return (
        <div className="mx-auto max-w-4xl space-y-5">
            <div>
                <Link href="/kader" className="text-sm font-bold text-primary hover:underline">
                    ← Kembali ke Daftar Keluarga Saya
                </Link>
                <h1 className="mt-1 text-2xl font-extrabold text-black dark:text-white">
                    Detail &amp; Ubah Data Keluarga
                </h1>
            </div>

            {sedangMemuat ? (
                <div className="panel p-8 text-center text-sm text-white-dark">Memuat data keluarga...</div>
            ) : dataKeluarga ? (
                <FormPendataanKeluarga
                    mode="ubah"
                    dataAwal={dataKeluarga}
                    sedangMenyimpan={sedangMenyimpan}
                    pesanErrorServer={errorServer}
                    onSubmit={handlePerbarui}
                    onBatal={() => router.push('/kader')}
                />
            ) : (
                <div className="panel p-6 text-center text-danger">{errorServer || 'Data tidak ditemukan.'}</div>
            )}
        </div>
    );
};

export default UbahKeluargaPage;
