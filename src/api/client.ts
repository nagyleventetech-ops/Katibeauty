import { API_BASE_URL, CALENDLY_URL } from '../config/siteConfig';
import type { GalleryItem, PublicConfigResponse, TreatmentCategory } from '../types/gallery';

function buildApiUrl(path: string): string {
  return `${API_BASE_URL}${path}`;
}

export function resolveAssetUrl(url: string): string {
  if (!url) return '';
  if (url.startsWith('/api/') && API_BASE_URL) {
    return `${API_BASE_URL}${url}`;
  }
  return url;
}

export async function fetchPublicConfig(): Promise<PublicConfigResponse> {
  try {
    const res = await fetch(buildApiUrl('/api/config'));
    if (!res.ok) {
      return { calendlyUrl: CALENDLY_URL, usingDefaultCredentials: false };
    }
    const data = (await res.json()) as Partial<PublicConfigResponse>;
    return {
      calendlyUrl: (data.calendlyUrl || CALENDLY_URL || '').trim(),
      usingDefaultCredentials: Boolean(data.usingDefaultCredentials),
    };
  } catch {
    return { calendlyUrl: CALENDLY_URL, usingDefaultCredentials: false };
  }
}

export async function fetchGalleryItems(): Promise<GalleryItem[]> {
  const res = await fetch(buildApiUrl('/api/gallery'));
  if (!res.ok) {
    throw new Error('Nem sikerült betölteni a galéria képeit.');
  }
  const data = (await res.json()) as { items?: GalleryItem[] };
  return Array.isArray(data.items) ? data.items : [];
}

export interface LoginResponse {
  token: string;
  username: string;
  usingDefaultCredentials: boolean;
}

export async function loginAdmin(username: string, password: string): Promise<LoginResponse> {
  const res = await fetch(buildApiUrl('/api/auth/login'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username, password }),
  });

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
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error || 'Nem sikerült törölni a képpárt.');
  }
}
