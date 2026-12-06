import { useEffect } from 'react';
import { useRouter } from 'next/router';
import BlankLayout from '@/components/Layouts/BlankLayout';
import { useAuth } from '@/src/context/AuthContext';
import LoginRegisterPanel from '@/src/components/Auth/LoginRegisterPanel';

const HomePage = () => {
    const router = useRouter();
    const { pengguna, memuatAuth } = useAuth();

    useEffect(() => {
        if (memuatAuth) return;
        if (pengguna) {
            router.replace(pengguna.peran === 'petugas_puskesmas' ? '/puskesmas' : '/kader');
        }
    }, [memuatAuth, pengguna, router]);

    if (memuatAuth || pengguna) {
        return (
            <div className="grid min-h-screen place-items-center bg-[#fafafa] dark:bg-[#060818]">
                <div className="text-center">
                    <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                    <p className="text-sm font-semibold text-white-dark">Memuat SAPA KELUARGA...</p>
                </div>
            </div>
        );
    }

    return <LoginRegisterPanel modeAwal="masuk" />;
};

HomePage.getLayout = (page: any) => <BlankLayout>{page}</BlankLayout>;

export default HomePage;
