import { useEffect } from 'react';
import { useRouter } from 'next/router';
import BlankLayout from '@/components/Layouts/BlankLayout';
import { useAuth } from '@/src/context/AuthContext';
import LoginRegisterPanel from '@/src/components/Auth/LoginRegisterPanel';

const DaftarPage = () => {
    const router = useRouter();
    const { pengguna, memuatAuth } = useAuth();

    useEffect(() => {
        if (!memuatAuth && pengguna) {
            router.replace(pengguna.peran === 'petugas_puskesmas' ? '/puskesmas' : '/kader');
        }
    }, [memuatAuth, pengguna, router]);

    return <LoginRegisterPanel modeAwal="daftar" />;
};

DaftarPage.getLayout = (page: any) => <BlankLayout>{page}</BlankLayout>;

export default DaftarPage;
