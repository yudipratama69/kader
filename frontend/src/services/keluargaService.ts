import {
    DaftarKeluargaResponse,
    DataKeluarga,
    KeluargaPayload,
    RingkasanDasborResponse,
} from '@/src/types/pendataan';
import { apiRequest } from './apiClient';

export interface FilterKeluargaParams {
    cari?: string;
    desa_kelurahan?: string;
    rw?: string;
    id_kader?: string | number;
    dari_tanggal?: string;
    sampai_tanggal?: string;
    page?: number;
    per_halaman?: number;
}

function bangunQueryString(params: FilterKeluargaParams = {}): string {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && String(value).trim() !== '') {
            search.set(key, String(value));
        }
    });
    const query = search.toString();
    return query ? `?${query}` : '';
}

async function unduhBlobEndpoint(endpoint: string, namaFileDefault: string): Promise<void> {
    const blob = await apiRequest<Blob>(endpoint, {
        responseType: 'blob',
    });

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = namaFileDefault;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
}

export const keluargaService = {
    async ringkasanDasbor(): Promise<RingkasanDasborResponse> {
        return apiRequest<RingkasanDasborResponse>('/dasbor/ringkasan');
    },

    async daftar(params: FilterKeluargaParams = {}): Promise<DaftarKeluargaResponse> {
        return apiRequest<DaftarKeluargaResponse>(`/keluarga${bangunQueryString(params)}`);
    },

    async detail(id: number | string): Promise<{ data: DataKeluarga }> {
        return apiRequest<{ data: DataKeluarga }>(`/keluarga/${id}`);
    },

    async simpan(payload: KeluargaPayload): Promise<{ pesan: string; data: DataKeluarga }> {
        return apiRequest<{ pesan: string; data: DataKeluarga }>('/keluarga', {
            method: 'POST',
            body: JSON.stringify(payload),
        });
    },

    async perbarui(id: number | string, payload: KeluargaPayload): Promise<{ pesan: string; data: DataKeluarga }> {
        return apiRequest<{ pesan: string; data: DataKeluarga }>(`/keluarga/${id}`, {
            method: 'PUT',
            body: JSON.stringify(payload),
        });
    },

    async hapus(id: number | string): Promise<{ pesan: string }> {
        return apiRequest<{ pesan: string }>(`/keluarga/${id}`, {
            method: 'DELETE',
        });
    },

    async eksporExcel(params: FilterKeluargaParams = {}): Promise<void> {
        const tgl = new Date().toISOString().slice(0, 10);
        await unduhBlobEndpoint(
            `/keluarga/ekspor-excel${bangunQueryString(params)}`,
            `laporan-keluarga-per-desa-${tgl}.xlsx`
        );
    },
};
