import { useCallback, useEffect, useState } from 'react';
import { Calendar } from 'lucide-react';
import { fetchGalleryItems, fetchPublicConfig } from './api/client';
import { AdminPage, type AdminSession } from './components/AdminPage';
import { BookingSection } from './components/BookingSection';
import { Footer } from './components/Footer';
import { GallerySection } from './components/GallerySection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { PricingSection } from './components/PricingSection';
import { StudioAboutStrip } from './components/StudioAboutStrip';
import type { GalleryItem } from './types/gallery';

function isAdminLocation(): boolean {
  if (typeof window === 'undefined') return false;
  const normalizedPath = window.location.pathname.replace(/\/+$/, '');
  const hash = window.location.hash.replace(/\/+$/, '');
  return normalizedPath.endsWith('/admin') || hash === '#/admin';
}

export default function App() {
  const [route, setRoute] = useState<'home' | 'admin'>(() =>
    isAdminLocation() ? 'admin' : 'home',
  );

  // Admin munkamenet kizárólag React memóriában tárolva
  const [adminSession, setAdminSession] = useState<AdminSession | null>(null);

  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [galleryLoading, setGalleryLoading] = useState(true);
  const [galleryError, setGalleryError] = useState<string | null>(null);
  const [calendlyUrl, setCalendlyUrl] = useState('');
  const [usingDefaultCredentialsHint, setUsingDefaultCredentialsHint] = useState(false);
  const [backendAvailable, setBackendAvailable] = useState(true);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const loadGallery = useCallback(async () => {
    try {
      setGalleryError(null);
      const items = await fetchGalleryItems();
      setGalleryItems(items);
    } catch (err) {
      setGalleryError(
        err instanceof Error ? err.message : 'Nem sikerült betölteni a galéria elemeit.',
      );
    } finally {
      setGalleryLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadGallery();
    void fetchPublicConfig().then((cfg) => {
      setCalendlyUrl(cfg.calendlyUrl);
      setUsingDefaultCredentialsHint(cfg.usingDefaultCredentials);
      setBackendAvailable(cfg.backendAvailable !== false);
    });
  }, [loadGallery]);

  useEffect(() => {
    const handleRouteChange = () => {
      setRoute(isAdminLocation() ? 'admin' : 'home');
    };
    window.addEventListener('popstate', handleRouteChange);
    window.addEventListener('hashchange', handleRouteChange);
    return () => {
      window.removeEventListener('popstate', handleRouteChange);
      window.removeEventListener('hashchange', handleRouteChange);
    };
  }, []);

  const navigateTo = (target: 'home' | 'admin') => {
    if (target === 'admin') {
      // Hash útvonal (#/admin) GitHub Pages alútvonalakon és helyi szerveren is hibátlanul működik
      if (window.location.hash !== '#/admin') {
        window.history.pushState(null, '', '#/admin');
      }
    } else {
      const basePath = window.location.pathname.replace(/\/admin\/?$/, '') || '/';
      window.history.pushState(null, '', basePath);
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  if (route === 'admin') {
    return (
      <AdminPage
        session={adminSession}
        onLoginSuccess={(nextSession) => setAdminSession(nextSession)}
        onLogout={() => setAdminSession(null)}
        items={galleryItems}
        onItemsChanged={loadGallery}
        usingDefaultCredentialsHint={usingDefaultCredentialsHint}
        backendAvailable={backendAvailable}
        onNavigateHome={() => navigateTo('home')}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#2B231E] overflow-x-clip">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <StudioAboutStrip />
        <PricingSection />
        <GallerySection
          items={galleryItems}
          loading={galleryLoading}
          error={galleryError}
          onLightboxChange={setIsLightboxOpen}
        />
        <BookingSection calendlyUrl={calendlyUrl} />
      </main>
      <Footer onNavigateAdmin={() => navigateTo('admin')} />

      {/* Mobil alsó lebegő Időpontfoglalás sáv (hüvelykujj-zónában, lightbox alatt elrejtve) */}
      {!isLightboxOpen && (
        <div className="md:hidden fixed bottom-0 inset-x-0 z-40 pointer-events-none px-4 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] bg-gradient-to-t from-[#FAF7F2] via-[#FAF7F2]/92 to-transparent">
          <a
            href="#idopontfoglalas"
            className="pointer-events-auto flex items-center justify-center gap-2.5 w-full min-h-[48px] px-5 text-base font-medium text-[#FAF7F2] bg-[#2B231E] rounded-xl shadow-lg shadow-[#2B231E]/15 active:scale-[0.98] transition-transform"
          >
            <Calendar className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Időpontfoglalás</span>
          </a>
        </div>
      )}
    </div>
  );
}
