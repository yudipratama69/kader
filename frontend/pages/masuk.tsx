import { useEffect } from 'react';
import { useRouter } from 'next/router';
import BlankLayout from '@/components/Layouts/BlankLayout';
import { useAuth } from '@/src/context/AuthContext';
import LoginRegisterPanel from '@/src/components/Auth/LoginRegisterPanel';

const MasukPage = () => {
    const router = useRouter();
    const { pengguna, memuatAuth } = useAuth();

    useEffect(() => {
        if (!memuatAuth && pengguna) {
            router.replace(pengguna.peran === 'petugas_puskesmas' ? '/puskesmas' : '/kader');
        }
    }, [memuatAuth, pengguna, router]);

    return <LoginRegisterPanel modeAwal="masuk" />;
};

MasukPage.getLayout = (page: any) => <BlankLayout>{page}</BlankLayout>;

export default MasukPage;
