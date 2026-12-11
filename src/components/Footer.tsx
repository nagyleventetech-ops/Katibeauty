import { Instagram } from 'lucide-react';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, PRICE_VALID_FROM } from '../config/siteConfig';

interface FooterProps {
  onNavigateAdmin: () => void;
}

export function Footer({ onNavigateAdmin }: FooterProps) {
  return (
    <footer className="pt-12 pb-28 md:pb-12 bg-[#FAF7F2]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <p className="font-serif text-2xl text-[#2B231E]">Katebeauty</p>
          <p className="text-sm text-[#6E6259]">
            Szemöldök- és szempillakezelések · Az árak {PRICE_VALID_FROM.replace('érvényes', 'érvényesek')}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-base sm:text-sm text-[#5C5048]">
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 min-h-[44px] hover:text-[#2B231E] transition-colors"
          >
            <Instagram className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            <span>{INSTAGRAM_HANDLE}</span>
          </a>
          <span className="text-[#D2C6B8]" aria-hidden="true">
            ·
          </span>
          <a
            href="#arlista"
            className="inline-flex items-center min-h-[44px] hover:text-[#2B231E] transition-colors"
          >
            Árlista
          </a>
          <span className="text-[#D2C6B8]" aria-hidden="true">
            ·
          </span>
          <a
            href="#galeria"
            className="inline-flex items-center min-h-[44px] hover:text-[#2B231E] transition-colors"
          >
            Galéria
          </a>
          <span className="text-[#D2C6B8]" aria-hidden="true">
            ·
          </span>
          <button
            type="button"
            onClick={onNavigateAdmin}
            className="inline-flex items-center min-h-[44px] text-[#7D6E63] hover:text-[#2B231E] transition-colors cursor-pointer"
          >
            Admin felület
          </button>
        </div>
      </div>
    </footer>
  );
}
