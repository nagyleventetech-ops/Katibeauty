import { ArrowRight, Instagram } from 'lucide-react';
import { resolveAssetUrl } from '../api/client';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from '../config/siteConfig';
import { ResilientImage } from './ResilientImage';

export function HeroSection() {
  return (
    <section id="top" className="border-b border-[#E5DDD3]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-8 pb-14 sm:pt-12 sm:pb-16 lg:pt-16 lg:pb-20">
        {/* Fő elrendezés: mobilon tágas egyhasábos, asztalin kéthasábos */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-1 sm:py-2">
            <div>
              <p className="text-sm tracking-wide text-[#7D6E63] mb-3 sm:mb-4">
                Szemöldök &amp; szempilla stúdió
              </p>

              <h1 className="font-serif text-[clamp(2.4rem,8.5vw,4rem)] leading-[1.08] font-normal tracking-tight text-[#2B231E] text-balance mb-5 sm:mb-6">
                Természetes harmónia, precíz vonalak.
              </h1>

              <p className="text-base sm:text-[17px] leading-[1.75] text-[#5C5048] max-w-[46ch] mb-7 sm:mb-8">
                A Katebeauty stúdióban minden kezelés a természetes adottságaidra épül: kíméletes
                koreai szempilla liftinggel és arcformához szabott szemöldök-stylinggal emeljük ki
                a tekinteted, túlzások nélkül.
              </p>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-5">
                <a
                  href="#idopontfoglalas"
                  className="inline-flex items-center justify-center gap-2.5 w-full sm:w-auto px-6 min-h-[48px] text-base sm:text-sm font-medium text-[#FAF7F2] bg-[#2B231E] rounded-lg hover:bg-[#40352E] active:scale-[0.99] transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B231E]"
                >
                  <span>Időpontfoglalás</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>

                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center sm:justify-start gap-2 w-full sm:w-auto min-h-[48px] px-4 sm:px-2 text-base sm:text-sm text-[#4A3F38] border border-[#DED3C6] sm:border-transparent rounded-lg hover:text-[#2B231E] hover:bg-[#F2ECE4] sm:hover:bg-transparent transition-colors whitespace-nowrap shrink-0"
                >
                  <Instagram className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>{INSTAGRAM_HANDLE}</span>
                </a>
              </div>
            </div>

            <div className="hidden lg:flex items-center gap-6 pt-10 text-xs text-[#7D6E63] border-t border-[#EAE2D7] mt-10">
              <span>Laminálás &amp; styling</span>
              <span aria-hidden="true">·</span>
              <span>Koreai szempilla lifting</span>
              <span aria-hidden="true">·</span>
              <span>Kombinált kezelések</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full aspect-[4/3] lg:aspect-auto lg:min-h-[480px] rounded-xl overflow-hidden border border-[#E2D8CC] bg-[#EFE8DF]">
              <ResilientImage
                src={resolveAssetUrl('/src/assets/images/hero_katebeauty_editorial_1796860584354.jpg')}
                alt="Katebeauty természetes szemöldök-laminálás és szempilla lifting eredmény"
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>
        </div>

        {/* Kiemelt pillérek mobilon is jól olvasható betűmérettel */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 sm:gap-8 pt-10 sm:pt-12 mt-10 sm:mt-12 border-t border-[#E5DDD3]">
          <div>
            <p className="font-serif text-[22px] sm:text-xl text-[#2B231E] mb-1.5">
              01. Szemöldök styling
            </p>
            <p className="text-base sm:text-[15px] leading-[1.7] text-[#6E6259]">
              Személyre szabott ív, kíméletes laminálás és tartós festés a rendezett, dús hatásért.
            </p>
          </div>
          <div>
            <p className="font-serif text-[22px] sm:text-xl text-[#2B231E] mb-1.5">
              02. Koreai lifting
            </p>
            <p className="text-base sm:text-[15px] leading-[1.7] text-[#6E6259]">
              Tápláló összetevőkkel dolgozó eljárás, amely tőből emeli meg és íveli a saját pillákat.
            </p>
          </div>
          <div>
            <p className="font-serif text-[22px] sm:text-xl text-[#2B231E] mb-1.5">
              03. Ápoló figyelem
            </p>
            <p className="text-base sm:text-[15px] leading-[1.7] text-[#6E6259]">
              Nyugodt, esztétikus környezetben, kapkodás nélkül készül el minden munka.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
