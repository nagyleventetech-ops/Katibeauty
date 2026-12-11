export type TreatmentCategory = 'szemoldok' | 'szempilla' | 'csomagok';

export interface GalleryItem {
  id: string;
  title: string;
  category: TreatmentCategory;
  note: string;
  beforeUrl: string;
  afterUrl: string;
  createdAt: string;
  isSample?: boolean;
}

export interface PriceItem {
  name: string;
  description?: string;
  price: string;
}

export interface PriceGroup {
  id: TreatmentCategory;
  title: string;
  subtitle: string;
  items: PriceItem[];
}

export interface PublicConfigResponse {
  calendlyUrl: string;
  usingDefaultCredentials: boolean;
  backendAvailable?: boolean;
}
