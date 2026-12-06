import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useDispatch } from 'react-redux';
import { setPageTitle } from '@/store/themeConfigSlice';
import { useAuth } from '@/src/context/AuthContext';
import { keluargaService } from '@/src/services/keluargaService';
import { offlineQueueService } from '@/src/services/offlineQueueService';
import { KeluargaPayload } from '@/src/types/pendataan';
import FormPendataanKeluarga from '@/src/components/Kader/FormPendataanKeluarga';

const TambahKeluargaPage = () => {
    const dispatch = useDispatch();
    const router = useRouter();
    const { pengguna, memuatAuth, muatUlangAntrean } = useAuth();
    const [sedangMenyimpan, setSedangMenyimpan] = useState(false);
    const [errorServer, setErrorServer] = useState<string | null>(null);

    useEffect(() => {
        dispatch(setPageTitle('Input Pendataan Keluarga'));
    }, [dispatch]);

    useEffect(() => {
        if (memuatAuth) return;
        if (!pengguna) {
            router.replace('/masuk');
        } else if (pengguna.peran !== 'kader') {
            router.replace('/puskesmas');
        }
    }, [memuatAuth, pengguna, router]);

    const handleSimpan = async (payload: KeluargaPayload) => {
        setErrorServer(null);
        setSedangMenyimpan(true);

        // Jika offline, langsung simpan ke antrean PWA lokal
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
            offlineQueueService.tambah(payload);
            muatUlangAntrean();
            setSedangMenyimpan(false);
            router.push('/kader');
            return;
        }

        try {
            await keluargaService.simpan(payload);
            router.push('/kader');
        } catch (err: any) {
            // Jika gagal jaringan (TypeError fetch), simpan ke antrean offline
            if (err instanceof TypeError) {
                offlineQueueService.tambah(payload);
                muatUlangAntrean();
                router.push('/kader');
            } else {
                setErrorServer(err?.message || 'Gagal menyimpan data keluarga.');
            }
        } finally {
            setSedangMenyimpan(false);
        }
    };

    if (memuatAuth || !pengguna || pengguna.peran !== 'kader') {
        return null;
    }

    return (
        <div className="mx-auto max-w-4xl space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <Link href="/kader" className="text-sm font-bold text-primary hover:underline">
                        ← Kembali ke Daftar Keluarga Saya
                    </Link>
                    <h1 className="mt-1 text-2xl font-extrabold text-black dark:text-white">Input Pendataan Keluarga Baru</h1>
                </div>
            </div>

            <FormPendataanKeluarga
                mode="tambah"
                sedangMenyimpan={sedangMenyimpan}
                pesanErrorServer={errorServer}
                onSubmit={handleSimpan}
                onBatal={() => router.push('/kader')}
            />
        </div>
    );
};

export default TambahKeluargaPage;
