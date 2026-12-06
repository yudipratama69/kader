import React, { useEffect, useRef, useState } from 'react';
import { PeranPengguna } from '@/src/types/pendataan';

interface ProfilGoogle {
    nama_lengkap: string;
    email: string;
    foto_profil: string | null;
}

interface LengkapiPeranModalProps {
    open: boolean;
    profilGoogle: ProfilGoogle | null;
    sedangMemproses: boolean;
    errorPesan?: string | null;
    onSubmit: (peran: PeranPengguna, wilayahTugas: string, noHp: string) => void;
    onClose: () => void;
}

const LengkapiPeranModal: React.FC<LengkapiPeranModalProps> = ({
    open,
    profilGoogle,
    sedangMemproses,
    errorPesan,
    onSubmit,
    onClose,
}) => {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const [peran, setPeran] = useState<PeranPengguna>('kader');
    const [wilayahTugas, setWilayahTugas] = useState('');
    const [noHp, setNoHp] = useState('');

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (open && !dialog.open) {
            dialog.showModal();
        } else if (!open && dialog.open) {
            dialog.close();
        }
    }, [open]);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const handleClose = () => {
            dialog.returnValue = '';
            onClose();
        };
        dialog.addEventListener('close', handleClose);
        return () => dialog.removeEventListener('close', handleClose);
    }, [onClose]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(peran, wilayahTugas, noHp);
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="lengkapi-peran-title"
            className="w-[min(94vw,480px)] rounded-2xl border border-white-light bg-white p-6 text-black shadow-2xl dark:border-[#1b2e4b] dark:bg-[#0e1726] dark:text-white"
        >
            <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                    <h1 id="lengkapi-peran-title" className="text-xl font-extrabold">
                        Pilih Peran Akun Anda
                    </h1>
                    <p className="mt-1 text-sm text-white-dark">
                        Email perangkat terdeteksi: <strong className="text-black dark:text-white">{profilGoogle?.email}</strong>
                    </p>
                </div>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Tutup dialog"
                    className="flex h-9 w-9 items-center justify-center rounded-full text-white-dark hover:bg-gray-100 dark:hover:bg-[#1b2e4b]"
                >
                    ✕
                </button>
            </div>

            {errorPesan && (
                <div role="alert" className="mb-4 rounded-lg border border-danger/30 bg-danger-light px-3 py-2 text-sm text-danger">
                    {errorPesan}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <fieldset>
                    <legend className="mb-2 text-sm font-bold">Daftar Sebagai:</legend>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <label
                            className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition ${
                                peran === 'kader'
                                    ? 'border-primary bg-primary-light/60 dark:bg-primary/15'
                                    : 'border-white-light dark:border-[#1b2e4b]'
                            }`}
                        >
                            <input
                                type="radio"
                                name="google_peran"
                                value="kader"
                                checked={peran === 'kader'}
                                onChange={() => setPeran('kader')}
                                className="form-radio mt-1"
                            />
                            <div>
                                <span className="block font-bold">Kader</span>
                                <span className="block text-xs text-white-dark">Input data keluarga di lapangan</span>
                            </div>
                        </label>

                        <label
                            className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition ${
                                peran === 'petugas_puskesmas'
                                    ? 'border-primary bg-primary-light/60 dark:bg-primary/15'
                                    : 'border-white-light dark:border-[#1b2e4b]'
                            }`}
                        >
                            <input
                                type="radio"
                                name="google_peran"
                                value="petugas_puskesmas"
                                checked={peran === 'petugas_puskesmas'}
                                onChange={() => setPeran('petugas_puskesmas')}
                                className="form-radio mt-1"
                            />
                            <div>
                                <span className="block font-bold">Petugas Puskesmas</span>
                                <span className="block text-xs text-white-dark">Rekap &amp; ekspor data kader</span>
                            </div>
                        </label>
                    </div>
                </fieldset>

                <div>
                    <label htmlFor="google-wilayah" className="mb-1 block text-sm font-bold">
                        {peran === 'kader' ? 'Posyandu / RW / Desa Tugas' : 'Nama Puskesmas / Wilayah'}
                    </label>
                    <input
                        id="google-wilayah"
                        type="text"
                        value={wilayahTugas}
                        onChange={(e) => setWilayahTugas(e.target.value)}
                        placeholder={peran === 'kader' ? 'Contoh: Posyandu Melati RW 03' : 'Contoh: Puskesmas Sukamaju'}
                        className="form-input"
                        required
                    />
                </div>

                <div>
                    <label htmlFor="google-hp" className="mb-1 block text-sm font-bold">
                        Nomor HP / WhatsApp (Opsional)
                    </label>
                    <input
                        id="google-hp"
                        type="tel"
                        autoComplete="tel"
                        value={noHp}
                        onChange={(e) => setNoHp(e.target.value)}
                        placeholder="Contoh: 081234567890"
                        className="form-input"
                    />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={onClose} disabled={sedangMemproses} className="btn btn-outline-dark">
                        Batal
                    </button>
                    <button type="submit" disabled={sedangMemproses} className="btn btn-primary">
                        {sedangMemproses ? 'Menyimpan...' : 'Selesaikan Pendaftaran'}
                    </button>
                </div>
            </form>
        </dialog>
    );
};

export default LengkapiPeranModal;
