import { type ChangeEvent, type FormEvent, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Lock,
  LogOut,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  createGalleryPair,
  deleteGalleryPair,
  loginAdmin,
  resolveAssetUrl,
} from '../api/client';
import { CATEGORY_LABELS } from '../config/siteConfig';
import type { GalleryItem, TreatmentCategory } from '../types/gallery';
import { ResilientImage } from './ResilientImage';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export interface AdminSession {
  token: string;
  username: string;
  usingDefaultCredentials: boolean;
}

interface AdminPageProps {
  session: AdminSession | null;
  onLoginSuccess: (session: AdminSession) => void;
  onLogout: () => void;
  items: GalleryItem[];
  onItemsChanged: () => Promise<void>;
  usingDefaultCredentialsHint: boolean;
  backendAvailable: boolean;
  onNavigateHome: () => void;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Nem sikerült beolvasni a kiválasztott képet.'));
      }
    };
    reader.onerror = () => reject(new Error('Hiba történt a fájl beolvasása közben.'));
    reader.readAsDataURL(file);
  });
}

function formatHungarianDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('hu-HU', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export function AdminPage({
  session,
  onLoginSuccess,
  onLogout,
  items,
  onItemsChanged,
  usingDefaultCredentialsHint,
  backendAvailable,
  onNavigateHome,
}: AdminPageProps) {
  // Bejelentkezés állapotok
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Feltöltés állapotok
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TreatmentCategory>('szemoldok');
  const [note, setNote] = useState('');
  const [beforePreview, setBeforePreview] = useState<string>('');
  const [afterPreview, setAfterPreview] = useState<string>('');
  const [beforeFileName, setBeforeFileName] = useState<string>('');
  const [afterFileName, setAfterFileName] = useState<string>('');
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  // Törlés állapotok
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (!username.trim() || !password) {
      setLoginError('Kérjük, add meg a felhasználónevet és a jelszót.');
      return;
    }

    setLoginLoading(true);
    try {
      const result = await loginAdmin(username.trim(), password);
      onLoginSuccess({
        token: result.token,
        username: result.username,
        usingDefaultCredentials: result.usingDefaultCredentials,
      });
      setPassword('');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Sikertelen bejelentkezés.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleImagePick = async (
    e: ChangeEvent<HTMLInputElement>,
    side: 'before' | 'after',
  ) => {
    setUploadError(null);
    setUploadSuccess(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      setUploadError('Csak JPG, PNG vagy WebP formátumú képfájl tölthető fel.');
      e.target.value = '';
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setUploadError('A kiválasztott kép túl nagy (maximum 5 MB engedélyezett képenként).');
      e.target.value = '';
      return;
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      if (side === 'before') {
        setBeforePreview(dataUrl);
        setBeforeFileName(file.name);
      } else {
        setAfterPreview(dataUrl);
        setAfterFileName(file.name);
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Nem sikerült feldolgozni a képet.');
    }
  };

  const handleUploadSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!session) return;

    setUploadError(null);
    setUploadSuccess(null);

    if (!beforePreview || !afterPreview) {
      setUploadError('Kérjük, válaszd ki mind az Előtte, mind az Utána képet a mentéshez.');
      return;
    }

    setUploadLoading(true);
    try {
      await createGalleryPair(session.token, {
        title: title.trim(),
        category,
        note: note.trim(),
        beforeImage: beforePreview,
        afterImage: afterPreview,
      });

      await onItemsChanged();
      setTitle('');
      setNote('');
      setBeforePreview('');
      setAfterPreview('');
      setBeforeFileName('');
      setAfterFileName('');
      setUploadSuccess('Az új előtte–utána képpár sikeresen megjelent a nyilvános galériában.');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Hiba történt a feltöltés során.';
      if (message.includes('munkamenet') || message.includes('Bejelentkezés')) {
        onLogout();
      }
      setUploadError(message);
    } finally {
      setUploadLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!session) return;
    setListError(null);
    setDeletingId(id);
    try {
      await deleteGalleryPair(session.token, id);
      setConfirmDeleteId(null);
      await onItemsChanged();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Nem sikerült törölni a képpárt.';
      if (message.includes('munkamenet') || message.includes('Bejelentkezés')) {
        onLogout();
      }
      setListError(message);
    } finally {
      setDeletingId(null);
    }
  };

  // 1. Nincs bejelentkezve -> Mobil-első bejelentkezési képernyő
  if (!session) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] text-[#2B231E] flex flex-col overflow-x-hidden">
        <header className="border-b border-[#E5DDD3] px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onNavigateHome}
            className="font-serif text-[26px] font-medium tracking-tight text-[#2B231E] min-h-[44px] inline-flex items-center cursor-pointer"
          >
            Katebeauty
          </button>
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-2 min-h-[44px] px-2 text-base sm:text-sm text-[#5C5048] hover:text-[#2B231E] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Főoldal</span>
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-[440px] rounded-xl border border-[#E2D8CC] bg-[#FFFFFF] p-6 sm:p-9 space-y-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-sm text-[#7D6E63]">
                <Lock className="w-4 h-4" aria-hidden="true" />
                <span>Katebeauty adminisztráció</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-[34px] text-[#2B231E]">Bejelentkezés</h1>
              <p className="text-base sm:text-sm leading-relaxed text-[#6E6259]">
                Lépj be az előtte–utána galéria képeinek feltöltéséhez és kezeléséhez.
              </p>
            </div>

            {!backendAvailable && (
              <div className="rounded-lg border border-[#E5D5BE] bg-[#FAF3E8] p-4 text-sm sm:text-xs leading-relaxed text-[#5C4938] flex gap-3">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#9A6B32]" aria-hidden="true" />
                <div>
                  <p className="font-medium text-[#3F3124]">
                    Statikus tárhely (GitHub Pages) mód észlelve
                  </p>
                  <p className="mt-1">
                    A nyilvános főoldal, az árlista és a bemutató galéria hibátlanul fut statikusan.
                    A bejelentkezéshez és az új fotók feltöltéséhez/törléséhez futtasd a{' '}
                    <code className="font-mono text-xs">server.ts</code> Node.js szervert (pl.
                    Renderen vagy Railway-en), és add meg a címét a{' '}
                    <code className="font-mono text-xs">VITE_API_BASE_URL</code> változóban.
                  </p>
                </div>
              </div>
            )}

            {backendAvailable && usingDefaultCredentialsHint && (
              <div className="rounded-lg border border-[#E5D5BE] bg-[#FAF3E8] p-4 text-sm sm:text-xs leading-relaxed text-[#5C4938] flex gap-3">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#9A6B32]" aria-hidden="true" />
                <div>
                  <p className="font-medium text-[#3F3124]">Induló teszt belépés aktív</p>
                  <p className="mt-1">
                    Alapértelmezett teszt adatok: felhasználónév <strong>Kati</strong>, jelszó{' '}
                    <strong>123</strong>. Éles használat előtt állíts be erős jelszót az{' '}
                    <code className="font-mono text-xs">ADMIN_USERNAME</code> és{' '}
                    <code className="font-mono text-xs">ADMIN_PASSWORD</code> környezeti
                    változókban.
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-username"
                  className="block text-sm font-medium text-[#5C5048] mb-1.5"
                >
                  Felhasználónév
                </label>
                <input
                  id="admin-username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="pl. Kati"
                  className="w-full min-h-[48px] px-4 py-3 text-base rounded-lg border border-[#D8CEC1] bg-[#FAF7F2] text-[#2B231E] placeholder:text-[#A3968B] focus:outline-none focus:border-[#2B231E]"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-medium text-[#5C5048] mb-1.5"
                >
                  Jelszó
                </label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Add meg a jelszót"
                  className="w-full min-h-[48px] px-4 py-3 text-base rounded-lg border border-[#D8CEC1] bg-[#FAF7F2] text-[#2B231E] placeholder:text-[#A3968B] focus:outline-none focus:border-[#2B231E]"
                />
              </div>

              {loginError && (
                <p
                  role="alert"
                  className="text-sm font-medium text-[#9B2C2C] bg-[#FDF2F2] border border-[#F2CCCC] rounded-lg px-4 py-3"
                >
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full min-h-[50px] px-5 text-base font-medium text-[#FAF7F2] bg-[#2B231E] rounded-lg hover:bg-[#40352E] active:scale-[0.99] disabled:opacity-60 transition-all cursor-pointer"
              >
                {loginLoading ? 'Bejelentkezés...' : 'Belépés'}
              </button>
            </form>
          </div>
        </main>
      </div>
    );
  }

  // 2. Bejelentkezve -> Telefonra optimalizált galériakezelő felület
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2B231E] overflow-x-hidden">
      <header className="sticky top-0 z-30 bg-[#FAF7F2]/95 backdrop-blur-sm border-b border-[#E5DDD3]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-serif text-[22px] sm:text-2xl font-medium text-[#2B231E] truncate">
              Katebeauty Admin
            </span>
            <span className="hidden md:inline text-xs text-[#7D6E63] whitespace-nowrap">
              Bejelentkezve: {session.username}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 text-sm text-[#5C5048] hover:text-[#2B231E] rounded-lg hover:bg-[#EFE8DF] transition-colors whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Főoldal</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 text-sm font-medium text-[#FAF7F2] bg-[#2B231E] rounded-lg hover:bg-[#40352E] transition-colors whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Kijelentkezés</span>
              <span className="sm:hidden">Kilépés</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-8 sm:space-y-12">
        {session.usingDefaultCredentials && (
          <div className="rounded-xl border border-[#E5D5BE] bg-[#FAF3E8] px-4 py-4 sm:px-5 text-sm leading-relaxed text-[#5C4938] flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-1 text-[#9A6B32]" aria-hidden="true" />
            <p>
              Jelenleg az alapértelmezett teszt belépési adatok (<strong>Kati / 123</strong>)
              aktívak. Éles oldalra történő közzététel előtt állíts be egyedi, erős jelszót a
              szerver környezeti változóiban (
              <code className="font-mono text-xs">ADMIN_USERNAME</code>,{' '}
              <code className="font-mono text-xs">ADMIN_PASSWORD</code>).
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-start">
          {/* Új előtte-utána képpár feltöltése telefonról is */}
          <section className="lg:col-span-5 rounded-xl border border-[#E2D8CC] bg-[#FFFFFF] p-5 sm:p-7 space-y-6">
            <div>
              <p className="text-sm text-[#7D6E63] mb-1">Új bejegyzés</p>
              <h1 className="font-serif text-[26px] sm:text-3xl text-[#2B231E] leading-tight">
                Előtte–Utána képpár feltöltése
              </h1>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-5">
              {/* Egymás melletti képválasztó kártyák mobil fotógalériából */}
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <span className="block text-sm font-medium text-[#5C5048] mb-2">
                    Előtte kép *
                  </span>
                  <label className="group relative flex flex-col items-center justify-center aspect-square sm:aspect-[4/3] rounded-xl border border-dashed border-[#CBBFAF] bg-[#FAF7F2] hover:bg-[#F5EFE7] active:bg-[#EFE8DF] hover:border-[#8C7B6B] transition-colors cursor-pointer overflow-hidden">
                    {beforePreview ? (
                      <>
                        <img
                          src={beforePreview}
                          alt="Kiválasztott előtte kép előnézete"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute inset-x-0 bottom-0 py-2 text-center text-xs font-medium bg-[#1E1814]/80 text-[#FAF7F2] truncate px-2">
                          Csere ({beforeFileName})
                        </span>
                      </>
                    ) : (
                      <div className="p-3 text-center space-y-1.5">
                        <Upload className="w-6 h-6 mx-auto text-[#7D6E63]" strokeWidth={1.6} />
                        <span className="block text-sm font-medium text-[#2B231E]">
                          Előtte fotó
                        </span>
                        <span className="block text-xs text-[#7D6E63]">
                          Galériából (max 5 MB)
                        </span>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => handleImagePick(e, 'before')}
                      className="sr-only"
                    />
                  </label>
                </div>

                <div>
                  <span className="block text-sm font-medium text-[#5C5048] mb-2">
                    Utána kép *
                  </span>
                  <label className="group relative flex flex-col items-center justify-center aspect-square sm:aspect-[4/3] rounded-xl border border-dashed border-[#CBBFAF] bg-[#FAF7F2] hover:bg-[#F5EFE7] active:bg-[#EFE8DF] hover:border-[#8C7B6B] transition-colors cursor-pointer overflow-hidden">
                    {afterPreview ? (
                      <>
                        <img
                          src={afterPreview}
                          alt="Kiválasztott utána kép előnézete"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute inset-x-0 bottom-0 py-2 text-center text-xs font-medium bg-[#1E1814]/80 text-[#FAF7F2] truncate px-2">
                          Csere ({afterFileName})
                        </span>
                      </>
                    ) : (
                      <div className="p-3 text-center space-y-1.5">
                        <Upload className="w-6 h-6 mx-auto text-[#7D6E63]" strokeWidth={1.6} />
                        <span className="block text-sm font-medium text-[#2B231E]">
                          Utána fotó
                        </span>
                        <span className="block text-xs text-[#7D6E63]">
                          Galériából (max 5 MB)
                        </span>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => handleImagePick(e, 'after')}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              {/* Kategória */}
              <div>
                <label
                  htmlFor="upload-category"
                  className="block text-sm font-medium text-[#5C5048] mb-1.5"
                >
                  Kategória
                </label>
                <select
                  id="upload-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as TreatmentCategory)}
                  className="w-full min-h-[48px] px-4 py-3 text-base rounded-lg border border-[#D8CEC1] bg-[#FAF7F2] text-[#2B231E] focus:outline-none focus:border-[#2B231E]"
                >
                  <option value="szemoldok">Szemöldök</option>
                  <option value="szempilla">Szempilla</option>
                  <option value="csomagok">Kombinált csomagok</option>
                </select>
              </div>

              {/* Cím */}
              <div>
                <label
                  htmlFor="upload-title"
                  className="block text-sm font-medium text-[#5C5048] mb-1.5"
                >
                  Kezelés megnevezése (opcionális)
                </label>
                <input
                  id="upload-title"
                  type="text"
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="pl. Koreai lifting festéssel"
                  className="w-full min-h-[48px] px-4 py-3 text-base rounded-lg border border-[#D8CEC1] bg-[#FAF7F2] text-[#2B231E] placeholder:text-[#A3968B] focus:outline-none focus:border-[#2B231E]"
                />
              </div>

              {/* Megjegyzés */}
              <div>
                <label
                  htmlFor="upload-note"
                  className="block text-sm font-medium text-[#5C5048] mb-1.5"
                >
                  Rövid megjegyzés (opcionális)
                </label>
                <textarea
                  id="upload-note"
                  rows={2}
                  maxLength={280}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="pl. Természetes ív, extra keratinos ápolással."
                  className="w-full px-4 py-3 text-base rounded-lg border border-[#D8CEC1] bg-[#FAF7F2] text-[#2B231E] placeholder:text-[#A3968B] focus:outline-none focus:border-[#2B231E] resize-none"
                />
              </div>

              {uploadError && (
                <p
                  role="alert"
                  className="text-sm font-medium text-[#9B2C2C] bg-[#FDF2F2] border border-[#F2CCCC] rounded-lg px-4 py-3"
                >
                  {uploadError}
                </p>
              )}

              {uploadSuccess && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 text-sm font-medium text-[#275B38] bg-[#EFF8F1] border border-[#C6E2CE] rounded-lg px-4 py-3"
                >
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{uploadSuccess}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={uploadLoading}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[50px] px-5 text-base font-medium text-[#FAF7F2] bg-[#2B231E] rounded-lg hover:bg-[#40352E] active:scale-[0.99] disabled:opacity-60 transition-all cursor-pointer"
              >
                <Plus className="w-5 h-5" aria-hidden="true" />
                <span>{uploadLoading ? 'Mentés folyamatban...' : 'Mentés a galériába'}</span>
              </button>
            </form>
          </section>

          {/* Meglévő képpárok listázása és mobilbarát törlése */}
          <section className="lg:col-span-7 space-y-5">
            <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-[#E5DDD3]">
              <div>
                <p className="text-sm text-[#7D6E63] mb-1">Közzétett munkák</p>
                <h2 className="font-serif text-[26px] sm:text-3xl text-[#2B231E]">
                  Meglévő képpárok ({items.length})
                </h2>
              </div>
            </div>

            {listError && (
              <p
                role="alert"
                className="text-sm font-medium text-[#9B2C2C] bg-[#FDF2F2] border border-[#F2CCCC] rounded-lg px-4 py-3"
              >
                {listError}
              </p>
            )}

            {items.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#D6CABC] bg-[#FFFFFF] p-8 sm:p-10 text-center">
                <p className="font-serif text-2xl text-[#2B231E] mb-1">Még nincs mentett képpár</p>
                <p className="text-base text-[#6E6259]">
                  Tölts fel egy Előtte és Utána fotót a fenti űrlapon.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {items.map((item) => {
                  const isConfirming = confirmDeleteId === item.id;
                  const isDeleting = deletingId === item.id;

                  return (
                    <article
                      key={item.id}
                      className="rounded-xl border border-[#E2D8CC] bg-[#FFFFFF] p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:gap-5 items-stretch sm:items-center justify-between"
                    >
                      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center min-w-0 flex-1">
                        {/* Mini előtte-utána előnézet egymás mellett */}
                        <div className="grid grid-cols-2 gap-px w-full sm:w-44 shrink-0 rounded-lg overflow-hidden border border-[#E2D8CC] bg-[#E2D8CC]">
                          <div className="relative aspect-[4/3] bg-[#EFE8DF]">
                            <ResilientImage
                              src={resolveAssetUrl(item.beforeUrl)}
                              alt={`${item.title} előtte`}
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute left-2 bottom-1.5 text-[11px] font-medium text-[#FAF7F2] bg-[#1E1814]/75 px-2 py-0.5 rounded">
                              Előtte
                            </span>
                          </div>
                          <div className="relative aspect-[4/3] bg-[#EFE8DF]">
                            <ResilientImage
                              src={resolveAssetUrl(item.afterUrl)}
                              alt={`${item.title} utána`}
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute left-2 bottom-1.5 text-[11px] font-medium text-[#FAF7F2] bg-[#1E1814]/75 px-2 py-0.5 rounded">
                              Utána
                            </span>
                          </div>
                        </div>

                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#7D6E63]">
                            <span>{CATEGORY_LABELS[item.category]}</span>
                            <span aria-hidden="true">·</span>
                            <span>{formatHungarianDate(item.createdAt)}</span>
                            {item.isSample && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>Minta</span>
                              </>
                            )}
                          </div>
                          <h3 className="font-serif text-2xl sm:text-xl text-[#2B231E] leading-snug">
                            {item.title}
                          </h3>
                          {item.note && (
                            <p className="text-sm leading-relaxed text-[#6E6259] line-clamp-2">
                              {item.note}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Hüvelykujj-barát törlés vezérlő */}
                      <div className="flex items-center gap-2.5 pt-1 sm:pt-0 shrink-0">
                        {isConfirming ? (
                          <>
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => handleDelete(item.id)}
                              className="flex-1 sm:flex-initial min-h-[44px] px-4 text-sm font-medium text-white bg-[#8E2A2A] rounded-lg hover:bg-[#732020] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
                            >
                              {isDeleting ? 'Törlés...' : 'Igen, törlés'}
                            </button>
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => setConfirmDeleteId(null)}
                              className="flex-1 sm:flex-initial min-h-[44px] px-4 text-sm font-medium text-[#5C5048] bg-[#EFE8DF] rounded-lg hover:bg-[#E4DACD] transition-colors cursor-pointer whitespace-nowrap"
                            >
                              Mégse
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] px-4 text-sm font-medium text-[#7A3B2E] border border-[#E5D4CE] rounded-lg hover:bg-[#FDF2F2] active:bg-[#F9E4E4] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                            <span>Törlés</span>
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
