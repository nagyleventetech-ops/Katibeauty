import type { PriceGroup } from '../types/gallery';

/**
 * KÖZPONTI KONFIGURÁCIÓ — Katebeauty
 *
 * 1. Időpontfoglalás (Calendly):
 *    Illeszd be a pontos Calendly linket a környezeti változóba (CALENDLY_URL vagy VITE_CALENDLY_URL),
 *    vagy írd be közvetlenül az alábbi CALENDLY_URL konstansba (pl. 'https://calendly.com/katebeauty/kezeles').
 *    Ha üres marad, a weboldal kulturált tájékoztató üzenetet jelenít meg Instagram-elérhetőséggel.
 */
export const CALENDLY_URL: string = import.meta.env.VITE_CALENDLY_URL?.trim() ?? '';

/**
 * Ha az /admin oldalt külön domainre vagy aldomainre telepíted (pl. admin.katebeauty.hu),
 * itt vagy a VITE_API_BASE_URL változóban add meg a főoldal API címét (pl. 'https://katebeauty.hu').
 * Együtt futtatva hagyd üresen (''), így relatív /api útvonalakat használ.
 */
export const API_BASE_URL: string = (import.meta.env.VITE_API_BASE_URL?.trim() ?? '').replace(/\/+$/, '');

export const INSTAGRAM_HANDLE = '@beautybox.bykate';
export const INSTAGRAM_URL = 'https://www.instagram.com/beautybox.bykate/';

export const PRICE_VALID_FROM = '2027. január 1-től érvényes';

export const CATEGORY_LABELS: Record<'szemoldok' | 'szempilla' | 'csomagok', string> = {
  szemoldok: 'Szemöldök',
  szempilla: 'Szempilla',
  csomagok: 'Kombinált csomagok',
};

export const PRICE_GROUPS: PriceGroup[] = [
  {
    id: 'szemoldok',
    title: 'Szemöldök',
    subtitle: 'Természetes ívek, tartós tartás és arcformához igazított precíz formázás.',
    items: [
      {
        name: 'Teljes styling',
        description: 'laminálás, festés, formázás',
        price: '14 000 Ft',
      },
      {
        name: 'Laminálás & formázás',
        price: '11 000 Ft',
      },
      {
        name: 'Festés & formázás',
        description: 'ápoló kezeléssel a 2 laminálás között',
        price: '8 000 Ft',
      },
      {
        name: 'Festés & formázás',
        price: '7 000 Ft',
      },
      {
        name: 'Szedés & formázás',
        price: '4 000 Ft',
      },
      {
        name: 'Szedés',
        price: '3 000 Ft',
      },
    ],
  },
  {
    id: 'szempilla',
    title: 'Szempilla',
    subtitle: 'Kíméletes koreai technika a saját pillák természetes megemeléséhez és ápolásához.',
    items: [
      {
        name: 'Koreai lifting festéssel',
        price: '14 000 Ft',
      },
      {
        name: 'Koreai lifting festés nélkül',
        price: '13 000 Ft',
      },
      {
        name: 'Festés extra ápolással',
        price: '4 000 Ft',
      },
    ],
  },
  {
    id: 'csomagok',
    title: 'Kombinált csomagok',
    subtitle: 'Összehangolt szemöldök- és szempillakezelések egyetlen látogatás alatt.',
    items: [
      {
        name: 'Teljes szemöldök styling & szempilla lifting',
        price: '24 500 Ft',
      },
      {
        name: 'Szemöldök laminálás & szempilla lifting',
        price: '22 500 Ft',
      },
    ],
  },
];
