import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { resolveAssetUrl } from '../api/client';
import { CATEGORY_LABELS } from '../config/siteConfig';
import type { GalleryItem, TreatmentCategory } from '../types/gallery';
import { ResilientImage } from './ResilientImage';

type FilterValue = 'all' | TreatmentCategory;

const FILTER_OPTIONS: { value: FilterValue; label: string }[] = [
  { value: 'all', label: 'Minden' },
  { value: 'szemoldok', label: 'Szemöldök' },
  { value: 'szempilla', label: 'Szempilla' },
  { value: 'csomagok', label: 'Csomagok' },
];

interface GallerySectionProps {
  items: GalleryItem[];
  loading: boolean;
  error: string | null;
  onLightboxChange?: (isOpen: boolean) => void;
}

export function GallerySection({
  items,
  loading,
  error,
  onLightboxChange,
}: GallerySectionProps) {
  const [activeFilter, setActiveFilter] = useState<FilterValue>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredItems =
    activeFilter === 'all' ? items : items.filter((item) => item.category === activeFilter);

  useEffect(() => {
    onLightboxChange?.(lightboxIndex !== null);
  }, [lightboxIndex, onLightboxChange]);

  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight' && filteredItems.length > 1) {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % filteredItems.length));
      } else if (e.key === 'ArrowLeft' && filteredItems.length > 1) {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length,
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, filteredItems.length]);

  const activeItem = lightboxIndex !== null ? filteredItems[lightboxIndex] ?? null : null;

  return (
    <section id="galeria" className="py-14 sm:py-16 lg:py-24 border-b border-[#E5DDD3] bg-[#F5EFE7]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8">
        {/* Fejléc és érintésbarát szűrőfülek */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 sm:pb-8 border-b border-[#DED3C6]">
          <div>
            <p className="text-sm tracking-wide text-[#7D6E63] mb-2">Munkáim</p>
            <h2 className="font-serif text-[clamp(2.1rem,7vw,3rem)] leading-none text-[#2B231E]">
              Előtte – Utána galéria
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Kezelési kategória szűrő"
            className="flex items-center gap-1 p-1 bg-[#EAE2D7] rounded-lg overflow-x-auto no-scrollbar max-w-full self-start md:self-auto"
          >
            {FILTER_OPTIONS.map((opt) => {
              const isSelected = activeFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setActiveFilter(opt.value);
                    setLightboxIndex(null);
                  }}
                  className={`px-3.5 min-h-[44px] text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#FAF7F2] text-[#2B231E] shadow-xs'
                      : 'text-[#5C5048] hover:text-[#2B231E]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Betöltés, hiba vagy üres állapot */}
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 pt-8 sm:pt-10">
            {[0, 1].map((skeleton) => (
              <div
                key={skeleton}
                className="rounded-xl border border-[#E2D8CC] bg-[#FAF7F2] p-4 space-y-4 animate-pulse"
              >
                <div className="grid grid-cols-2 gap-2">
                  <div className="aspect-square sm:aspect-[4/3] bg-[#EAE2D7] rounded-lg" />
                  <div className="aspect-square sm:aspect-[4/3] bg-[#EAE2D7] rounded-lg" />
                </div>
                <div className="h-4 w-1/3 bg-[#EAE2D7] rounded" />
                <div className="h-5 w-2/3 bg-[#EAE2D7] rounded" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="py-14 text-center">
            <p className="text-base text-[#7A3B2E]">{error}</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="py-14 px-5 text-center border border-dashed border-[#D6CABC] rounded-xl mt-8 bg-[#FAF7F2]/60">
            <p className="font-serif text-2xl text-[#2B231E] mb-2">
              Ebben a kategóriában még nincs feltöltött képpár
            </p>
            <p className="text-base text-[#6E6259]">
              Válassz másik szűrőt, vagy nézz vissza hamarosan a friss munkákért.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 pt-8 sm:pt-10">
            {filteredItems.map((item, idx) => (
              <article
                key={item.id}
                className="group rounded-xl border border-[#E2D8CC] bg-[#FAF7F2] overflow-hidden transition-transform duration-200 hover:-translate-y-0.5"
              >
                {/* Mobilon is szigorúan 50%-50% egymás melletti Előtte / Utána képpár */}
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="relative w-full text-left block cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B231E]"
                  aria-label={`${item.title} nagyítása teljes képernyőn`}
                >
                  <div className="grid grid-cols-2 gap-px bg-[#E2D8CC]">
                    <div className="relative aspect-square sm:aspect-[4/3] overflow-hidden bg-[#EFE8DF]">
                      <ResilientImage
                        src={resolveAssetUrl(item.beforeUrl)}
                        alt={`${item.title} — előtte`}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                      <div className="absolute inset-x-0 bottom-0 h-14 sm:h-16 bg-gradient-to-t from-[#1E1814]/85 via-[#1E1814]/35 to-transparent pointer-events-none" />
                      <span className="absolute left-3 bottom-2.5 text-xs sm:text-sm font-medium tracking-wide text-[#FAF7F2]">
                        Előtte
                      </span>
                    </div>

                    <div className="relative aspect-square sm:aspect-[4/3] overflow-hidden bg-[#EFE8DF]">
                      <ResilientImage
                        src={resolveAssetUrl(item.afterUrl)}
                        alt={`${item.title} — utána`}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                      <div className="absolute inset-x-0 bottom-0 h-14 sm:h-16 bg-gradient-to-t from-[#1E1814]/85 via-[#1E1814]/35 to-transparent pointer-events-none" />
                      <span className="absolute left-3 bottom-2.5 text-xs sm:text-sm font-medium tracking-wide text-[#FAF7F2]">
                        Utána
                      </span>
                    </div>
                  </div>

                  <span
                    aria-hidden="true"
                    className="absolute top-2.5 right-2.5 inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#FAF7F2]/90 text-[#2B231E] md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-150"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </span>
                </button>

                {/* Olvasható, szellős képaláírás */}
                <div className="px-5 py-4 sm:px-6 sm:py-5">
                  <div className="flex items-center gap-2 text-xs sm:text-[13px] text-[#7D6E63] mb-1">
                    <span>{CATEGORY_LABELS[item.category]}</span>
                    {item.isSample && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Bemutató referencia</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-serif text-[22px] sm:text-2xl text-[#2B231E] leading-snug">
                    {item.title}
                  </h3>
                  {item.note && (
                    <p className="mt-1.5 text-base sm:text-[15px] leading-relaxed text-[#6E6259]">
                      {item.note}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Teljes képernyős nagyítás (Lightbox) telefonon és asztalon egyaránt */}
      {activeItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-50 bg-[#1B1612]/92 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-8"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative w-full max-w-[1040px] max-h-[94dvh] overflow-y-auto bg-[#FAF7F2] rounded-xl border border-[#3E332B] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-4 py-3 sm:px-5 sm:py-4 bg-[#FAF7F2]/95 backdrop-blur-xs border-b border-[#E5DDD3]">
              <div className="min-w-0">
                <p className="text-xs text-[#7D6E63]">{CATEGORY_LABELS[activeItem.category]}</p>
                <h3 className="font-serif text-xl sm:text-2xl text-[#2B231E] truncate">
                  {activeItem.title}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {filteredItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex(
                          (lightboxIndex - 1 + filteredItems.length) % filteredItems.length,
                        )
                      }
                      aria-label="Előző képpár"
                      className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg border border-[#DED3C6] text-[#2B231E] hover:bg-[#EFE8DF] active:bg-[#E4DACD] transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setLightboxIndex((lightboxIndex + 1) % filteredItems.length)}
                      aria-label="Következő képpár"
                      className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg border border-[#DED3C6] text-[#2B231E] hover:bg-[#EFE8DF] active:bg-[#E4DACD] transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  aria-label="Bezárás"
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg bg-[#2B231E] text-[#FAF7F2] hover:bg-[#40352E] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-[#E2D8CC]">
              <div className="relative aspect-[4/3] bg-[#EFE8DF]">
                <ResilientImage
                  src={resolveAssetUrl(activeItem.beforeUrl)}
                  alt={`${activeItem.title} — előtte nagyítás`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#1E1814]/85 via-[#1E1814]/35 to-transparent pointer-events-none" />
                <span className="absolute left-4 bottom-3 text-sm font-medium text-[#FAF7F2]">
                  Előtte
                </span>
              </div>
              <div className="relative aspect-[4/3] bg-[#EFE8DF]">
                <ResilientImage
                  src={resolveAssetUrl(activeItem.afterUrl)}
                  alt={`${activeItem.title} — utána nagyítás`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#1E1814]/85 via-[#1E1814]/35 to-transparent pointer-events-none" />
                <span className="absolute left-4 bottom-3 text-sm font-medium text-[#FAF7F2]">
                  Utána
                </span>
              </div>
            </div>

            {activeItem.note && (
              <div className="px-4 py-4 sm:px-5 border-t border-[#E5DDD3] bg-[#FAF7F2]">
                <p className="text-base sm:text-sm leading-relaxed text-[#5C5048]">
                  {activeItem.note}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
