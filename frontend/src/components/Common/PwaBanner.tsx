import React, { useState } from 'react';
import { useAuth } from '@/src/context/AuthContext';
import { usePwaInstall } from '@/src/hooks/usePwaInstall';

const PwaBanner: React.FC = () => {
    const { pengguna, antreanOffline, sinkronkanAntrean } = useAuth();
    const { bisaInstall, sedangMemasang, statusPesan, modeOffline, pasangAplikasi } = usePwaInstall();
    const [sedangSync, setSedangSync] = useState(false);
    const [pesanSync, setPesanSync] = useState<string | null>(null);

    const handleSync = async () => {
        if (sedangSync) return;
        setSedangSync(true);
        setPesanSync(null);
        try {
            const hasil = await sinkronkanAntrean();
            if (hasil.berhasil > 0 && hasil.gagal === 0) {
                setPesanSync(`${hasil.berhasil} data keluarga offline berhasil dikirim ke server.`);
            } else if (hasil.gagal > 0) {
                setPesanSync(`${hasil.berhasil} terkirim, ${hasil.gagal} data gagal dikirim (cek detail antrean).`);
            }
        } finally {
            setSedangSync(false);
        }
    };

    const tampilkanBanner = modeOffline || antreanOffline.length > 0 || bisaInstall || Boolean(statusPesan) || Boolean(pesanSync);
    if (!tampilkanBanner) return null;

    return (
        <div className="mb-4 space-y-2" role="status" aria-live="polite">
            {modeOffline && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning/40 bg-warning-light px-4 py-3 text-sm text-[#8a5300] dark:bg-warning/15 dark:text-warning">
                    <div className="flex items-center gap-2.5">
                        <span className="inline-block h-2.5 w-2.5 rounded-full bg-warning" aria-hidden="true" />
                        <span>
                            <strong>Mode Offline Aktif.</strong> Input data keluarga tetap dapat disimpan sebagai antrean lokal di HP Anda dan akan dikirim saat sinyal kembali.
                        </span>
                    </div>
                </div>
            )}

            {pengguna?.peran === 'kader' && antreanOffline.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-info/40 bg-info-light px-4 py-3 text-sm text-[#0d5a9e] dark:bg-info/15 dark:text-info">
                    <span>
                        Terdapat <strong>{antreanOffline.length} data keluarga</strong> menunggu sinkronisasi ke Puskesmas.
                    </span>
                    <button
                        type="button"
                        onClick={handleSync}
                        disabled={modeOffline || sedangSync}
                        className="btn btn-info btn-sm min-h-[40px] px-3 text-xs font-bold disabled:opacity-60"
                    >
                        {sedangSync ? 'Menyinkronkan...' : modeOffline ? 'Menunggu Internet' : 'Kirim Sekarang'}
                    </button>
                </div>
            )}

            {bisaInstall && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/30 bg-primary-light px-4 py-2.5 text-sm text-primary dark:bg-primary/15">
                    <span>Pasang aplikasi <strong>SAPA KELUARGA</strong> ke layar utama HP agar lebih cepat dibuka saat pendataan lapangan.</span>
                    <button
                        type="button"
                        onClick={pasangAplikasi}
                        aria-disabled={sedangMemasang ? 'true' : 'false'}
                        className="btn btn-primary btn-sm min-h-[40px] px-3 text-xs font-bold"
                    >
                        {sedangMemasang ? 'Memasang...' : 'Pasang Aplikasi (PWA)'}
                    </button>
                </div>
            )}

            {(statusPesan || pesanSync) && (
                <div className="rounded-lg border border-success/30 bg-success-light px-4 py-2.5 text-sm font-medium text-success dark:bg-success/15">
                    {pesanSync || statusPesan}
                </div>
            )}
        </div>
    );
};

export default PwaBanner;
