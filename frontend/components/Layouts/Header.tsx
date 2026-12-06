import { useDispatch, useSelector } from 'react-redux';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { IRootState } from '../../store';
import { toggleSidebar, toggleTheme } from '../../store/themeConfigSlice';
import Dropdown from '../Dropdown';
import { useAuth } from '@/src/context/AuthContext';
import { usePwaInstall } from '@/src/hooks/usePwaInstall';

const Header = () => {
    const router = useRouter();
    const dispatch = useDispatch();
    const themeConfig = useSelector((state: IRootState) => state.themeConfig);
    const { pengguna, keluar } = useAuth();
    const { modeOffline, bisaInstall, pasangAplikasi } = usePwaInstall();

    const handleKeluar = async () => {
        await keluar();
        router.replace('/masuk');
    };

    const homeHref = pengguna?.peran === 'kader' ? '/kader' : '/puskesmas';

    return (
        <header className="z-30">
            <div className="shadow-sm">
                <div className="relative flex w-full items-center justify-between bg-white px-4 py-2.5 dark:bg-black sm:px-5">
                    <div className="horizontal-logo flex items-center justify-between gap-2 lg:hidden">
                        <button
                            type="button"
                            aria-label="Buka menu navigasi"
                            className="collapse-icon flex h-10 w-10 items-center justify-center rounded-full bg-white-light/50 hover:bg-primary/10 hover:text-primary dark:bg-dark/40 dark:text-[#d0d2d6]"
                            onClick={() => dispatch(toggleSidebar())}
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                <path d="M20 7L4 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                                <path opacity="0.6" d="M20 12L4 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                                <path d="M20 17L4 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                            </svg>
                        </button>
                        <Link href={homeHref} className="main-logo flex shrink-0 items-center gap-2">
                            <img className="h-8 w-8 rounded-lg" src="/icons/icon-192.png" alt="Logo SAPA KELUARGA" />
                            <span className="text-lg font-extrabold text-black dark:text-white">SAPA KELUARGA</span>
                        </Link>
                    </div>

                    <div className="hidden items-center gap-2 lg:flex">
                        <span className="badge bg-primary/10 text-primary dark:bg-primary/20">
                            {pengguna?.label_peran || 'SAPA KELUARGA'}
                        </span>
                        {pengguna?.wilayah_tugas && (
                            <span className="text-xs font-semibold text-white-dark">{pengguna.wilayah_tugas}</span>
                        )}
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3">
                        <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
                                modeOffline
                                    ? 'bg-warning-light text-[#8a5300] dark:bg-warning/20 dark:text-warning'
                                    : 'bg-success-light text-success dark:bg-success/20'
                            }`}
                        >
                            <span className={`h-2 w-2 rounded-full ${modeOffline ? 'bg-warning' : 'bg-success'}`} aria-hidden="true" />
                            <span className="hidden sm:inline">{modeOffline ? 'Offline' : 'Online'}</span>
                        </span>

                        {bisaInstall && (
                            <button
                                type="button"
                                onClick={pasangAplikasi}
                                className="btn btn-outline-primary hidden min-h-[38px] px-3 py-1 text-xs font-bold sm:inline-flex"
                            >
                                Pasang PWA
                            </button>
                        )}

                        <button
                            type="button"
                            aria-label={themeConfig.theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
                            className="flex h-10 w-10 items-center justify-center rounded-full bg-white-light/50 hover:bg-primary/10 hover:text-primary dark:bg-dark/40 dark:text-[#d0d2d6]"
                            onClick={() => dispatch(toggleTheme(themeConfig.theme === 'dark' ? 'light' : 'dark'))}
                        >
                            {themeConfig.theme === 'dark' ? (
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                    <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.6" />
                                    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                                </svg>
                            ) : (
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            )}
                        </button>

                        {pengguna && (
                            <div className="dropdown flex shrink-0">
                                <Dropdown
                                    offset={[0, 8]}
                                    placement="bottom-end"
                                    btnClassName="relative group block min-h-[40px] min-w-[40px]"
                                    button={
                                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-extrabold text-white shadow-sm">
                                            {pengguna.nama_lengkap.charAt(0).toUpperCase()}
                                        </span>
                                    }
                                >
                                    <ul className="w-[250px] rounded-lg border border-white-light bg-white p-0 font-semibold text-dark shadow-lg dark:border-[#1b2e4b] dark:bg-[#0e1726] dark:text-white-dark">
                                        <li className="border-b border-white-light p-4 dark:border-[#1b2e4b]">
                                            <div className="truncate font-bold text-black dark:text-white">{pengguna.nama_lengkap}</div>
                                            <div className="truncate text-xs text-white-dark">{pengguna.email}</div>
                                            <span className="mt-2 inline-block rounded bg-primary-light px-2 py-0.5 text-[11px] font-bold text-primary dark:bg-primary/20">
                                                {pengguna.label_peran}
                                            </span>
                                        </li>
                                        <li>
                                            <Link href="/profil" className="flex items-center gap-2 px-4 py-3 hover:bg-primary/5 hover:text-primary">
                                                <span>Profil & Pengaturan PWA</span>
                                            </Link>
                                        </li>
                                        <li className="border-t border-white-light dark:border-[#1b2e4b]">
                                            <button
                                                type="button"
                                                onClick={handleKeluar}
                                                className="flex w-full items-center gap-2 px-4 py-3 text-left text-danger hover:bg-danger/5"
                                            >
                                                <span>Keluar</span>
                                            </button>
                                        </li>
                                    </ul>
                                </Dropdown>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
