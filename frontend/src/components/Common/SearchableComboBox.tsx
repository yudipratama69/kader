import React, { useEffect, useId, useMemo, useRef, useState } from 'react';

export interface ComboOption {
    value: string;
    label: string;
    sublabel?: string;
    kode?: string;
}

interface SearchableComboBoxProps {
    id: string;
    name: string;
    value: string;
    onChange: (nilai: string, opsi?: ComboOption) => void;
    onBlur?: () => void;
    options: ComboOption[];
    placeholder: string;
    searchPlaceholder?: string;
    disabled?: boolean;
    required?: boolean;
    loading?: boolean;
    invalid?: boolean;
    errorId?: string;
    izinkanKetikBebas?: boolean;
    autoComplete?: string;
}

const MAKS_TAMPIL = 600;

const SearchableComboBox: React.FC<SearchableComboBoxProps> = ({
    id,
    name,
    value,
    onChange,
    onBlur,
    options,
    placeholder,
    searchPlaceholder,
    disabled = false,
    required = false,
    loading = false,
    invalid = false,
    errorId,
    izinkanKetikBebas = false,
    autoComplete,
}) => {
    const listboxId = useId();
    const wrapperRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLUListElement>(null);

    const [terbuka, setTerbuka] = useState(false);
    const [sedangMengetik, setSedangMengetik] = useState(false);
    const [kataCari, setKataCari] = useState('');
    const [indeksAktif, setIndeksAktif] = useState(-1);
    const [bukaKeAtas, setBukaKeAtas] = useState(false);

    const opsiTersaring = useMemo(() => {
        const q = sedangMengetik ? kataCari.trim().toLowerCase() : '';
        if (!q) {
            return options.slice(0, MAKS_TAMPIL);
        }
        const token = q.split(/\s+/).filter(Boolean);
        return options
            .filter((o) => {
                const teks = `${o.label} ${o.sublabel || ''}`.toLowerCase();
                return token.every((t) => teks.includes(t));
            })
            .slice(0, MAKS_TAMPIL);
    }, [options, sedangMengetik, kataCari]);

    const totalCocok = useMemo(() => {
        const q = sedangMengetik ? kataCari.trim().toLowerCase() : '';
        if (!q) return options.length;
        const token = q.split(/\s+/).filter(Boolean);
        return options.filter((o) => {
            const teks = `${o.label} ${o.sublabel || ''}`.toLowerCase();
            return token.every((t) => teks.includes(t));
        }).length;
    }, [options, sedangMengetik, kataCari]);

    const perbaruiArahPopup = () => {
        if (!wrapperRef.current || typeof window === 'undefined') return;
        const rect = wrapperRef.current.getBoundingClientRect();
        const ruangBawah = window.innerHeight - rect.bottom;
        const ruangAtas = rect.top;
        setBukaKeAtas(ruangBawah < 260 && ruangAtas > 260);
    };

    const bukaDropdown = (resetFilter: boolean) => {
        if (disabled) return;
        perbaruiArahPopup();
        setTerbuka(true);
        if (resetFilter) {
            setSedangMengetik(false);
            setKataCari('');
        }
        setIndeksAktif(-1);
    };

    const tutupDropdown = () => {
        setTerbuka(false);
        setSedangMengetik(false);
        setKataCari('');
        setIndeksAktif(-1);
    };

    const pilihOpsi = (opsi: ComboOption) => {
        onChange(opsi.value, opsi);
        tutupDropdown();
    };

    useEffect(() => {
        if (!terbuka) return;
        const handleOutside = (ev: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(ev.target as Node)) {
                if (izinkanKetikBebas && sedangMengetik && kataCari.trim() !== '') {
                    onChange(kataCari.trim());
                }
                tutupDropdown();
                onBlur?.();
            }
        };
        document.addEventListener('mousedown', handleOutside);
        return () => document.removeEventListener('mousedown', handleOutside);
    }, [terbuka, izinkanKetikBebas, sedangMengetik, kataCari, onChange, onBlur]);

    useEffect(() => {
        if (!terbuka || indeksAktif < 0 || !listRef.current) return;
        const target = listRef.current.querySelector(`[data-idx="${indeksAktif}"]`) as HTMLElement | null;
        target?.scrollIntoView({ block: 'nearest' });
    }, [terbuka, indeksAktif]);

    const nilaiTampil = sedangMengetik ? kataCari : value;
    const adaKustom =
        izinkanKetikBebas &&
        sedangMengetik &&
        kataCari.trim() !== '' &&
        !opsiTersaring.some((o) => o.value.toLowerCase() === kataCari.trim().toLowerCase());

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.nativeEvent.isComposing) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (!terbuka) {
                bukaDropdown(true);
                setIndeksAktif(0);
            } else {
                setIndeksAktif((prev) => Math.min(opsiTersaring.length - 1, prev + 1));
            }
            return;
        }

        if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (terbuka) {
                setIndeksAktif((prev) => Math.max(0, prev - 1));
            }
            return;
        }

        if (e.key === 'Enter') {
            if (terbuka) {
                e.preventDefault();
                if (indeksAktif >= 0 && opsiTersaring[indeksAktif]) {
                    pilihOpsi(opsiTersaring[indeksAktif]);
                } else if (adaKustom) {
                    pilihOpsi({ value: kataCari.trim(), label: kataCari.trim() });
                } else if (opsiTersaring.length === 1) {
                    pilihOpsi(opsiTersaring[0]);
                }
            }
            return;
        }

        if (e.key === 'Escape') {
            if (terbuka) {
                e.preventDefault();
                tutupDropdown();
            }
            return;
        }

        if (e.key === 'Tab' && terbuka) {
            if (izinkanKetikBebas && sedangMengetik && kataCari.trim() !== '') {
                onChange(kataCari.trim());
            }
            tutupDropdown();
        }
    };

    return (
        <div
            ref={wrapperRef}
            onBlur={(e) => {
                if (terbuka && !wrapperRef.current?.contains(e.relatedTarget as Node)) {
                    if (izinkanKetikBebas && sedangMengetik && kataCari.trim() !== '') {
                        onChange(kataCari.trim());
                    }
                    tutupDropdown();
                    onBlur?.();
                }
            }}
            className="relative"
        >
            <div className="relative flex items-center">
                <input
                    ref={inputRef}
                    id={id}
                    name={name}
                    type="text"
                    role="combobox"
                    aria-autocomplete="list"
                    aria-expanded={terbuka ? 'true' : 'false'}
                    aria-controls={terbuka ? listboxId : undefined}
                    aria-activedescendant={terbuka && indeksAktif >= 0 ? `${id}-opt-${indeksAktif}` : undefined}
                    aria-invalid={invalid ? 'true' : 'false'}
                    aria-describedby={invalid && errorId ? errorId : undefined}
                    autoComplete={autoComplete || 'off'}
                    autoCapitalize="none"
                    spellCheck={false}
                    disabled={disabled}
                    required={required}
                    value={nilaiTampil}
                    placeholder={terbuka && searchPlaceholder ? searchPlaceholder : placeholder}
                    onFocus={() => {
                        if (!terbuka) bukaDropdown(false);
                    }}
                    onClick={() => {
                        if (!terbuka) bukaDropdown(true);
                    }}
                    onChange={(e) => {
                        const val = e.target.value;
                        if (!terbuka) bukaDropdown(false);
                        setSedangMengetik(true);
                        setKataCari(val);
                        setIndeksAktif(0);
                        if (izinkanKetikBebas && val === '') {
                            onChange('');
                        }
                    }}
                    onKeyDown={handleKeyDown}
                    onBlur={() => {
                        if (!terbuka) {
                            onBlur?.();
                        }
                    }}
                    className={`form-input pr-16 disabled:cursor-not-allowed disabled:bg-gray-100 dark:disabled:bg-[#0e1726] ${
                        invalid ? 'user-invalid-fallback border-danger' : ''
                    }`}
                />

                <div className="absolute right-1.5 flex items-center gap-0.5">
                    {(value || (sedangMengetik && kataCari)) && !disabled && (
                        <button
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                                onChange('');
                                setSedangMengetik(true);
                                setKataCari('');
                                setIndeksAktif(-1);
                                bukaDropdown(false);
                                inputRef.current?.focus();
                            }}
                            aria-label={`Hapus pilihan ${name}`}
                            className="flex h-8 w-8 items-center justify-center rounded text-xs text-white-dark hover:bg-gray-100 hover:text-danger dark:hover:bg-[#1b2e4b]"
                        >
                            ✕
                        </button>
                    )}
                    <button
                        type="button"
                        disabled={disabled}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                            if (terbuka) {
                                tutupDropdown();
                            } else {
                                inputRef.current?.focus();
                                bukaDropdown(true);
                            }
                        }}
                        aria-label={terbuka ? `Tutup daftar ${name}` : `Buka daftar ${name}`}
                        className="flex h-8 w-8 items-center justify-center rounded text-xs text-[#506690] hover:bg-gray-100 dark:text-white-dark dark:hover:bg-[#1b2e4b]"
                    >
                        {loading ? '⋯' : terbuka ? '▲' : '▼'}
                    </button>
                </div>
            </div>

            {terbuka && !disabled && (
                <div
                    className={`absolute left-0 right-0 z-30 overflow-hidden rounded-xl border border-white-light bg-white shadow-xl dark:border-[#1b2e4b] dark:bg-[#0e1726] ${
                        bukaKeAtas ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
                    }`}
                >
                    <ul
                        ref={listRef}
                        id={listboxId}
                        role="listbox"
                        aria-label={`Pilihan ${name}`}
                        className="max-h-60 divide-y divide-white-light/60 overflow-y-auto overscroll-contain p-1 text-sm dark:divide-[#1b2e4b]"
                    >
                        {loading ? (
                            <li className="px-3 py-3 text-center text-xs text-white-dark">Memuat data wilayah...</li>
                        ) : opsiTersaring.length === 0 && !adaKustom ? (
                            <li className="px-3 py-3 text-center text-xs text-white-dark">
                                Tidak ditemukan hasil cocok{sedangMengetik && kataCari ? ` untuk "${kataCari}"` : ''}.
                            </li>
                        ) : (
                            opsiTersaring.map((opsi, idx) => {
                                const terpilih = opsi.value.toLowerCase() === value.toLowerCase();
                                const disorot = idx === indeksAktif;
                                return (
                                    <li
                                        key={`${opsi.kode || ''}-${opsi.value}-${idx}`}
                                        id={`${id}-opt-${idx}`}
                                        data-idx={idx}
                                        role="option"
                                        aria-selected={terpilih}
                                        onMouseDown={(e) => {
                                            e.preventDefault();
                                            pilihOpsi(opsi);
                                        }}
                                        onMouseEnter={() => setIndeksAktif(idx)}
                                        className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2.5 transition ${
                                            disorot || terpilih
                                                ? 'bg-primary-light/70 text-primary dark:bg-primary/20'
                                                : 'text-black hover:bg-gray-50 dark:text-white dark:hover:bg-[#121e32]'
                                        }`}
                                    >
                                        <span className="font-semibold">{opsi.label}</span>
                                        {opsi.sublabel && (
                                            <span className="shrink-0 text-xs text-white-dark">{opsi.sublabel}</span>
                                        )}
                                    </li>
                                );
                            })
                        )}

                        {adaKustom && (
                            <li
                                role="option"
                                aria-selected={false}
                                onMouseDown={(e) => {
                                    e.preventDefault();
                                    pilihOpsi({ value: kataCari.trim(), label: kataCari.trim() });
                                }}
                                className="cursor-pointer rounded-lg bg-primary-light/40 px-3 py-2.5 text-xs font-bold text-primary hover:bg-primary-light/80 dark:bg-primary/15"
                            >
                                + Gunakan &ldquo;{kataCari.trim()}&rdquo;
                            </li>
                        )}
                    </ul>

                    {!loading && totalCocok > MAKS_TAMPIL && (
                        <div className="border-t border-white-light bg-[#f8fafc] px-3 py-1.5 text-[11px] font-semibold text-white-dark dark:border-[#1b2e4b] dark:bg-[#121e32]">
                            Menampilkan {MAKS_TAMPIL} dari {totalCocok} wilayah — ketik kata kunci untuk pencarian spesifik.
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default SearchableComboBox;
