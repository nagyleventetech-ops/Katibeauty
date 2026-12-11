import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { INSTAGRAM_URL } from '../config/siteConfig';

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header className="relative md:sticky md:top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-sm border-b border-[#E5DDD3]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* 1. zóna: Márkanév */}
        <a
          href="#top"
          className="font-serif text-[26px] font-medium tracking-tight text-[#2B231E] whitespace-nowrap shrink-0 min-h-[44px] inline-flex items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2B231E]"
        >
          Katebeauty
        </a>

        {/* 2. zóna: Asztali navigációs linkek */}
        <nav
          aria-label="Fő navigáció"
          className="hidden md:flex items-center gap-7 text-sm text-[#5C5048]"
        >
          <a
            href="#bemutatkozas"
            className="hover:text-[#2B231E] hover:underline underline-offset-4 decoration-[#C4B6A6] transition-colors whitespace-nowrap shrink-0 py-2"
          >
            Bemutatkozás
          </a>
          <a
            href="#arlista"
            className="hover:text-[#2B231E] hover:underline underline-offset-4 decoration-[#C4B6A6] transition-colors whitespace-nowrap shrink-0 py-2"
          >
            Árlista
          </a>
          <a
            href="#galeria"
            className="hover:text-[#2B231E] hover:underline underline-offset-4 decoration-[#C4B6A6] transition-colors whitespace-nowrap shrink-0 py-2"
          >
            Galéria
          </a>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#2B231E] hover:underline underline-offset-4 decoration-[#C4B6A6] transition-colors whitespace-nowrap shrink-0 py-2"
          >
            Instagram
          </a>
        </nav>

        {/* 3. zóna: Elsődleges művelet + mobil menü gomb */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="#idopontfoglalas"
            className="hidden sm:inline-flex items-center justify-center px-5 min-h-[44px] text-[13px] font-medium text-[#FAF7F2] bg-[#2B231E] rounded-md hover:bg-[#40352E] transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B231E]"
          >
            Időpontfoglalás
          </a>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-[#2B231E] rounded-lg hover:bg-[#EFE8DF] active:bg-[#E4DACD] transition-colors"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Menü bezárása' : 'Menü megnyitása'}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobil lenyíló menü hüvelykujj-barát sorokkal */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#FAF7F2] border-b border-[#E5DDD3] px-4 py-3 space-y-1">
          <a
            href="#bemutatkozas"
            onClick={handleLinkClick}
            className="flex items-center min-h-[48px] px-2 text-base text-[#3F352E] border-b border-[#EFE8DF]"
          >
            Bemutatkozás
          </a>
          <a
            href="#arlista"
            onClick={handleLinkClick}
            className="flex items-center min-h-[48px] px-2 text-base text-[#3F352E] border-b border-[#EFE8DF]"
          >
            Árlista
          </a>
          <a
            href="#galeria"
            onClick={handleLinkClick}
            className="flex items-center min-h-[48px] px-2 text-base text-[#3F352E] border-b border-[#EFE8DF]"
          >
            Galéria
          </a>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleLinkClick}
            className="flex items-center min-h-[48px] px-2 text-base text-[#3F352E] border-b border-[#EFE8DF]"
          >
            Instagram (@beautybox.bykate)
          </a>
          <div className="pt-3 pb-2">
            <a
              href="#idopontfoglalas"
              onClick={handleLinkClick}
              className="flex items-center justify-center w-full min-h-[48px] text-base font-medium text-[#FAF7F2] bg-[#2B231E] rounded-lg"
            >
              Időpontfoglalás
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
