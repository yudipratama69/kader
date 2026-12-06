import { IRootState } from '@/store';
import { toggleSidebar } from '@/store/themeConfigSlice';
import { PropsWithChildren, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import App from '../../App';
import Footer from './Footer';
import Header from './Header';
import Sidebar from './Sidebar';
import MobileBottomNav from './MobileBottomNav';
import Portals from '../../components/Portals';
import PwaBanner from '@/src/components/Common/PwaBanner';
import { useRouter } from 'next/router';

const DefaultLayout = ({ children }: PropsWithChildren) => {
    const router = useRouter();
    const [showTopButton, setShowTopButton] = useState(false);
    const themeConfig = useSelector((state: IRootState) => state.themeConfig);
    const [animation, setAnimation] = useState(themeConfig.animation);
    const dispatch = useDispatch();

    const goToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    useEffect(() => {
        const onScrollHandler = () => {
            setShowTopButton(window.scrollY > 120);
        };
        window.addEventListener('scroll', onScrollHandler, { passive: true });
        return () => {
            window.removeEventListener('scroll', onScrollHandler);
        };
    }, []);

    useEffect(() => {
        setAnimation(themeConfig.animation);
        const t = setTimeout(() => setAnimation(''), 600);
        return () => clearTimeout(t);
    }, [router.asPath, themeConfig.animation]);

    return (
        <App>
            <div className="relative">
                <a href="#konten-utama" className="skip-link visually-hidden">
                    Langsung ke konten utama
                </a>

                <div
                    className={`${(!themeConfig.sidebar && 'hidden') || ''} fixed inset-0 z-50 bg-[black]/60 lg:hidden`}
                    onClick={() => dispatch(toggleSidebar())}
                />

                {showTopButton && (
                    <div className="fixed bottom-20 right-4 z-30 lg:bottom-6 lg:right-6">
                        <button
                            type="button"
                            aria-label="Kembali ke atas"
                            className="btn btn-outline-primary rounded-full bg-[#fafafa] p-2.5 shadow dark:bg-[#060818] dark:hover:bg-primary"
                            onClick={goToTop}
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                <path d="M12 19V5M6 11l6-6 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </button>
                    </div>
                )}

                <div className={`${themeConfig.navbar} main-container min-h-screen text-black dark:text-white-dark`}>
                    <Sidebar />

                    <div className="main-content flex min-h-screen flex-col">
                        <Header />

                        <main id="konten-utama" tabIndex={-1} className={`${animation} animate__animated flex-1 p-4 pb-24 sm:p-6 lg:pb-6`}>
                            <PwaBanner />
                            {children}
                            <Footer />
                        </main>

                        <MobileBottomNav />
                        <Portals />
                    </div>
                </div>
            </div>
        </App>
    );
};

export default DefaultLayout;
