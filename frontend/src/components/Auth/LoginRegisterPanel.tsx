import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/src/context/AuthContext';
import { autentikasiService } from '@/src/services/autentikasiService';
import { PeranPengguna } from '@/src/types/pendataan';
import LengkapiPeranModal from './LengkapiPeranModal';

declare global {
    interface Window {
        google?: {
            accounts?: {
                id?: {
                    initialize: (config: any) => void;
                    renderButton: (el: HTMLElement, options: any) => void;
                    prompt: () => void;
                };
            };
        };
    }
}

interface LoginRegisterPanelProps {
    modeAwal?: 'masuk' | 'daftar';
}

const LoginRegisterPanel: React.FC<LoginRegisterPanelProps> = ({ modeAwal = 'masuk' }) => {
    const router = useRouter();
    const { setSesiPengguna } = useAuth();

    const [tabAktif, setTabAktif] = useState<'masuk' | 'daftar'>(modeAwal);
    const [sedangKirim, setSedangKirim] = useState(false);
    const [pesanError, setPesanError] = useState<string | null>(null);
    const [pesanInfo, setPesanInfo] = useState<string | null>(null);

    // State Login
    const [emailMasuk, setEmailMasuk] = useState('');
    const [sandiMasuk, setSandiMasuk] = useState('');
    const [lihatSandiMasuk, setLihatSandiMasuk] = useState(false);

    // State Register Mandiri
    const [namaLengkap, setNamaLengkap] = useState('');
    const [emailDaftar, setEmailDaftar] = useState('');
    const [noHpDaftar, setNoHpDaftar] = useState('');
    const [peranDaftar, setPeranDaftar] = useState<PeranPengguna>('kader');
    const [wilayahDaftar, setWilayahDaftar] = useState('');
    const [sandiDaftar, setSandiDaftar] = useState('');
    const [lihatSandiDaftar, setLihatSandiDaftar] = useState(false);

    // State Google Login (Email HP)
    const googleButtonRef = useRef<HTMLDivElement>(null);
    const [googleSiap, setGoogleSiap] = useState(false);
    const [pendingGoogleToken, setPendingGoogleToken] = useState<string | null>(null);
    const [profilGoogle, setProfilGoogle] = useState<{ nama_lengkap: string; email: string; foto_profil: string | null } | null>(null);
    const [modalPeranTerbuka, setModalPeranTerbuka] = useState(false);
    const [infoGoogleDialogTerbuka, setInfoGoogleDialogTerbuka] = useState(false);
    const infoGoogleDialogRef = useRef<HTMLDialogElement>(null);

    const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';
    const enableDemoLogin = process.env.NEXT_PUBLIC_ENABLE_DEMO_LOGIN !== 'false';

    const arahkanBerdasarkanPeran = useCallback(
        (peran: PeranPengguna) => {
            if (peran === 'petugas_puskesmas') {
                router.replace('/puskesmas');
            } else {
                router.replace('/kader');
            }
        },
        [router]
    );

    const prosesCredentialGoogle = useCallback(
        async (idToken: string) => {
            setPesanError(null);
            setPesanInfo(null);
            setSedangKirim(true);
            try {
                const res = await autentikasiService.masukGoogle({ id_token: idToken });
                if (res.butuh_pilih_peran) {
                    setPendingGoogleToken(idToken);
                    setProfilGoogle(res.profil_google || null);
                    setModalPeranTerbuka(true);
                } else if (res.pengguna && res.token) {
                    setSesiPengguna(res.pengguna, res.token);
                    arahkanBerdasarkanPeran(res.pengguna.peran);
                }
            } catch (err: any) {
                setPesanError(err?.message || 'Gagal memproses akun Google dari perangkat.');
            } finally {
                setSedangKirim(false);
            }
        },
        [arahkanBerdasarkanPeran, setSesiPengguna]
    );

    useEffect(() => {
        if (!googleClientId || typeof window === 'undefined') return;

        let intervalId: ReturnType<typeof setInterval> | null = null;

        const initGoogle = () => {
            if (!window.google?.accounts?.id || !googleButtonRef.current) return false;
            window.google.accounts.id.initialize({
                client_id: googleClientId,
                callback: (response: { credential?: string }) => {
                    if (response?.credential) {
                        prosesCredentialGoogle(response.credential);
                    }
                },
                auto_select: false,
                use_fedcm_for_prompt: true,
            });
            googleButtonRef.current.innerHTML = '';
            window.google.accounts.id.renderButton(googleButtonRef.current, {
                theme: 'outline',
                size: 'large',
                width: 340,
                text: 'continue_with',
                locale: 'id',
            });
            // Tampilkan One Tap agar email yang sudah login di HP muncul otomatis
            window.google.accounts.id.prompt();
            setGoogleSiap(true);
            return true;
        };

        if (!initGoogle()) {
            intervalId = setInterval(() => {
                if (initGoogle() && intervalId) {
                    clearInterval(intervalId);
                }
            }, 350);
        }

        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, [googleClientId, prosesCredentialGoogle]);

    useEffect(() => {
        const dialog = infoGoogleDialogRef.current;
        if (!dialog) return;
        if (infoGoogleDialogTerbuka && !dialog.open) {
            dialog.showModal();
        } else if (!infoGoogleDialogTerbuka && dialog.open) {
            dialog.close();
        }
    }, [infoGoogleDialogTerbuka]);

    const handleSubmitMasuk = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setPesanError(null);
        setPesanInfo(null);
        setSedangKirim(true);
        try {
            const res = await autentikasiService.masuk({
                email: emailMasuk,
                kata_sandi: sandiMasuk,
            });
            setSesiPengguna(res.pengguna, res.token);
            arahkanBerdasarkanPeran(res.pengguna.peran);
        } catch (err: any) {
            setPesanError(err?.message || 'Email atau kata sandi tidak sesuai.');
        } finally {
            setSedangKirim(false);
        }
    };

    const handleSubmitDaftar = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setPesanError(null);
        setPesanInfo(null);
        setSedangKirim(true);
        try {
            const res = await autentikasiService.daftar({
                nama_lengkap: namaLengkap,
                email: emailDaftar,
                kata_sandi: sandiDaftar,
                no_hp: noHpDaftar,
                peran: peranDaftar,
                wilayah_tugas: wilayahDaftar,
            });
            setSesiPengguna(res.pengguna, res.token);
            arahkanBerdasarkanPeran(res.pengguna.peran);
        } catch (err: any) {
            setPesanError(err?.message || 'Pendaftaran gagal. Mohon periksa kembali data Anda.');
        } finally {
            setSedangKirim(false);
        }
    };

    const handleSelesaikanPeranGoogle = async (peran: PeranPengguna, wilayahTugas: string, noHp: string) => {
        if (!pendingGoogleToken) return;
        setPesanError(null);
        setSedangKirim(true);
        try {
            const res = await autentikasiService.masukGoogle({
                id_token: pendingGoogleToken,
                peran,
                wilayah_tugas: wilayahTugas,
                no_hp: noHp,
            });
            if (res.pengguna && res.token) {
                setModalPeranTerbuka(false);
                setSesiPengguna(res.pengguna, res.token);
                arahkanBerdasarkanPeran(res.pengguna.peran);
            }
        } catch (err: any) {
            setPesanError(err?.message || 'Gagal menyelesaikan pendaftaran akun Google.');
        } finally {
            setSedangKirim(false);
        }
    };

    const handleMasukDemo = async (email: string, kataSandi: string) => {
        setPesanError(null);
        setSedangKirim(true);
        try {
            const res = await autentikasiService.masuk({ email, kata_sandi: kataSandi });
            setSesiPengguna(res.pengguna, res.token);
            arahkanBerdasarkanPeran(res.pengguna.peran);
        } catch (err: any) {
            setPesanError(err?.message || 'Akun demo belum tersedia. Pastikan seeder database sudah dijalankan.');
        } finally {
            setSedangKirim(false);
        }
    };

    return (
        <main className="flex min-h-screen bg-[#fafafa] dark:bg-[#060818]">
            {/* Panel Ilustrasi Desktop (mengikuti template Vristo) */}
            <div className="hidden min-h-screen w-5/12 flex-col items-center justify-center bg-gradient-to-br from-[#4361ee] via-[#364fc7] to-[#00ab55] p-8 text-white lg:flex">
                <div className="mb-6 flex items-center gap-3 self-start">
                    <img
                        src="/icons/icon-192.png"
                        alt="Ikon aplikasi SAPA KELUARGA"
                        width={192}
                        height={192}
                        className="h-12 w-12 rounded-xl shadow-md"
                    />
                    <div>
                        <span className="block text-2xl font-extrabold tracking-tight">SAPA KELUARGA</span>
                        <span className="block text-xs text-white/85">Sistem Aplikasi Pemutakhiran dan Validasi Data Keluarga</span>
                    </div>
                </div>
                <div className="mx-auto mb-6 flex justify-center">
                    <img
                        src="/assets/images/sukamulya.png"
                        alt="Logo UPTD Puskesmas Sukamulya MELESAT"
                        width={500}
                        height={500}
                        {...({ fetchpriority: 'high' } as any)}
                        className="h-56 w-56 rounded-full bg-white object-contain p-2 shadow-2xl ring-4 ring-white/25 xl:h-64 xl:w-64"
                    />
                </div>
                <h2 className="mb-3 text-center text-2xl font-extrabold">Pendataan Keluarga Lebih Cepat &amp; Terintegrasi</h2>
                <p className="max-w-md text-center text-sm leading-relaxed text-white/90">
                    Kader dapat menginput data keluarga langsung dari ponsel (mendukung mode offline PWA), dan Petugas Puskesmas dapat memantau, merekap, serta mengekspor data secara real-time.
                </p>
            </div>

            {/* Area Form Login / Register */}
            <div className="relative flex w-full items-center justify-center bg-[url('/assets/images/map.svg')] bg-cover bg-center p-4 dark:bg-[url('/assets/images/map-dark.svg')] lg:w-7/12 lg:p-8">
                <div className="panel w-full max-w-[500px] rounded-2xl border border-white-light/80 p-5 shadow-xl dark:border-[#1b2e4b] sm:p-8">
                    {/* Header Mobile */}
                    <div className="mb-5 flex items-center gap-3 lg:hidden">
                        <img
                            src="/assets/images/sukamulya.png"
                            alt="Logo UPTD Puskesmas Sukamulya"
                            width={500}
                            height={500}
                            className="h-12 w-12 rounded-full border border-white-light bg-white object-contain p-0.5 shadow-sm"
                        />
                        <div>
                            <h1 className="text-xl font-extrabold text-black dark:text-white">SAPA KELUARGA Puskesmas</h1>
                            <p className="text-xs text-white-dark">UPTD Puskesmas Sukamulya (PWA)</p>
                        </div>
                    </div>

                    <div className="mb-5 hidden lg:block">
                        <h1 className="text-2xl font-extrabold text-black dark:text-white">
                            {tabAktif === 'masuk' ? 'SAPA KELUARGA' : 'Daftar Akun Baru'}
                        </h1>
                        <p className="mt-1 text-sm text-white-dark">
                            {tabAktif === 'masuk'
                                ? 'Sistem Aplikasi Pemutakhiran dan Validasi Data Keluarga'
                                : 'Daftar mandiri sebagai Kader Posyandu atau Petugas Puskesmas.'}
                        </p>
                    </div>

                    {/* Tab Masuk / Daftar Mandiri */}
                    <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl bg-white-light/60 p-1 dark:bg-[#121e32]" role="tablist" aria-label="Pilih mode autentikasi">
                        <button
                            type="button"
                            role="tab"
                            aria-selected={tabAktif === 'masuk'}
                            onClick={() => {
                                setTabAktif('masuk');
                                setPesanError(null);
                            }}
                            className={`min-h-[44px] rounded-lg px-3 text-sm font-bold transition ${
                                tabAktif === 'masuk'
                                    ? 'bg-white text-primary shadow-sm dark:bg-[#0e1726] dark:text-white'
                                    : 'text-[#506690] hover:text-black dark:text-white-dark'
                            }`}
                        >
                            Masuk
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={tabAktif === 'daftar'}
                            onClick={() => {
                                setTabAktif('daftar');
                                setPesanError(null);
                            }}
                            className={`min-h-[44px] rounded-lg px-3 text-sm font-bold transition ${
                                tabAktif === 'daftar'
                                    ? 'bg-white text-primary shadow-sm dark:bg-[#0e1726] dark:text-white'
                                    : 'text-[#506690] hover:text-black dark:text-white-dark'
                            }`}
                        >
                            Daftar Sendiri
                        </button>
                    </div>

                    {pesanError && (
                        <div role="alert" className="mb-4 flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-light px-3.5 py-2.5 text-sm text-danger dark:bg-danger/15">
                            <span aria-hidden="true">⚠</span>
                            <span>{pesanError}</span>
                        </div>
                    )}

                    {pesanInfo && (
                        <div role="status" className="mb-4 rounded-lg border border-info/30 bg-info-light px-3.5 py-2.5 text-sm text-info dark:bg-info/15">
                            {pesanInfo}
                        </div>
                    )}

                    {/* Form Login */}
                    {tabAktif === 'masuk' ? (
                        <form className="space-y-4" onSubmit={handleSubmitMasuk}>
                            <div>
                                <label htmlFor="login-email" className="mb-1 block text-sm font-bold">
                                    Email
                                </label>
                                <span id="login-email-hint" className="mb-1.5 block text-xs text-white-dark">
                                    Ketuk kolom ini untuk memilih email yang tersimpan di HP Anda
                                </span>
                                <input
                                    id="login-email"
                                    name="email"
                                    type="email"
                                    autoComplete="username"
                                    spellCheck={false}
                                    autoCorrect="off"
                                    autoCapitalize="none"
                                    enterKeyHint="next"
                                    aria-describedby="login-email-hint"
                                    value={emailMasuk}
                                    onChange={(e) => setEmailMasuk(e.target.value)}
                                    placeholder="nama@email.com"
                                    className="form-input"
                                    required
                                />
                            </div>

                            <div>
                                <div className="mb-1 flex items-center justify-between">
                                    <label htmlFor="login-password" className="block text-sm font-bold">
                                        Kata Sandi
                                    </label>
                                    <button
                                        type="button"
                                        aria-pressed={lihatSandiMasuk}
                                        onClick={() => setLihatSandiMasuk((prev) => !prev)}
                                        className="text-xs font-bold text-primary hover:underline"
                                    >
                                        {lihatSandiMasuk ? 'Sembunyikan sandi' : 'Lihat sandi'}
                                    </button>
                                </div>
                                <input
                                    id="login-password"
                                    name="kata_sandi"
                                    type={lihatSandiMasuk ? 'text' : 'password'}
                                    autoComplete="current-password"
                                    enterKeyHint="done"
                                    value={sandiMasuk}
                                    onChange={(e) => setSandiMasuk(e.target.value)}
                                    placeholder="Masukkan kata sandi"
                                    className="form-input"
                                    required
                                />
                            </div>

                            <button type="submit" disabled={sedangKirim} className="btn btn-primary min-h-[48px] w-full text-sm font-extrabold">
                                {sedangKirim ? 'Memeriksa Akun...' : 'Masuk ke Aplikasi'}
                            </button>
                        </form>
                    ) : (
                        /* Form Register Mandiri */
                        <form className="space-y-4" onSubmit={handleSubmitDaftar}>
                            <div>
                                <label htmlFor="reg-nama" className="mb-1 block text-sm font-bold">
                                    Nama Lengkap <span className="text-danger">*</span>
                                </label>
                                <input
                                    id="reg-nama"
                                    name="nama_lengkap"
                                    type="text"
                                    autoComplete="name"
                                    enterKeyHint="next"
                                    value={namaLengkap}
                                    onChange={(e) => setNamaLengkap(e.target.value)}
                                    placeholder="Masukkan nama lengkap Anda"
                                    className="form-input"
                                    required
                                />
                            </div>

                            <fieldset>
                                <legend className="mb-1.5 text-sm font-bold">
                                    Pilih Peran <span className="text-danger">*</span>
                                </legend>
                                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                    <label
                                        className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition ${
                                            peranDaftar === 'kader'
                                                ? 'border-primary bg-primary-light/60 dark:bg-primary/15'
                                                : 'border-white-light dark:border-[#1b2e4b]'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="peran"
                                            value="kader"
                                            checked={peranDaftar === 'kader'}
                                            onChange={() => setPeranDaftar('kader')}
                                            className="form-radio mt-1"
                                        />
                                        <div>
                                            <span className="block text-sm font-bold">Kader</span>
                                            <span className="block text-xs text-white-dark">Menu pendataan keluarga</span>
                                        </div>
                                    </label>

                                    <label
                                        className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition ${
                                            peranDaftar === 'petugas_puskesmas'
                                                ? 'border-primary bg-primary-light/60 dark:bg-primary/15'
                                                : 'border-white-light dark:border-[#1b2e4b]'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="peran"
                                            value="petugas_puskesmas"
                                            checked={peranDaftar === 'petugas_puskesmas'}
                                            onChange={() => setPeranDaftar('petugas_puskesmas')}
                                            className="form-radio mt-1"
                                        />
                                        <div>
                                            <span className="block text-sm font-bold">Petugas Puskesmas</span>
                                            <span className="block text-xs text-white-dark">Rekap &amp; ekspor data kader</span>
                                        </div>
                                    </label>
                                </div>
                            </fieldset>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label htmlFor="reg-wilayah" className="mb-1 block text-sm font-bold">
                                        {peranDaftar === 'kader' ? 'Posyandu / RW Tugas' : 'Nama Puskesmas'}
                                    </label>
                                    <input
                                        id="reg-wilayah"
                                        name="wilayah_tugas"
                                        type="text"
                                        enterKeyHint="next"
                                        value={wilayahDaftar}
                                        onChange={(e) => setWilayahDaftar(e.target.value)}
                                        placeholder={peranDaftar === 'kader' ? 'Posyandu Melati RW 03' : 'Puskesmas Sukamaju'}
                                        className="form-input"
                                    />
                                </div>

                                <div>
                                    <label htmlFor="reg-hp" className="mb-1 block text-sm font-bold">
                                        No. HP / WhatsApp
                                    </label>
                                    <input
                                        id="reg-hp"
                                        name="no_hp"
                                        type="tel"
                                        autoComplete="tel"
                                        enterKeyHint="next"
                                        value={noHpDaftar}
                                        onChange={(e) => setNoHpDaftar(e.target.value)}
                                        placeholder="0812xxxxxxxx"
                                        className="form-input"
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="reg-email" className="mb-1 block text-sm font-bold">
                                    Email <span className="text-danger">*</span>
                                </label>
                                <span id="reg-email-hint" className="mb-1.5 block text-xs text-white-dark">
                                    Gunakan email aktif di HP Anda (contoh: nama@gmail.com)
                                </span>
                                <input
                                    id="reg-email"
                                    name="email"
                                    type="email"
                                    autoComplete="username"
                                    spellCheck={false}
                                    autoCorrect="off"
                                    autoCapitalize="none"
                                    enterKeyHint="next"
                                    aria-describedby="reg-email-hint"
                                    value={emailDaftar}
                                    onChange={(e) => setEmailDaftar(e.target.value)}
                                    placeholder="nama@gmail.com"
                                    className="form-input"
                                    required
                                />
                            </div>

                            <div>
                                <div className="mb-1 flex items-center justify-between">
                                    <label htmlFor="reg-sandi" className="block text-sm font-bold">
                                        Kata Sandi <span className="text-danger">*</span>
                                    </label>
                                    <button
                                        type="button"
                                        aria-pressed={lihatSandiDaftar}
                                        onClick={() => setLihatSandiDaftar((prev) => !prev)}
                                        className="text-xs font-bold text-primary hover:underline"
                                    >
                                        {lihatSandiDaftar ? 'Sembunyikan sandi' : 'Lihat sandi'}
                                    </button>
                                </div>
                                <span id="reg-sandi-hint" className="mb-1.5 block text-xs text-white-dark">
                                    Minimal 8 karakter
                                </span>
                                <input
                                    id="reg-sandi"
                                    name="kata_sandi"
                                    type={lihatSandiDaftar ? 'text' : 'password'}
                                    autoComplete="new-password"
                                    minLength={8}
                                    enterKeyHint="done"
                                    aria-describedby="reg-sandi-hint"
                                    value={sandiDaftar}
                                    onChange={(e) => setSandiDaftar(e.target.value)}
                                    placeholder="Buat kata sandi minimal 8 karakter"
                                    className="form-input"
                                    required
                                />
                            </div>

                            <button type="submit" disabled={sedangKirim} className="btn btn-primary min-h-[48px] w-full text-sm font-extrabold">
                                {sedangKirim ? 'Mendaftarkan Akun...' : 'Daftar Akun Sekarang'}
                            </button>
                        </form>
                    )}

                    {/* Pemisah Login Email Google di HP */}
                    <div className="relative my-5 h-5 text-center before:absolute before:inset-0 before:m-auto before:h-[1px] before:w-full before:bg-[#ebedf2] dark:before:bg-[#253b5c]">
                        <div className="relative z-[1] inline-block bg-white px-3 text-xs font-bold uppercase text-white-dark dark:bg-black">
                            atau daftar / masuk cepat dengan email di hp
                        </div>
                    </div>

                    {googleClientId ? (
                        <div className="flex flex-col items-center gap-2">
                            <div ref={googleButtonRef} className="flex min-h-[44px] w-full justify-center" />
                            {!googleSiap && (
                                <p className="text-xs text-white-dark">Memuat pemilih akun Google perangkat...</p>
                            )}
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={() => setInfoGoogleDialogTerbuka(true)}
                            className="btn btn-outline-dark flex min-h-[48px] w-full items-center justify-center gap-2.5 text-sm font-bold"
                        >
                            <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                            </svg>
                            Lanjutkan dengan Email Google di HP
                        </button>
                    )}

                    {/* Shortcut Demo Cepat untuk Pengujian */}
                    {/* {enableDemoLogin && (
                        <div className="mt-5 rounded-xl border border-dashed border-primary/40 bg-primary-light/40 p-3.5 dark:bg-primary/10">
                            <p className="mb-2 text-xs font-bold text-black dark:text-white">
                                Akses Uji Coba Cepat (Sesuai Role):
                            </p>
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                <button
                                    type="button"
                                    disabled={sedangKirim}
                                    onClick={() => handleMasukDemo('kader@posyandu.id', 'Kader123!')}
                                    className="btn btn-sm btn-outline-primary min-h-[42px] text-xs font-bold"
                                >
                                    Masuk sbg Kader
                                </button>
                                <button
                                    type="button"
                                    disabled={sedangKirim}
                                    onClick={() => handleMasukDemo('petugas@puskesmas.id', 'Puskesmas123!')}
                                    className="btn btn-sm btn-outline-success min-h-[42px] text-xs font-bold"
                                >
                                    Masuk sbg Petugas Puskesmas
                                </button>
                            </div>
                        </div>
                    )} */}
                </div>
            </div>

            {/* Modal Pilih Peran setelah Login Google Email HP */}
            <LengkapiPeranModal
                open={modalPeranTerbuka}
                profilGoogle={profilGoogle}
                sedangMemproses={sedangKirim}
                errorPesan={pesanError}
                onSubmit={handleSelesaikanPeranGoogle}
                onClose={() => setModalPeranTerbuka(false)}
            />

            {/* Modal Panduan Konfigurasi Google Client ID jika belum diisi di .env */}
            <dialog
                ref={infoGoogleDialogRef}
                aria-labelledby="google-setup-title"
                onClose={() => setInfoGoogleDialogTerbuka(false)}
                className="w-[min(92vw,460px)] rounded-2xl border border-white-light bg-white p-6 text-black shadow-2xl dark:border-[#1b2e4b] dark:bg-[#0e1726] dark:text-white"
            >
                <h1 id="google-setup-title" className="mb-2 text-lg font-extrabold">
                    Aktifkan Login Email Google Perangkat
                </h1>
                <p className="mb-3 text-sm text-white-dark">
                    Integrasi akun Google di HP sudah siap di backend (<code>/api/autentikasi/google</code>) dan frontend. Untuk menampilkan pemilih email Google yang login di HP pengguna, isi <code>NEXT_PUBLIC_GOOGLE_CLIENT_ID</code> di <code>frontend/.env.local</code> dan <code>GOOGLE_CLIENT_ID</code> di <code>backend/.env</code>.
                </p>
                <p className="mb-5 text-sm text-white-dark">
                    Sementara itu, Anda tetap bisa menggunakan tab <strong>Daftar Sendiri</strong> (keyboard HP otomatis menyarankan email Anda melalui autofill) atau tombol akses uji coba cepat.
                </p>
                <div className="flex justify-end gap-2">
                    <button
                        type="button"
                        autoFocus
                        onClick={() => {
                            setInfoGoogleDialogTerbuka(false);
                            setTabAktif('daftar');
                        }}
                        className="btn btn-primary min-h-[44px]"
                    >
                        Gunakan Daftar Sendiri
                    </button>
                    <button
                        type="button"
                        onClick={() => setInfoGoogleDialogTerbuka(false)}
                        className="btn btn-outline-dark min-h-[44px]"
                    >
                        Tutup
                    </button>
                </div>
            </dialog>
        </main>
    );
};

export default LoginRegisterPanel;
