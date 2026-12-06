import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useDispatch } from 'react-redux';
import { setPageTitle } from '@/store/themeConfigSlice';
import { useAuth } from '@/src/context/AuthContext';
import { keluargaService } from '@/src/services/keluargaService';
import { DataKeluarga } from '@/src/types/pendataan';
import {
    formatTanggalIndonesia,
    hitungUsiaLengkap,
    LABEL_HUBUNGAN,
    LABEL_JKN,
} from '@/src/utils/labelPendataan';
import RingkasanKuesionerSmd from '@/src/components/Common/RingkasanKuesionerSmd';

const DetailKeluargaPuskesmasPage = () => {
    const dispatch = useDispatch();
    const router = useRouter();
    const { id } = router.query;
    const { pengguna, memuatAuth } = useAuth();

    const [keluarga, setKeluarga] = useState<DataKeluarga | null>(null);
    const [sedangMemuat, setSedangMemuat] = useState(true);
    const [pesanError, setPesanError] = useState<string | null>(null);

    useEffect(() => {
        dispatch(setPageTitle('Detail Data Keluarga'));
    }, [dispatch]);

    useEffect(() => {
        if (memuatAuth) return;
        if (!pengguna) {
            router.replace('/masuk');
        } else if (pengguna.peran !== 'petugas_puskesmas') {
            router.replace('/kader');
        }
    }, [memuatAuth, pengguna, router]);

    useEffect(() => {
        if (!id || !pengguna || pengguna.peran !== 'petugas_puskesmas') return;
        setSedangMemuat(true);
        keluargaService
            .detail(String(id))
            .then((res) => {
                setKeluarga(res.data);
            })
            .catch((err: any) => setPesanError(err?.message || 'Data keluarga tidak ditemukan.'))
            .finally(() => setSedangMemuat(false));
    }, [id, pengguna]);

    if (memuatAuth || !pengguna || pengguna.peran !== 'petugas_puskesmas') {
        return null;
    }

    return (
        <div className="mx-auto max-w-5xl space-y-5">
            <div>
                <Link href="/puskesmas" className="text-sm font-bold text-primary hover:underline">
                    ← Kembali ke Daftar Data Keluarga
                </Link>
                <h1 className="mt-1 text-2xl font-extrabold text-black dark:text-white">Detail Data Keluarga</h1>
            </div>

            {sedangMemuat ? (
                <div className="panel p-8 text-center text-sm text-white-dark">Memuat detail keluarga...</div>
            ) : !keluarga ? (
                <div className="panel p-6 text-center text-danger">{pesanError || 'Data tidak ditemukan.'}</div>
            ) : (
                <>
                    {pesanError && (
                        <div role="alert" className="rounded-lg border border-danger/30 bg-danger-light px-4 py-3 text-sm font-bold text-danger">
                            {pesanError}
                        </div>
                    )}

                    <div className="panel p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white-light pb-4 dark:border-[#1b2e4b]">
                            <div>
                                <span className="font-mono text-xs font-bold text-primary">
                                    Nomor KK: {keluarga.nomor_kk} {keluarga.no_urut ? `• No. Urut: ${keluarga.no_urut}` : ''}
                                </span>
                                <h2 className="text-xl font-extrabold">{keluarga.nama_kepala_keluarga}</h2>
                                <p className="text-xs text-white-dark">
                                    Didata oleh <strong>{keluarga.kader?.nama_lengkap}</strong> ({keluarga.kader?.wilayah_tugas || '-'}) •{' '}
                                    {formatTanggalIndonesia(keluarga.tanggal_pendataan)}
                                </p>
                            </div>
                        </div>

                        <div className="mt-4 space-y-2 text-sm">
                            <h3 className="text-xs font-extrabold uppercase text-primary">Identitas Kepala Keluarga, Alamat &amp; Jaminan Kesehatan</h3>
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
                                    <strong>JK / Agama:</strong>{' '}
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
                            <p className="font-semibold">
                                {keluarga.alamat_lengkap}, RT {keluarga.rt}/RW {keluarga.rw}
                                {keluarga.dusun_lingkungan ? `, ${keluarga.dusun_lingkungan}` : ''} — Desa/Kel. {keluarga.desa_kelurahan}, Kec.{' '}
                                {keluarga.kecamatan}
                                {keluarga.kabupaten_kota ? `, ${keluarga.kabupaten_kota}` : ''}
                            </p>
                            <p className="text-white-dark">
                                <strong>Kepemilikan JKN / BPJS:</strong> {LABEL_JKN[keluarga.kepemilikan_jkn]}
                                {keluarga.kepemilikan_jkn !== 'belum_terdaftar' && keluarga.nomor_bpjs_kepala
                                    ? ` • No. BPJS KK: ${keluarga.nomor_bpjs_kepala}`
                                    : ''}
                            </p>
                            {keluarga.catatan_kader && (
                                <p className="mt-2 rounded-lg bg-primary-light/50 p-2.5 text-xs dark:bg-primary/10">
                                    <strong>Catatan Kader:</strong> {keluarga.catatan_kader}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="panel p-5">
                        <h3 className="mb-3 text-base font-extrabold">Anggota Keluarga ({keluarga.anggota?.length || 0} Orang)</h3>
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            {keluarga.anggota?.map((a, idx) => (
                                <div key={a.id ?? idx} className="rounded-xl border border-white-light p-3.5 text-sm dark:border-[#1b2e4b]">
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <span className="font-extrabold">{a.nama_lengkap}</span>
                                            <span className="block text-xs text-white-dark">
                                                {LABEL_HUBUNGAN[a.hubungan_keluarga]} • {a.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'} • Agama:{' '}
                                                {a.agama || '-'}
                                            </span>
                                        </div>
                                        <span className="text-right text-xs font-bold text-primary">
                                            {a.usia_lengkap || hitungUsiaLengkap(a.tanggal_lahir)?.teks || `${a.usia_tahun ?? '-'} th`}
                                        </span>
                                    </div>
                                    <p className="mt-2 font-mono text-xs text-white-dark">NIK: {a.nik || '-'}</p>
                                    <p className="text-xs text-white-dark">
                                        Pendidikan: {a.pendidikan_terakhir || '-'} • Pekerjaan: {a.pekerjaan || '-'}
                                    </p>
                                    <p className="text-xs text-white-dark">
                                        BPJS: {a.kepemilikan_bpjs ? `Ya (${a.nomor_bpjs || '-'})` : 'Tidak'} • Gol. Darah: {a.golongan_darah}
                                    </p>
                                    <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
                                        {a.status_balita && <span className="badge bg-info-light text-info">Balita</span>}
                                        {a.status_hamil && <span className="badge bg-secondary-light text-secondary">Ibu Hamil</span>}
                                        {a.status_lansia && <span className="badge bg-warning-light text-[#8a5300]">Lansia</span>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="panel p-5">
                        <h3 className="mb-3 text-base font-extrabold">Hasil Kuesioner Survey Mawas Diri (Poin A–G)</h3>
                        <RingkasanKuesionerSmd smd={keluarga.kuesioner_smd} />
                    </div>
                </>
            )}
        </div>
    );
};

export default DetailKeluargaPuskesmasPage;
