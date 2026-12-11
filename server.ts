import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Munkamenet-aláíró kulcs: környezeti változóból vagy memóriabeli véletlen kulccsal
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 óra

// Hitelesítő adatok: alapértelmezett teszt adatok (Kati / 123), környezeti változóból felülírhatók
const ADMIN_USERNAME = (process.env.ADMIN_USERNAME || 'Kati').trim();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '123';
const USING_DEFAULT_CREDENTIALS = !process.env.ADMIN_PASSWORD || !process.env.ADMIN_USERNAME;

// Állandó idejű összehasonlításhoz előre kiszámolt SHA-256 kivonatok
const EXPECTED_USER_HASH = crypto.createHash('sha256').update(ADMIN_USERNAME).digest();
const EXPECTED_PASS_HASH = crypto.createHash('sha256').update(ADMIN_PASSWORD).digest();

// Adattárolás útvonalai (újraindítás és oldalfrissítés után is megmaradnak)
const DATA_DIR = path.resolve(process.cwd(), 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const GALLERY_FILE = path.resolve(DATA_DIR, 'gallery.json');

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // Maximum 5 MB / kép
const ALLOWED_CATEGORIES = new Set(['szemoldok', 'szempilla', 'csomagok']);

interface StoredGalleryItem {
  id: string;
  title: string;
  category: 'szemoldok' | 'szempilla' | 'csomagok';
  note: string;
  beforeUrl: string;
  afterUrl: string;
  createdAt: string;
  isSample?: boolean;
}

interface SessionPayload {
  username: string;
  exp: number;
}

const DEFAULT_SAMPLES: StoredGalleryItem[] = [
  {
    id: 'sample-brow-styling',
    title: 'Teljes szemöldök styling',
    category: 'szemoldok',
    note: 'Szemöldök laminálás, tartós festés és természetes ívre formázás.',
    beforeUrl: '/src/assets/images/sample_brow_before_1796860583974.jpg',
    afterUrl: '/src/assets/images/sample_brow_after_1796860584761.jpg',
    createdAt: '2026-12-01T10:00:00.000Z',
    isSample: true,
  },
  {
    id: 'sample-korean-lash-lift',
    title: 'Koreai szempilla lifting festéssel',
    category: 'szempilla',
    note: 'Kíméletes koreai emelés tőből, mélyfekete szempillafestéssel és ápolással.',
    beforeUrl: '/src/assets/images/sample_lash_before_1796860585366.jpg',
    afterUrl: '/src/assets/images/sample_lash_after_1796860586122.jpg',
    createdAt: '2026-12-02T10:00:00.000Z',
    isSample: true,
  },
];

function ensureStorageReady(): void {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  if (!fs.existsSync(GALLERY_FILE)) {
    fs.writeFileSync(GALLERY_FILE, JSON.stringify(DEFAULT_SAMPLES, null, 2), 'utf8');
  }
}

function readGalleryItems(): StoredGalleryItem[] {
  ensureStorageReady();
  try {
    const raw = fs.readFileSync(GALLERY_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeGalleryItems(items: StoredGalleryItem[]): void {
  ensureStorageReady();
  const tmpFile = `${GALLERY_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(items, null, 2), 'utf8');
  fs.renameSync(tmpFile, GALLERY_FILE);
}

// Calendly URL biztonságos ellenőrzése (csak https:// engedélyezett)
function getSafeCalendlyUrl(): string {
  const raw = (process.env.CALENDLY_URL || '').trim();
  if (!raw) return '';
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

// Aláírt munkamenet-token létrehozása és ellenőrzése
function signSessionToken(username: string): string {
  const payload: SessionPayload = {
    username,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (providedBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(providedBuf, expectedBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as SessionPayload;
    if (!decoded || typeof decoded.username !== 'string' || typeof decoded.exp !== 'number') {
      return null;
    }
    if (Date.now() > decoded.exp) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

// Képfájl mágikus bájtjainak ellenőrzése (JPEG, PNG, WebP)
function detectImageExtension(buffer: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'png';
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

function decodeBase64Image(dataUrlOrBase64: string): { buffer: Buffer; ext: 'jpg' | 'png' | 'webp' } {
  const match = dataUrlOrBase64.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/i);
  if (!match) {
    throw new Error('Csak JPG, PNG vagy WebP formátumú képek tölthetők fel.');
  }
  const base64Body = match[2];
  // Durva előzetes méretbecslés dekódolás előtt
  const estimatedBytes = Math.ceil((base64Body.length * 3) / 4);
  if (estimatedBytes > MAX_IMAGE_BYTES + 1024) {
    throw new Error('A kép mérete nem haladhatja meg az 5 MB-ot.');
  }
  const buffer = Buffer.from(base64Body, 'base64');
  if (buffer.length === 0 || buffer.length > MAX_IMAGE_BYTES) {
    throw new Error('A kép mérete érvénytelen vagy meghaladja az 5 MB-os korlátot.');
  }
  const detectedExt = detectImageExtension(buffer);
  if (!detectedExt) {
    throw new Error('A feltöltött fájl nem érvényes JPG, PNG vagy WebP kép.');
  }
  return { buffer, ext: detectedExt };
}

function saveUploadedImage(buffer: Buffer, ext: 'jpg' | 'png' | 'webp'): string {
  ensureStorageReady();
  const filename = `${crypto.randomUUID()}.${ext}`;
  const targetPath = path.resolve(UPLOADS_DIR, filename);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    throw new Error('Érvénytelen fájlútvonal.');
  }
  fs.writeFileSync(targetPath, buffer);
  return `/api/uploads/${filename}`;
}

function removeUploadedImageIfLocal(urlPath: string): void {
  if (!urlPath.startsWith('/api/uploads/')) return;
  const filename = urlPath.slice('/api/uploads/'.length);
  if (!/^[a-f0-9-]+\.(jpg|png|webp)$/i.test(filename)) return;
  const targetPath = path.resolve(UPLOADS_DIR, filename);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) return;
  if (fs.existsSync(targetPath)) {
    fs.unlinkSync(targetPath);
  }
}

// Egyszerű brute-force elleni védelem a bejelentkezéshez
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_LOGIN_ATTEMPTS = 12;
const LOGIN_WINDOW_MS = 5 * 60 * 1000;

function checkLoginRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = loginAttempts.get(ip);
  if (!record || now > record.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
    return true;
  }
  if (record.count >= MAX_LOGIN_ATTEMPTS) {
    return false;
  }
  record.count += 1;
  return true;
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Bejelentkezés szükséges a művelethez.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const session = verifySessionToken(token);
  if (!session) {
    res.status(401).json({ error: 'A munkamenet lejárt vagy érvénytelen. Kérjük, lépj be újra.' });
    return;
  }
  (req as Request & { adminUser?: string }).adminUser = session.username;
  next();
}

async function startServer(): Promise<void> {
  ensureStorageReady();

  const app = express();
  app.set('trust proxy', 1);

  // Külön domainről/aldomainről érkező admin hívások támogatása (szigorú origin-ellenőrzéssel)
  const allowedOrigin = (process.env.ADMIN_ALLOWED_ORIGIN || '').trim();
  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    const requestOrigin = req.headers.origin;
    if (allowedOrigin && requestOrigin === allowedOrigin) {
      res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
      }
    }
    next();
  });

  app.use(express.json({ limit: '16mb' }));

  // Nyilvános konfiguráció (Calendly link, figyelmeztetés teszt belépés esetén)
  app.get('/api/config', (_req: Request, res: Response) => {
    res.json({
      calendlyUrl: getSafeCalendlyUrl(),
      usingDefaultCredentials: USING_DEFAULT_CREDENTIALS,
    });
  });

  // Nyilvános és admin galéria lista
  app.get('/api/gallery', (_req: Request, res: Response) => {
    const items = readGalleryItems();
    // Legfrissebb feltöltések elöl
    const sorted = [...items].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json({ items: sorted });
  });

  // Feltöltött képek biztonságos kiszolgálása
  app.get('/api/uploads/:filename', (req: Request, res: Response) => {
    const rawFilename = String(req.params.filename || '');
    if (!/^[a-f0-9-]+\.(jpg|png|webp)$/i.test(rawFilename)) {
      res.status(400).json({ error: 'Érvénytelen fájlnév.' });
      return;
    }
    const resolvedPath = path.resolve(UPLOADS_DIR, rawFilename);
    if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolvedPath)) {
      res.status(404).json({ error: 'A kért kép nem található.' });
      return;
    }
    const ext = path.extname(rawFilename).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
    res.setHeader('Content-Type', mime);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(resolvedPath);
  });

  // Admin bejelentkezés
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkLoginRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Túl sok sikertelen próbálkozás. Kérjük, várj néhány percet az újrapróbálkozás előtt.',
      });
      return;
    }

    const body = req.body as { username?: unknown; password?: unknown } | undefined;
    const username = typeof body?.username === 'string' ? body.username.trim() : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!username || !password) {
      res.status(400).json({ error: 'Add meg a felhasználónevet és a jelszót.' });
      return;
    }

    const userHash = crypto.createHash('sha256').update(username).digest();
    const passHash = crypto.createHash('sha256').update(password).digest();

    const userMatch = crypto.timingSafeEqual(userHash, EXPECTED_USER_HASH);
    const passMatch = crypto.timingSafeEqual(passHash, EXPECTED_PASS_HASH);

    if (!userMatch || !passMatch) {
      res.status(401).json({ error: 'Hibás felhasználónév vagy jelszó.' });
      return;
    }

    const token = signSessionToken(ADMIN_USERNAME);
    res.json({
      token,
      username: ADMIN_USERNAME,
      usingDefaultCredentials: USING_DEFAULT_CREDENTIALS,
    });
  });

  // Munkamenet ellenőrzése
  app.get('/api/auth/me', requireAdminAuth, (req: Request, res: Response) => {
    const adminUser = (req as Request & { adminUser?: string }).adminUser || ADMIN_USERNAME;
    res.json({
      username: adminUser,
      usingDefaultCredentials: USING_DEFAULT_CREDENTIALS,
    });
  });

  // Új előtte-utána képpár feltöltése (csak bejelentkezve)
  app.post('/api/gallery', requireAdminAuth, (req: Request, res: Response) => {
    try {
      const body = req.body as {
        title?: unknown;
        category?: unknown;
        note?: unknown;
        beforeImage?: unknown;
        afterImage?: unknown;
      };

      const title = typeof body?.title === 'string' ? body.title.trim().slice(0, 120) : '';
      const categoryRaw = typeof body?.category === 'string' ? body.category.trim() : 'szemoldok';
      const note = typeof body?.note === 'string' ? body.note.trim().slice(0, 280) : '';
      const beforeRaw = typeof body?.beforeImage === 'string' ? body.beforeImage : '';
      const afterRaw = typeof body?.afterImage === 'string' ? body.afterImage : '';

      if (!ALLOWED_CATEGORIES.has(categoryRaw)) {
        res.status(400).json({ error: 'Érvénytelen kezelési kategória.' });
        return;
      }

      if (!beforeRaw || !afterRaw) {
        res.status(400).json({ error: 'Mind az Előtte, mind az Utána kép feltöltése kötelező.' });
        return;
      }

      const decodedBefore = decodeBase64Image(beforeRaw);
      const decodedAfter = decodeBase64Image(afterRaw);

      const beforeUrl = saveUploadedImage(decodedBefore.buffer, decodedBefore.ext);
      let afterUrl = '';
      try {
        afterUrl = saveUploadedImage(decodedAfter.buffer, decodedAfter.ext);
      } catch (err) {
        removeUploadedImageIfLocal(beforeUrl);
        throw err;
      }

      const categoryTyped = categoryRaw as 'szemoldok' | 'szempilla' | 'csomagok';
      const defaultTitle =
        categoryTyped === 'szemoldok'
          ? 'Szemöldök kezelés'
          : categoryTyped === 'szempilla'
            ? 'Szempilla kezelés'
            : 'Kombinált kezelés';

      const newItem: StoredGalleryItem = {
        id: crypto.randomUUID(),
        title: title || defaultTitle,
        category: categoryTyped,
        note,
        beforeUrl,
        afterUrl,
        createdAt: new Date().toISOString(),
        isSample: false,
      };

      const existing = readGalleryItems();
      existing.unshift(newItem);
      writeGalleryItems(existing);

      res.status(201).json({ item: newItem });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Hiba történt a képek mentése során.';
      res.status(400).json({ error: message });
    }
  });

  // Képpár törlése (csak bejelentkezve)
  app.delete('/api/gallery/:id', requireAdminAuth, (req: Request, res: Response) => {
    const id = String(req.params.id || '').trim();
    if (!id) {
      res.status(400).json({ error: 'Hiányzó azonosító.' });
      return;
    }

    const items = readGalleryItems();
    const index = items.findIndex((entry) => entry.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'A keresett képpár nem található.' });
      return;
    }

    const [removed] = items.splice(index, 1);
    writeGalleryItems(items);

    removeUploadedImageIfLocal(removed.beforeUrl);
    removeUploadedImageIfLocal(removed.afterUrl);

    res.json({ deletedId: id });
  });

  // Frontend kiszolgálása (dev módban Vite middleware, élesben statikus dist)
  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Katebeauty szerver elindult a http://localhost:${PORT} címen`);
  });
}

startServer().catch((err) => {
  console.error('Szerverindítási hiba:', err);
  process.exit(1);
});
