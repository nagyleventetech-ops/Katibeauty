import { Calendar, ExternalLink, Instagram } from 'lucide-react';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from '../config/siteConfig';

interface BookingSectionProps {
  calendlyUrl: string;
}

function isSafeHttpsUrl(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function BookingSection({ calendlyUrl }: BookingSectionProps) {
  const hasValidCalendly = isSafeHttpsUrl(calendlyUrl);

  return (
    <section id="idopontfoglalas" className="py-14 sm:py-16 lg:py-24 border-b border-[#E5DDD3]">
      <div className="max-w-[1040px] mx-auto px-5 sm:px-8">
        <div className="max-w-[62ch] mb-8 sm:mb-10">
          <p className="text-sm tracking-wide text-[#7D6E63] mb-2">Online egyeztetés</p>
          <h2 className="font-serif text-[clamp(2.1rem,7vw,3rem)] leading-tight text-[#2B231E] mb-3">
            Időpontfoglalás
          </h2>
          <p className="text-base leading-[1.7] text-[#5C5048]">
            Válaszd ki a számodra legmegfelelőbb kezelést és időpontot, vagy írj bátran, ha
            kérdésed van a foglalás előtt.
          </p>
        </div>

        {hasValidCalendly ? (
          <div className="rounded-xl border border-[#DED3C6] bg-[#FFFFFF] overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3.5 bg-[#F5EFE7] border-b border-[#E5DDD3]">
              <div className="flex items-center gap-2.5 text-sm font-medium text-[#2B231E]">
                <Calendar className="w-4 h-4 text-[#6E6259]" aria-hidden="true" />
                <span>Calendly online naptár</span>
              </div>
              <a
                href={calendlyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[44px] px-2 text-sm font-medium text-[#2B231E] underline underline-offset-4 decoration-[#B5A594] hover:decoration-[#2B231E]"
              >
                <span>Megnyitás új lapon</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
            <iframe
              src={calendlyUrl}
              title="Katebeauty Calendly időpontfoglaló"
              className="w-full h-[640px] sm:h-[680px] border-0"
              loading="lazy"
            />
          </div>
        ) : (
          <div className="rounded-xl border border-[#E2D8CC] bg-[#F5EFE7] p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center">
            <div className="md:col-span-8 space-y-3">
              <div className="inline-flex items-center gap-2 text-sm text-[#7D6E63]">
                <Calendar className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                <span>Calendly időpontfoglaló</span>
              </div>
              <h3 className="font-serif text-[26px] sm:text-[28px] text-[#2B231E] leading-snug">
                Az online időpontfoglalás hamarosan elérhető
              </h3>
              <p className="text-base leading-[1.7] text-[#5C5048]">
                Az online időpontfoglalás hamarosan elérhető a Calendly rendszerén keresztül. Addig
                is érdeklődni és időpontot egyeztetni Instagramon ({INSTAGRAM_HANDLE}) tudsz.
              </p>
            </div>

            <div className="md:col-span-4 flex md:justify-end">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 w-full md:w-auto px-6 min-h-[48px] text-base sm:text-sm font-medium text-[#FAF7F2] bg-[#2B231E] rounded-lg hover:bg-[#40352E] active:scale-[0.99] transition-all whitespace-nowrap shrink-0"
              >
                <Instagram className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Üzenet Instagramon</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
