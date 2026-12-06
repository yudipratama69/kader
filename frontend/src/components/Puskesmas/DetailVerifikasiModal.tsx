import React, { useEffect, useRef } from 'react';
import { DataKeluarga } from '@/src/types/pendataan';
import {
    formatTanggalIndonesia,
    hitungUsiaLengkap,
    LABEL_HUBUNGAN,
    LABEL_JKN,
} from '@/src/utils/labelPendataan';
import RingkasanKuesionerSmd from '@/src/components/Common/RingkasanKuesionerSmd';

interface DetailVerifikasiModalProps {
    keluarga: DataKeluarga | null;
    open: boolean;
    onClose: () => void;
}

const DetailVerifikasiModal: React.FC<DetailVerifikasiModalProps> = ({
    keluarga,
    open,
    onClose,
}) => {
    const dialogRef = useRef<HTMLDialogElement>(null);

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

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="modal-detail-keluarga-title"
            className="max-h-[90dvh] w-[min(96vw,860px)] overflow-y-auto rounded-2xl border border-white-light bg-white p-5 text-black shadow-2xl dark:border-[#1b2e4b] dark:bg-[#0e1726] dark:text-white sm:p-6"
        >
            {keluarga && (
                <div className="space-y-5">
                    <div className="flex items-start justify-between gap-3 border-b border-white-light pb-3 dark:border-[#1b2e4b]">
                        <div>
                            <span className="font-mono text-xs font-bold text-primary">
                                KK: {keluarga.nomor_kk} {keluarga.no_urut ? `• No. Urut: ${keluarga.no_urut}` : ''}
                            </span>
                            <h1 id="modal-detail-keluarga-title" className="text-xl font-extrabold">
                                {keluarga.nama_kepala_keluarga}
                            </h1>
                            <p className="text-xs text-white-dark">
                                Didata oleh <strong>{keluarga.kader?.nama_lengkap || '-'}</strong> ({keluarga.kader?.wilayah_tugas || '-'}) pada{' '}
                                {formatTanggalIndonesia(keluarga.tanggal_pendataan)}
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Tutup modal detail keluarga"
                                className="flex h-9 w-9 items-center justify-center rounded-full text-white-dark hover:bg-gray-100 dark:hover:bg-[#1b2e4b]"
                            >
                                ✕
                            </button>
                        </div>
                    </div>

                    {/* Alamat & Identitas */}
                    <div className="rounded-xl border border-white-light p-3.5 text-sm dark:border-[#1b2e4b]">
                        <h2 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-primary">Identitas Kepala Keluarga &amp; Alamat</h2>
                        <div className="grid grid-cols-1 gap-1.5 text-xs text-white-dark sm:grid-cols-2">
                            <p className="sm:col-span-2">
                                <strong>Posyandu:</strong> {keluarga.nama_posyandu || '-'}
                            </p>
                            <p>
                                <strong>Tgl Lahir / Umur:</strong>{' '}
                                {keluarga.tanggal_lahir_kepala ? formatTanggalIndonesia(keluarga.tanggal_lahir_kepala) : '-'} (
                                {keluarga.umur_kepala ?? '-'} tahun)
                            </p>
                            <p>
                                <strong>Jenis Kelamin / Agama:</strong>{' '}
                                {keluarga.jenis_kelamin_kepala === 'L'
                                    ? 'Laki-laki'
                                    : keluarga.jenis_kelamin_kepala === 'P'
                                    ? 'Perempuan'
                                    : '-'}{' '}
                                • {keluarga.agama_kepala || '-'}
                            </p>
                            <p>
                                <strong>Pendidikan / Pekerjaan:</strong> {keluarga.pendidikan_kepala || '-'} • {keluarga.pekerjaan_kepala || '-'}
                            </p>
                            <p>
                                <strong>No. HP / Email:</strong> {keluarga.no_hp_keluarga || '-'} • {keluarga.email_kepala || '-'}
                            </p>
                        </div>
                        <p className="mt-2 font-semibold">
                            {keluarga.alamat_lengkap}, RT {keluarga.rt}/RW {keluarga.rw}
                            {keluarga.dusun_lingkungan ? `, ${keluarga.dusun_lingkungan}` : ''}, Desa/Kel. {keluarga.desa_kelurahan}, Kec.{' '}
                            {keluarga.kecamatan}
                            {keluarga.kabupaten_kota ? `, ${keluarga.kabupaten_kota}` : ''}
                        </p>
                        <p className="mt-1.5 text-xs text-white-dark">
                            <strong>Kepemilikan JKN / BPJS:</strong> {LABEL_JKN[keluarga.kepemilikan_jkn]}
                            {keluarga.kepemilikan_jkn !== 'belum_terdaftar' && keluarga.nomor_bpjs_kepala
                                ? ` • No. BPJS KK: ${keluarga.nomor_bpjs_kepala}`
                                : ''}
                        </p>
                        {keluarga.catatan_kader && (
                            <p className="mt-2 rounded bg-primary-light/50 p-2 text-xs dark:bg-primary/10">
                                <strong>Catatan Kader:</strong> {keluarga.catatan_kader}
                            </p>
                        )}
                    </div>

                    {/* Daftar Anggota Keluarga */}
                    <div>
                        <h2 className="mb-2 text-sm font-extrabold">Anggota Keluarga ({keluarga.anggota?.length || 0} Jiwa)</h2>
                        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                            {keluarga.anggota?.map((a, i) => (
                                <div key={a.id ?? i} className="rounded-xl border border-white-light p-3 text-xs dark:border-[#1b2e4b]">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div>
                                            <span className="text-sm font-extrabold">{a.nama_lengkap}</span>{' '}
                                            <span className="text-white-dark">
                                                ({LABEL_HUBUNGAN[a.hubungan_keluarga]} • {a.jenis_kelamin === 'L' ? 'L' : 'P'})
                                            </span>
                                        </div>
                                        <div className="flex flex-wrap gap-1">
                                            {a.status_balita && <span className="badge bg-info-light text-info">Balita</span>}
                                            {a.status_hamil && <span className="badge bg-secondary-light text-secondary">Bumil</span>}
                                            {a.status_lansia && <span className="badge bg-warning-light text-[#8a5300]">Lansia</span>}
                                            {a.kepemilikan_bpjs && <span className="badge bg-success-light text-success">BPJS</span>}
                                        </div>
                                    </div>
                                    <p className="mt-1 text-white-dark">
                                        NIK: <span className="font-mono">{a.nik || '-'}</span> • Umur:{' '}
                                        {a.usia_lengkap || hitungUsiaLengkap(a.tanggal_lahir)?.teks || `${a.usia_tahun ?? '-'} th`} • Agama:{' '}
                                        {a.agama || '-'} • Pendidikan: {a.pendidikan_terakhir || '-'}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Kuesioner SMD A-G */}
                    <div>
                        <h2 className="mb-2 text-sm font-extrabold">Hasil Kuesioner Survey Mawas Diri (Poin A–G)</h2>
                        <RingkasanKuesionerSmd smd={keluarga.kuesioner_smd} />
                    </div>

                    <div className="flex justify-end border-t border-white-light pt-3 dark:border-[#1b2e4b]">
                        <button type="button" onClick={onClose} className="btn btn-outline-dark min-h-[42px] px-5 font-bold">
                            Tutup
                        </button>
                    </div>
                </div>
            )}
        </dialog>
    );
};

export default DetailVerifikasiModal;
