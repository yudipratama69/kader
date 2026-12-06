import { useCallback, useEffect, useRef, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

declare global {
    interface Navigator {
        install?: () => Promise<void>;
    }
}

export function usePwaInstall() {
    const [bisaInstall, setBisaInstall] = useState(false);
    const [sedangMemasang, setSedangMemasang] = useState(false);
    const [statusPesan, setStatusPesan] = useState<string>('');
    const [modeOffline, setModeOffline] = useState(false);
    const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        setModeOffline(!navigator.onLine);
        const onOnline = () => setModeOffline(false);
        const onOffline = () => setModeOffline(true);
        window.addEventListener('online', onOnline);
        window.addEventListener('offline', onOffline);

        // Daftarkan Service Worker PWA
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js').catch(() => {
                // Abaikan jika browser memblokir registrasi SW (misal private mode)
            });
        }

        const isStandalone =
            window.matchMedia('(display-mode: standalone)').matches ||
            Boolean((window.navigator as any).standalone);

        const supportsWebInstall = typeof Navigator !== 'undefined' && typeof Navigator.prototype.install === 'function';
        if (supportsWebInstall && !isStandalone) {
            setBisaInstall(true);
        }

        const onBeforeInstallPrompt = (e: Event) => {
            e.preventDefault();
            deferredPromptRef.current = e as BeforeInstallPromptEvent;
            if (!isStandalone) {
                setBisaInstall(true);
            }
        };

        const onAppInstalled = () => {
            deferredPromptRef.current = null;
            setBisaInstall(false);
            setStatusPesan('Aplikasi SAPA KELUARGA berhasil dipasang di perangkat Anda.');
        };

        window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
        window.addEventListener('appinstalled', onAppInstalled);

        return () => {
            window.removeEventListener('online', onOnline);
            window.removeEventListener('offline', onOffline);
            window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
            window.removeEventListener('appinstalled', onAppInstalled);
        };
    }, []);

    const pasangAplikasi = useCallback(async () => {
        if (sedangMemasang) return;
        setSedangMemasang(true);

        try {
            const supportsWebInstall = typeof Navigator !== 'undefined' && typeof Navigator.prototype.install === 'function';

            if (supportsWebInstall && navigator.install) {
                await navigator.install();
                setStatusPesan('Aplikasi berhasil dipasang atau dibuka.');
                setBisaInstall(false);
            } else if (deferredPromptRef.current) {
                const promptEvent = deferredPromptRef.current;
                deferredPromptRef.current = null;
                await promptEvent.prompt();
                const { outcome } = await promptEvent.userChoice;
                if (outcome === 'accepted') {
                    setStatusPesan('Aplikasi SAPA KELUARGA sedang dipasang di layar utama.');
                    setBisaInstall(false);
                } else {
                    setStatusPesan('Pemasangan aplikasi dibatalkan.');
                }
            }
        } catch (err: any) {
            if (err?.name === 'AbortError') {
                setStatusPesan('Pemasangan dibatalkan oleh pengguna.');
            } else {
                setStatusPesan('Browser belum dapat memasang aplikasi saat ini.');
            }
        } finally {
            setSedangMemasang(false);
        }
    }, [sedangMemasang]);

    return {
        bisaInstall,
        sedangMemasang,
        statusPesan,
        modeOffline,
        pasangAplikasi,
    };
}
