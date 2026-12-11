import { Instagram } from 'lucide-react';
import { resolveAssetUrl } from '../api/client';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from '../config/siteConfig';
import { ResilientImage } from './ResilientImage';

export function StudioAboutStrip() {
  return (
    <section id="bemutatkozas" className="py-14 sm:py-16 lg:py-24 border-b border-[#E5DDD3] bg-[#F5EFE7]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-5">
            <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#E2D8CC] bg-[#EAE2D7]">
              <ResilientImage
                src={resolveAssetUrl('/src/assets/images/studio_katebeauty_interior_1796860585944.jpg')}
                alt="A Katebeauty stúdió letisztult, meleg hangulatú belső tere"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4 sm:space-y-5">
            <p className="text-sm tracking-wide text-[#7D6E63]">A szemléletem</p>
            <h2 className="font-serif text-[clamp(1.9rem,6vw,2.75rem)] leading-[1.14] text-[#2B231E] text-balance">
              Finom részletek, amelyek az arcod karakterét követik
            </h2>
            <p className="text-base sm:text-[16px] leading-[1.75] text-[#5C5048] max-w-[60ch]">
              Hiszek abban, hogy a legszebb szemöldök és szempilla nem elvonja a figyelmet, hanem
              természetes módon keretezi az arcot. Kezeléseim során kíméletes, bevált hatóanyagokkal
              és extra ápolással dolgozom, hogy a szálak egészségesek, fényesek és puhák maradjanak.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 text-base sm:text-sm text-[#5C5048]">
              <a
                href="#arlista"
                className="inline-flex items-center min-h-[44px] font-medium text-[#2B231E] underline underline-offset-4 decoration-[#B5A594] hover:decoration-[#2B231E] transition-colors"
              >
                Kezelések és árak megtekintése
              </a>
              <span className="hidden sm:inline text-[#C4B6A6]" aria-hidden="true">
                ·
              </span>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[44px] hover:text-[#2B231E] transition-colors"
              >
                <Instagram className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Friss munkák: {INSTAGRAM_HANDLE}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
