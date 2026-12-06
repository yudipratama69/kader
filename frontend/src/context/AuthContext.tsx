import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AntreanOfflineKeluarga, Pengguna } from '@/src/types/pendataan';
import { ambilToken, bacaPenggunaLokal, hapusSesiLokal, simpanSesiLokal } from '@/src/services/apiClient';
import { autentikasiService } from '@/src/services/autentikasiService';
import { offlineQueueService } from '@/src/services/offlineQueueService';

interface AuthContextValue {
    pengguna: Pengguna | null;
    memuatAuth: boolean;
    antreanOffline: AntreanOfflineKeluarga[];
    setSesiPengguna: (pengguna: Pengguna, token?: string) => void;
    muatUlangProfil: () => Promise<void>;
    muatUlangAntrean: () => void;
    sinkronkanAntrean: () => Promise<{ berhasil: number; gagal: number }>;
    keluar: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [pengguna, setPengguna] = useState<Pengguna | null>(null);
    const [memuatAuth, setMemuatAuth] = useState(true);
    const [antreanOffline, setAntreanOffline] = useState<AntreanOfflineKeluarga[]>([]);

    const muatUlangAntrean = useCallback(() => {
        setAntreanOffline(offlineQueueService.bacaSemua());
    }, []);

    const setSesiPengguna = useCallback((user: Pengguna, token?: string) => {
        if (token) {
            simpanSesiLokal(token, JSON.stringify(user));
        } else {
            const existingToken = ambilToken() || '';
            if (existingToken) {
                simpanSesiLokal(existingToken, JSON.stringify(user));
            }
        }
        setPengguna(user);
    }, []);

    const muatUlangProfil = useCallback(async () => {
        const token = ambilToken();
        if (!token) {
            setPengguna(null);
            setMemuatAuth(false);
            return;
        }

        const cached = bacaPenggunaLokal<Pengguna>();
        if (cached) {
            setPengguna(cached);
        }

        if (typeof navigator !== 'undefined' && !navigator.onLine) {
            setMemuatAuth(false);
            return;
        }

        try {
            const res = await autentikasiService.profilSaya();
            setPengguna(res.pengguna);
            simpanSesiLokal(token, JSON.stringify(res.pengguna));
        } catch (err: any) {
            if (err?.status === 401) {
                hapusSesiLokal();
                setPengguna(null);
            }
        } finally {
            setMemuatAuth(false);
        }
    }, []);

    const sinkronkanAntrean = useCallback(async () => {
        const hasil = await offlineQueueService.sinkronkanSemua();
        muatUlangAntrean();
        return hasil;
    }, [muatUlangAntrean]);

    const keluar = useCallback(async () => {
        try {
            await autentikasiService.keluar();
        } finally {
            setPengguna(null);
        }
    }, []);

    useEffect(() => {
        muatUlangProfil();
        muatUlangAntrean();
    }, [muatUlangProfil, muatUlangAntrean]);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const onOnline = () => {
            if (pengguna?.peran === 'kader' && offlineQueueService.bacaSemua().length > 0) {
                sinkronkanAntrean();
            }
        };
        window.addEventListener('online', onOnline);
        return () => window.removeEventListener('online', onOnline);
    }, [pengguna, sinkronkanAntrean]);

    return (
        <AuthContext.Provider
            value={{
                pengguna,
                memuatAuth,
                antreanOffline,
                setSesiPengguna,
                muatUlangProfil,
                muatUlangAntrean,
                sinkronkanAntrean,
                keluar,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export function useAuth(): AuthContextValue {
    const ctx = useContext(AuthContext);
    if (!ctx) {
        throw new Error('useAuth harus digunakan di dalam AuthProvider.');
    }
    return ctx;
}
