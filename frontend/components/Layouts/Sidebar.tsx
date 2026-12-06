import PerfectScrollbar from 'react-perfect-scrollbar';
import { useDispatch, useSelector } from 'react-redux';
import Link from 'next/link';
import { toggleSidebar } from '../../store/themeConfigSlice';
import { IRootState } from '../../store';
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/src/context/AuthContext';

const Sidebar = () => {
    const router = useRouter();
    const dispatch = useDispatch();
    const { pengguna, keluar } = useAuth();
    const themeConfig = useSelector((state: IRootState) => state.themeConfig);
    const semidark = useSelector((state: IRootState) => state.themeConfig.semidark);

    useEffect(() => {
        if (typeof window !== 'undefined' && window.innerWidth < 1024 && themeConfig.sidebar) {
            dispatch(toggleSidebar());
        }
    }, [router.pathname]);

    const handleKeluar = async () => {
        await keluar();
        router.replace('/masuk');
    };

    const isKader = pengguna?.peran === 'kader';
    const homeHref = isKader ? '/kader' : '/puskesmas';

    return (
        <div className={semidark ? 'dark' : ''}>
            <nav
                aria-label="Navigasi Utama"
                className={`sidebar fixed top-0 bottom-0 z-50 h-full min-h-screen w-[260px] shadow-[5px_0_25px_0_rgba(94,92,154,0.1)] transition-all duration-300 ${
                    semidark ? 'text-white-dark' : ''
                }`}
            >
                <div className="flex h-full flex-col bg-white dark:bg-black">
                    <div className="flex items-center justify-between border-b border-white-light/60 px-4 py-3 dark:border-[#1b2e4b]">
                        <Link href={homeHref} className="main-logo flex shrink-0 items-center gap-2">
                            <img className="h-8 w-8 flex-none rounded-lg" src="/icons/icon-192.png" alt="Logo SAPA KELUARGA" />
                            <div>
                                <span className="block text-lg font-extrabold leading-tight text-black dark:text-white-light">SAPA KELUARGA</span>
                                <span className="block text-[11px] font-semibold text-white-dark">Pendataan Keluarga</span>
                            </div>
                        </Link>

                        <button
                            type="button"
                            aria-label="Tutup atau ciutkan sidebar"
                            className="collapse-icon flex h-9 w-9 items-center justify-center rounded-full transition duration-300 hover:bg-gray-500/10 rtl:rotate-180 dark:text-white-light dark:hover:bg-dark-light/10"
                            onClick={() => dispatch(toggleSidebar())}
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                <path d="M13 19L7 12L13 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                <path opacity="0.5" d="M17 19L11 12L17 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </button>
                    </div>

                    {pengguna && (
                        <div className="mx-4 mt-4 rounded-xl border border-primary/20 bg-primary-light/60 p-3 dark:bg-primary/10">
                            <span className="inline-block rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-bold text-white">
                                {pengguna.label_peran}
                            </span>
                            <p className="mt-1.5 truncate text-sm font-bold text-black dark:text-white">{pengguna.nama_lengkap}</p>
                            {pengguna.wilayah_tugas && (
                                <p className="truncate text-xs text-white-dark">{pengguna.wilayah_tugas}</p>
                            )}
                        </div>
                    )}

                    <PerfectScrollbar className="relative flex-1 py-4">
                        <ul className="space-y-1 px-4 font-semibold">
                            <li className="px-2 pb-1 pt-2 text-[11px] font-extrabold uppercase tracking-wider text-white-dark">
                                {isKader ? 'Menu Kader' : 'Menu Petugas Puskesmas'}
                            </li>

                            {isKader ? (
                                <>
                                    <li className="nav-item">
                                        <Link
                                            href="/kader"
                                            aria-current={router.pathname === '/kader' ? 'page' : undefined}
                                            className={router.pathname === '/kader' || router.pathname === '/kader/[id]' ? 'active' : ''}
                                        >
                                            <div className="flex items-center">
                                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                                    <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                                                </svg>
                                                <span className="ltr:pl-3 rtl:pr-3">Daftar Keluarga Saya</span>
                                            </div>
                                        </Link>
                                    </li>
                                    <li className="nav-item">
                                        <Link
                                            href="/kader/tambah"
                                            aria-current={router.pathname === '/kader/tambah' ? 'page' : undefined}
                                            className={router.pathname === '/kader/tambah' ? 'active' : ''}
                                        >
                                            <div className="flex items-center">
                                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                                    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7" />
                                                    <path d="M12 8v8M8 12h8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                                                </svg>
                                                <span className="ltr:pl-3 rtl:pr-3">Input Pendataan Keluarga</span>
                                            </div>
                                        </Link>
                                    </li>
                                </>
                            ) : (
                                <li className="nav-item">
                                    <Link
                                        href="/puskesmas"
                                        aria-current={router.pathname === '/puskesmas' ? 'page' : undefined}
                                        className={router.pathname === '/puskesmas' || router.pathname === '/puskesmas/[id]' ? 'active' : ''}
                                    >
                                        <div className="flex items-center">
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                                <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" stroke="currentColor" strokeWidth="1.7" />
                                                <rect x="9" y="3" width="6" height="4" rx="1" stroke="currentColor" strokeWidth="1.7" />
                                                <path d="M9 12h6M9 16h6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                                            </svg>
                                            <span className="ltr:pl-3 rtl:pr-3">Data Keluarga Terkumpul</span>
                                        </div>
                                    </Link>
                                </li>
                            )}

                            <li className="px-2 pb-1 pt-4 text-[11px] font-extrabold uppercase tracking-wider text-white-dark">
                                Akun & Pengaturan
                            </li>

                            <li className="nav-item">
                                <Link
                                    href="/profil"
                                    aria-current={router.pathname === '/profil' ? 'page' : undefined}
                                    className={router.pathname === '/profil' ? 'active' : ''}
                                >
                                    <div className="flex items-center">
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                            <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.7" />
                                            <path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                                        </svg>
                                        <span className="ltr:pl-3 rtl:pr-3">Profil & Status PWA</span>
                                    </div>
                                </Link>
                            </li>
                        </ul>
                    </PerfectScrollbar>

                    <div className="border-t border-white-light/60 p-4 dark:border-[#1b2e4b]">
                        <button
                            type="button"
                            onClick={handleKeluar}
                            className="btn btn-outline-danger flex w-full items-center justify-center gap-2 font-bold"
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            Keluar Aplikasi
                        </button>
                    </div>
                </div>
            </nav>
        </div>
    );
};

export default Sidebar;
