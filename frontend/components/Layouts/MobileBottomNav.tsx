import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/src/context/AuthContext';

const MobileBottomNav = () => {
    const router = useRouter();
    const { pengguna } = useAuth();

    if (!pengguna) return null;

    const isKader = pengguna.peran === 'kader';

    const menuItems = isKader
        ? [
              {
                  href: '/kader',
                  label: 'Data Saya',
                  aktif: router.pathname === '/kader' || router.pathname === '/kader/[id]',
                  ikon: (
                      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                          <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                  ),
              },
              {
                  href: '/kader/tambah',
                  label: 'Input Baru',
                  aktif: router.pathname === '/kader/tambah',
                  utama: true,
                  ikon: (
                      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                      </svg>
                  ),
              },
              {
                  href: '/profil',
                  label: 'Profil',
                  aktif: router.pathname === '/profil',
                  ikon: (
                      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                          <circle cx="12" cy="8" r="4" />
                          <path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6" strokeLinecap="round" />
                      </svg>
                  ),
              },
          ]
        : [
              {
                  href: '/puskesmas',
                  label: 'Daftar Keluarga',
                  aktif: router.pathname === '/puskesmas' || router.pathname === '/puskesmas/[id]',
                  ikon: (
                      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                          <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                          <rect x="9" y="3" width="6" height="4" rx="1" />
                          <path d="M9 12h6M9 16h6" strokeLinecap="round" />
                      </svg>
                  ),
              },
              {
                  href: '/profil',
                  label: 'Profil',
                  aktif: router.pathname === '/profil',
                  ikon: (
                      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                          <circle cx="12" cy="8" r="4" />
                          <path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6" strokeLinecap="round" />
                      </svg>
                  ),
              },
          ];

    return (
        <nav
            aria-label="Navigasi Cepat Ponsel"
            className="mobile-bottom-nav fixed bottom-0 left-0 right-0 z-40 border-t border-white-light bg-white/95 pt-1.5 shadow-[0_-4px_20px_rgba(14,23,38,0.08)] backdrop-blur dark:border-[#1b2e4b] dark:bg-[#0e1726]/95 lg:hidden"
        >
            <ul className="mx-auto flex max-w-md items-center justify-around gap-2">
                {menuItems.map((item) => (
                    <li key={item.href} className="flex-1">
                        <Link
                            href={item.href}
                            aria-current={item.aktif ? 'page' : undefined}
                            className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1 text-xs font-bold transition ${
                                item.utama
                                    ? 'bg-primary text-white shadow-sm'
                                    : item.aktif
                                    ? 'bg-primary/10 text-primary dark:bg-primary/20'
                                    : 'text-[#506690] hover:text-primary dark:text-white-dark'
                            }`}
                        >
                            {item.ikon}
                            <span>{item.label}</span>
                        </Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
};

export default MobileBottomNav;
