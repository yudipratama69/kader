import { AntreanOfflineKeluarga, KeluargaPayload } from '@/src/types/pendataan';
import { keluargaService } from './keluargaService';

const QUEUE_KEY = 'sikader_antrean_offline_v1';

export const offlineQueueService = {
    bacaSemua(): AntreanOfflineKeluarga[] {
        if (typeof window === 'undefined') return [];
        try {
            const raw = localStorage.getItem(QUEUE_KEY);
            return raw ? (JSON.parse(raw) as AntreanOfflineKeluarga[]) : [];
        } catch {
            return [];
        }
    },

    tambah(payload: KeluargaPayload, pesanGagal?: string | null): AntreanOfflineKeluarga {
        const daftar = this.bacaSemua();
        const item: AntreanOfflineKeluarga = {
            id_lokal: `offline-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            dibuat_pada: new Date().toISOString(),
            payload,
            pesan_gagal: pesanGagal ?? null,
        };
        daftar.unshift(item);
        localStorage.setItem(QUEUE_KEY, JSON.stringify(daftar));
        return item;
    },

    hapus(idLokal: string): void {
        if (typeof window === 'undefined') return;
        const sisa = this.bacaSemua().filter((item) => item.id_lokal !== idLokal);
        localStorage.setItem(QUEUE_KEY, JSON.stringify(sisa));
    },

    async sinkronkanSemua(): Promise<{ berhasil: number; gagal: number }> {
        const antrean = this.bacaSemua();
        if (antrean.length === 0) return { berhasil: 0, gagal: 0 };

        let berhasil = 0;
        let gagal = 0;
        const sisa: AntreanOfflineKeluarga[] = [];

        for (const item of antrean) {
            try {
                await keluargaService.simpan(item.payload);
                berhasil += 1;
            } catch (err: any) {
                gagal += 1;
                sisa.push({
                    ...item,
                    pesan_gagal: err?.message || 'Gagal mengirim ke server.',
                });
            }
        }

        localStorage.setItem(QUEUE_KEY, JSON.stringify(sisa));
        return { berhasil, gagal };
    },
};
