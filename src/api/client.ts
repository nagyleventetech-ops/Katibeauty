import { DEFAULT_GALLERY_SAMPLES } from '../config/defaultSamples';
import { API_BASE_URL, CALENDLY_URL } from '../config/siteConfig';
import type { GalleryItem, PublicConfigResponse, TreatmentCategory } from '../types/gallery';

function buildApiUrl(path: string): string {
  return `${API_BASE_URL}${path}`;
}

export function resolveAssetUrl(url: string): string {
  if (!url) return '';
  if (url.startsWith('/api/')) {
    return API_BASE_URL ? `${API_BASE_URL}${url}` : url;
  }
  if (url.startsWith('/src/assets/')) {
    const rawBase = import.meta.env.BASE_URL || './';
    const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
    return `${normalizedBase}${url.slice(1)}`;
  }
  return url;
}

function isJsonResponse(res: Response): boolean {
  const contentType = res.headers.get('content-type') || '';
  return contentType.toLowerCase().includes('application/json');
}

export async function fetchPublicConfig(): Promise<PublicConfigResponse> {
  try {
    const res = await fetch(buildApiUrl('/api/config'));
    if (!res.ok || !isJsonResponse(res)) {
      return {
        calendlyUrl: CALENDLY_URL,
        usingDefaultCredentials: false,
        backendAvailable: false,
      };
    }
    const data = (await res.json()) as Partial<PublicConfigResponse>;
    return {
      calendlyUrl: (data.calendlyUrl || CALENDLY_URL || '').trim(),
      usingDefaultCredentials: Boolean(data.usingDefaultCredentials),
      backendAvailable: true,
    };
  } catch {
    return {
      calendlyUrl: CALENDLY_URL,
      usingDefaultCredentials: false,
      backendAvailable: false,
    };
  }
}

export async function fetchGalleryItems(): Promise<GalleryItem[]> {
  try {
    const res = await fetch(buildApiUrl('/api/gallery'));
    if (!res.ok || !isJsonResponse(res)) {
      // Statikus tárhelyen (pl. GitHub Pages backend nélkül) a beépített minták jelennek meg
      if (!API_BASE_URL) {
        return DEFAULT_GALLERY_SAMPLES;
      }
      throw new Error('Nem sikerült betölteni a galéria képeit.');
    }
    const data = (await res.json()) as { items?: GalleryItem[] };
    return Array.isArray(data.items) ? data.items : DEFAULT_GALLERY_SAMPLES;
  } catch (err) {
    if (!API_BASE_URL) {
      return DEFAULT_GALLERY_SAMPLES;
    }
    throw err instanceof Error ? err : new Error('Nem sikerült betölteni a galéria képeit.');
  }
}

export interface LoginResponse {
  token: string;
  username: string;
  usingDefaultCredentials: boolean;
}

export async function loginAdmin(username: string, password: string): Promise<LoginResponse> {
  let res: Response;
  try {
    res = await fetch(buildApiUrl('/api/auth/login'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    });
  } catch {
    throw new Error(
      'A szerver nem érhető el. Statikus GitHub Pages tárhelyen az adminisztrációhoz külső Node.js backend (server.ts) csatlakoztatása szükséges.',
    );
  }

  if (!isJsonResponse(res)) {
    throw new Error(
      'Ez az oldal jelenleg statikus tárhelyen fut (nincs aktív backend szerver). Az admin belépéshez futtasd a server.ts szervert, és add meg a VITE_API_BASE_URL címet.',
    );
  }

  const data = (await res.json()) as Partial<LoginResponse> & { error?: string };
  if (!res.ok || !data.token) {
    throw new Error(data.error || 'Sikertelen bejelentkezés.');
  }

  return {
    token: data.token,
    username: data.username || username,
    usingDefaultCredentials: Boolean(data.usingDefaultCredentials),
  };
}

export interface CreateGalleryPairInput {
  title: string;
  category: TreatmentCategory;
  note: string;
  beforeImage: string;
  afterImage: string;
}

export async function createGalleryPair(
  token: string,
  payload: CreateGalleryPairInput,
): Promise<GalleryItem> {
  const res = await fetch(buildApiUrl('/api/gallery'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  if (!isJsonResponse(res)) {
    throw new Error('A backend szerver nem érhető el a képek mentéséhez.');
  }

  const data = (await res.json()) as { item?: GalleryItem; error?: string };
  if (!res.ok || !data.item) {
    throw new Error(data.error || 'Nem sikerült elmenteni a képpárt.');
  }

  return data.item;
}

export async function deleteGalleryPair(token: string, id: string): Promise<void> {
  const res = await fetch(buildApiUrl(`/api/gallery/${encodeURIComponent(id)}`), {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const data = isJsonResponse(res)
      ? ((await res.json().catch(() => ({}))) as { error?: string })
      : {};
    throw new Error(data.error || 'Nem sikerült törölni a képpárt.');
  }
}
