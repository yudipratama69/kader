const TOKEN_STORAGE_KEY = 'sikader_token';
const USER_STORAGE_KEY = 'sikader_pengguna';

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

export class ApiError extends Error {
    status: number;
    errors?: Record<string, string[]>;

    constructor(message: string, status: number, errors?: Record<string, string[]>) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.errors = errors;
    }
}

export function ambilToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function simpanSesiLokal(token: string, penggunaJson: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    localStorage.setItem(USER_STORAGE_KEY, penggunaJson);
}

export function bacaPenggunaLokal<T>(): T | null {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    try {
        return JSON.parse(raw) as T;
    } catch {
        return null;
    }
}

export function hapusSesiLokal(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
}

interface RequestOptions extends RequestInit {
    token?: string | null;
    responseType?: 'json' | 'blob';
}

export async function apiRequest<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const token = options.token !== undefined ? options.token : ambilToken();
    const headers = new Headers(options.headers || {});

    if (!headers.has('Accept')) {
        headers.set('Accept', 'application/json');
    }

    if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
    }

    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;
    const res = await fetch(url, {
        ...options,
        headers,
    });

    if (!res.ok) {
        let pesan = `Terjadi kesalahan (${res.status}).`;
        let errors: Record<string, string[]> | undefined;

        try {
            const body = await res.json();
            if (body?.pesan) {
                pesan = body.pesan;
            } else if (body?.message) {
                pesan = body.message;
            }
            if (body?.errors) {
                errors = body.errors;
                const firstKey = Object.keys(body.errors)[0];
                if (firstKey && body.errors[firstKey]?.[0]) {
                    pesan = body.errors[firstKey][0];
                }
            }
        } catch {
            // Abaikan jika respons error bukan JSON
        }

        if (res.status === 401) {
            hapusSesiLokal();
        }

        throw new ApiError(pesan, res.status, errors);
    }

    if (options.responseType === 'blob') {
        return (await res.blob()) as unknown as T;
    }

    return (await res.json()) as T;
}
