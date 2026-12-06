import { Pengguna, PeranPengguna } from '@/src/types/pendataan';
import { apiRequest, hapusSesiLokal, simpanSesiLokal } from './apiClient';

export interface DaftarPayload {
    nama_lengkap: string;
    email: string;
    kata_sandi: string;
    no_hp?: string;
    peran: PeranPengguna;
    wilayah_tugas?: string;
}

export interface MasukPayload {
    email: string;
    kata_sandi: string;
}

export interface MasukGooglePayload {
    id_token: string;
    peran?: PeranPengguna;
    wilayah_tugas?: string;
    no_hp?: string;
}

export interface ResponAutentikasi {
    pesan: string;
    token: string;
    pengguna: Pengguna;
}

export interface ResponGoogle {
    butuh_pilih_peran: boolean;
    pesan: string;
    token?: string;
    pengguna?: Pengguna;
    profil_google?: {
        nama_lengkap: string;
        email: string;
        foto_profil: string | null;
    };
}

export const autentikasiService = {
    async daftar(payload: DaftarPayload): Promise<ResponAutentikasi> {
        const res = await apiRequest<ResponAutentikasi>('/autentikasi/daftar', {
            method: 'POST',
            body: JSON.stringify(payload),
        });
        simpanSesiLokal(res.token, JSON.stringify(res.pengguna));
        return res;
    },

    async masuk(payload: MasukPayload): Promise<ResponAutentikasi> {
        const res = await apiRequest<ResponAutentikasi>('/autentikasi/masuk', {
            method: 'POST',
            body: JSON.stringify(payload),
        });
        simpanSesiLokal(res.token, JSON.stringify(res.pengguna));
        return res;
    },

    async masukGoogle(payload: MasukGooglePayload): Promise<ResponGoogle> {
        const res = await apiRequest<ResponGoogle>('/autentikasi/google', {
            method: 'POST',
            body: JSON.stringify(payload),
        });
        if (!res.butuh_pilih_peran && res.token && res.pengguna) {
            simpanSesiLokal(res.token, JSON.stringify(res.pengguna));
        }
        return res;
    },

    async profilSaya(): Promise<{ pengguna: Pengguna }> {
        return apiRequest<{ pengguna: Pengguna }>('/autentikasi/saya');
    },

    async perbaruiProfil(payload: { nama_lengkap: string; no_hp?: string; wilayah_tugas?: string }): Promise<{ pesan: string; pengguna: Pengguna }> {
        const res = await apiRequest<{ pesan: string; pengguna: Pengguna }>('/autentikasi/profil', {
            method: 'PUT',
            body: JSON.stringify(payload),
        });
        const token = localStorage.getItem('sikader_token') || '';
        if (token) {
            simpanSesiLokal(token, JSON.stringify(res.pengguna));
        }
        return res;
    },

    async keluar(): Promise<void> {
        try {
            await apiRequest('/autentikasi/keluar', { method: 'POST' });
        } finally {
            hapusSesiLokal();
        }
    },
};
