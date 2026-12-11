import { PRICE_GROUPS, PRICE_VALID_FROM } from '../config/siteConfig';

export function PricingSection() {
  return (
    <section id="arlista" className="py-14 sm:py-16 lg:py-24 border-b border-[#E5DDD3]">
      <div className="max-w-[1040px] mx-auto px-5 sm:px-8">
        {/* Fejléc */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 pb-6 sm:pb-8 border-b border-[#D8CEC1]">
          <div>
            <p className="text-sm tracking-wide text-[#7D6E63] mb-2">Kezelések &amp; díjak</p>
            <h2 className="font-serif text-[clamp(2.1rem,7vw,3rem)] leading-none text-[#2B231E]">
              Árlista
            </h2>
          </div>
          <p className="text-[15px] sm:text-sm text-[#6E6259]">
            Az árak {PRICE_VALID_FROM.replace('érvényes', 'érvényesek')}.
          </p>
        </div>

        {/* Kategóriák mobil-optimalizált sorokkal */}
        <div className="divide-y divide-[#E5DDD3]">
          {PRICE_GROUPS.map((group) => (
            <div
              key={group.id}
              className="py-9 sm:py-10 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10"
            >
              <div className="lg:col-span-4">
                <h3 className="font-serif text-[28px] text-[#2B231E] mb-2 leading-tight">
                  {group.title}
                </h3>
                <p className="text-base sm:text-[15px] leading-[1.65] text-[#6E6259] max-w-[34ch]">
                  {group.subtitle}
                </p>
              </div>

              <div className="lg:col-span-8">
                <ul className="divide-y divide-[#EAE2D7]">
                  {group.items.map((item, idx) => (
                    <li
                      key={`${group.id}-${idx}`}
                      className="py-4 first:pt-1 last:pb-1 flex items-start justify-between gap-4"
                    >
                      <div className="flex-1 min-w-0 pr-2">
                        <span className="block sm:inline text-base font-medium leading-snug text-[#2B231E]">
                          {item.name}
                        </span>
                        {item.description && (
                          <span className="block mt-1 text-sm italic leading-snug text-[#6E6259] sm:inline sm:mt-0 sm:ml-2">
                            ({item.description})
                          </span>
                        )}
                      </div>
                      <span className="text-base font-semibold text-[#2B231E] tabular-nums whitespace-nowrap shrink-0 text-right pt-0.5">
                        {item.price}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        {/* Alsó tájékoztató és hüvelykujj-barát foglalási gomb */}
        <div className="mt-4 pt-8 border-t border-[#D8CEC1] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-5">
          <p className="text-base sm:text-sm leading-relaxed text-[#6E6259]">
            Bizonytalan vagy, melyik kezelés lenne ideális? Foglalás előtt Instagramon szívesen
            segítek választani.
          </p>
          <a
            href="#idopontfoglalas"
            className="inline-flex items-center justify-center w-full sm:w-auto px-6 min-h-[48px] text-base sm:text-sm font-medium text-[#FAF7F2] bg-[#2B231E] rounded-lg hover:bg-[#40352E] active:scale-[0.99] transition-all whitespace-nowrap shrink-0"
          >
            Időpontot foglalok
          </a>
        </div>
      </div>
    </section>
  );
}
