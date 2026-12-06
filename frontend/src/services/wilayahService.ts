import { DAFTAR_KABUPATEN_INDONESIA } from '@/src/data/daftarKabupatenIndonesia';
import { MASTER_WILAYAH_BAWAAN } from '@/src/data/masterWilayahBawaan';
import { MasterWilayahItem, WilayahOpsiItem } from '@/src/types/pendataan';
import { apiRequest } from './apiClient';

const WILAYAH_CACHE_KEY = 'sikader_master_wilayah_v2';
const KABUPATEN_CACHE_KEY = 'sikader_kabupaten_id_v1';

const memoriKecamatan = new Map<string, WilayahOpsiItem[]>();
const memoriDesa = new Map<string, WilayahOpsiItem[]>();

export const wilayahService = {
    bacaCacheLokal(): MasterWilayahItem[] {
        if (typeof window === 'undefined') return MASTER_WILAYAH_BAWAAN;
        try {
            const raw = localStorage.getItem(WILAYAH_CACHE_KEY);
            if (!raw) return MASTER_WILAYAH_BAWAAN;
            const parsed = JSON.parse(raw) as MasterWilayahItem[];
            return Array.isArray(parsed) && parsed.length > 0 ? parsed : MASTER_WILAYAH_BAWAAN;
        } catch {
            return MASTER_WILAYAH_BAWAAN;
        }
    },

    async daftar(): Promise<MasterWilayahItem[]> {
        try {
            const res = await apiRequest<{ data: MasterWilayahItem[] }>('/wilayah');
            if (Array.isArray(res.data) && res.data.length > 0) {
                if (typeof window !== 'undefined') {
                    localStorage.setItem(WILAYAH_CACHE_KEY, JSON.stringify(res.data));
                }
                return res.data;
            }
            return this.bacaCacheLokal();
        } catch {
            return this.bacaCacheLokal();
        }
    },

    daftarKabupatenBawaan(): WilayahOpsiItem[] {
        return DAFTAR_KABUPATEN_INDONESIA;
    },

    async kabupaten(): Promise<WilayahOpsiItem[]> {
        if (typeof window !== 'undefined') {
            try {
                const cached = localStorage.getItem(KABUPATEN_CACHE_KEY);
                if (cached) {
                    const parsed = JSON.parse(cached) as WilayahOpsiItem[];
                    if (Array.isArray(parsed) && parsed.length >= 500) {
                        return parsed;
                    }
                }
            } catch {
                // Abaikan cache korup
            }
        }

        try {
            const res = await apiRequest<{ data: WilayahOpsiItem[] }>('/wilayah/kabupaten');
            if (Array.isArray(res.data) && res.data.length > 0) {
                if (typeof window !== 'undefined') {
                    try {
                        localStorage.setItem(KABUPATEN_CACHE_KEY, JSON.stringify(res.data));
                    } catch {
                        // Abaikan bila kuota storage penuh
                    }
                }
                return res.data;
            }
        } catch {
            // Fallback ke bundle 514 kabupaten/kota Indonesia
        }
        return DAFTAR_KABUPATEN_INDONESIA;
    },

    async kecamatan(params: { kode_kabupaten?: string; kabupaten_kota?: string }): Promise<WilayahOpsiItem[]> {
        const key = `${params.kode_kabupaten || ''}|${params.kabupaten_kota || ''}`;
        if (!params.kode_kabupaten && !params.kabupaten_kota) return [];
        if (memoriKecamatan.has(key)) return memoriKecamatan.get(key) || [];

        try {
            const q = new URLSearchParams();
            if (params.kode_kabupaten) q.set('kode_kabupaten', params.kode_kabupaten);
            if (params.kabupaten_kota) q.set('kabupaten_kota', params.kabupaten_kota);
            const res = await apiRequest<{ data: WilayahOpsiItem[] }>(`/wilayah/kecamatan?${q.toString()}`);
            if (Array.isArray(res.data) && res.data.length > 0) {
                memoriKecamatan.set(key, res.data);
                return res.data;
            }
        } catch {
            // Fallback ke data lokal saat offline
        }

        const kabLower = (params.kabupaten_kota || '').toLowerCase();
        const lokal = Array.from(
            new Set(
                MASTER_WILAYAH_BAWAAN.filter((w) => w.kabupaten_kota.toLowerCase() === kabLower).map(
                    (w) => w.kecamatan
                )
            )
        ).map((nama) => ({ nama, kabupaten_kota: params.kabupaten_kota }));
        return lokal;
    },

    async desa(params: {
        kode_kecamatan?: string;
        kabupaten_kota?: string;
        kecamatan?: string;
    }): Promise<WilayahOpsiItem[]> {
        const key = `${params.kode_kecamatan || ''}|${params.kabupaten_kota || ''}|${params.kecamatan || ''}`;
        if (!params.kode_kecamatan && (!params.kabupaten_kota || !params.kecamatan)) return [];
        if (memoriDesa.has(key)) return memoriDesa.get(key) || [];

        try {
            const q = new URLSearchParams();
            if (params.kode_kecamatan) q.set('kode_kecamatan', params.kode_kecamatan);
            if (params.kabupaten_kota) q.set('kabupaten_kota', params.kabupaten_kota);
            if (params.kecamatan) q.set('kecamatan', params.kecamatan);
            const res = await apiRequest<{ data: WilayahOpsiItem[] }>(`/wilayah/desa?${q.toString()}`);
            if (Array.isArray(res.data) && res.data.length > 0) {
                memoriDesa.set(key, res.data);
                return res.data;
            }
        } catch {
            // Fallback ke data lokal saat offline
        }

        const kabLower = (params.kabupaten_kota || '').toLowerCase();
        const kecLower = (params.kecamatan || '').toLowerCase();
        return Array.from(
            new Set(
                MASTER_WILAYAH_BAWAAN.filter(
                    (w) => w.kabupaten_kota.toLowerCase() === kabLower && w.kecamatan.toLowerCase() === kecLower
                ).map((w) => w.desa_kelurahan)
            )
        ).map((nama) => ({ nama, kecamatan: params.kecamatan, kabupaten_kota: params.kabupaten_kota }));
    },

    async dusun(params: {
        kabupaten_kota?: string;
        kecamatan?: string;
        desa_kelurahan?: string;
    }): Promise<WilayahOpsiItem[]> {
        if (!params.kabupaten_kota || !params.kecamatan || !params.desa_kelurahan) return [];

        try {
            const q = new URLSearchParams({
                kabupaten_kota: params.kabupaten_kota,
                kecamatan: params.kecamatan,
                desa_kelurahan: params.desa_kelurahan,
            });
            const res = await apiRequest<{ data: WilayahOpsiItem[] }>(`/wilayah/dusun?${q.toString()}`);
            if (Array.isArray(res.data) && res.data.length > 0) {
                return res.data;
            }
        } catch {
            // Fallback offline
        }

        const kabLower = params.kabupaten_kota.toLowerCase();
        const kecLower = params.kecamatan.toLowerCase();
        const desaLower = params.desa_kelurahan.toLowerCase();
        const cocok = Array.from(
            new Set(
                MASTER_WILAYAH_BAWAAN.filter(
                    (w) =>
                        w.kabupaten_kota.toLowerCase() === kabLower &&
                        w.kecamatan.toLowerCase() === kecLower &&
                        w.desa_kelurahan.toLowerCase() === desaLower
                ).map((w) => w.dusun_lingkungan)
            )
        );

        const daftar =
            cocok.length > 0
                ? cocok
                : [`Dusun ${params.desa_kelurahan}`, 'Dusun Krajan', 'Dusun Tengah', 'Dusun Utara', 'Dusun Selatan'];

        return daftar.map((nama) => ({ nama }));
    },
};
