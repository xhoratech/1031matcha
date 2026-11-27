import { useEffect, useRef } from 'react';
import { ArrowUp } from 'lucide-react';
import { gsap, prefersReducedMotion } from '../lib/gsapSetup';
import { PageRoute } from './TopBar';

interface OrganicBadgesFooterProps {
  onNavigate?: (page: PageRoute) => void;
}

export function OrganicBadgesFooter({ onNavigate }: OrganicBadgesFooterProps) {
  const footerRef = useRef<HTMLElement>(null);
  const badgesGridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      if (badgesGridRef.current) {
        gsap.from(badgesGridRef.current.children, {
          y: 18,
          opacity: 0,
          duration: 0.6,
          stagger: 0.09,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: badgesGridRef.current,
            start: 'top 90%',
            once: true,
          },
        });
      }
    }, footerRef);

    return () => ctx.revert();
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer ref={footerRef}>
      {/* Dark Charcoal Organic Certification Badges Strip */}
      <div className="bg-[#333333] py-20 px-6 sm:px-12">
        <div
          ref={badgesGridRef}
          className="max-w-[1440px] mx-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-12 items-center justify-items-center text-white/45"
        >
          {/* 1. Food Natural */}
          <div className="flex flex-col items-center text-center select-none">
            <svg viewBox="0 0 80 40" className="w-16 h-8 mb-1" aria-hidden="true">
              <path
                d="M22 30 C22 18, 32 10, 32 10 C32 10, 34 22, 22 30 Z M40 28 C40 14, 48 6, 48 6 C48 6, 52 18, 40 28 Z M58 30 C58 18, 66 12, 66 12 C66 12, 68 22, 58 30 Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
            <span className="text-base tracking-[0.18em] font-light uppercase">Food</span>
            <span className="text-[9px] tracking-[0.26em] uppercase">Natural</span>
          </div>

          {/* 2. Matcha Tea */}
          <div className="flex flex-col items-center text-center select-none">
            <svg viewBox="0 0 90 36" className="w-20 h-7 mb-1" aria-hidden="true">
              <path
                d="M25 22 H60 A16 12 0 0 1 25 22 Z M12 15 H72"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              />
            </svg>
            <span className="text-lg italic font-serif tracking-wide">Matcha Tea</span>
          </div>

          {/* 3. Healthy Food */}
          <div className="flex flex-col items-center text-center select-none">
            <div className="border border-current/40 rounded-full px-5 py-2.5 flex flex-col items-center">
              <span className="text-[8px] tracking-[0.22em] uppercase">Healthy</span>
              <span className="text-sm tracking-[0.16em] font-medium uppercase">Food</span>
            </div>
          </div>

          {/* 4. Organic */}
          <div className="flex flex-col items-center text-center select-none">
            <span className="text-xl italic font-serif tracking-wide">Organic</span>
            <svg viewBox="0 0 90 16" className="w-20 h-3.5 mt-0.5" aria-hidden="true">
              <path
                d="M10 8 Q45 14 80 8"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
              />
            </svg>
          </div>

          {/* 5. Matcha Traditional */}
          <div className="col-span-2 sm:col-span-1 flex flex-col items-center text-center select-none">
            <div className="w-16 h-16 rounded-full border border-current/45 flex flex-col items-center justify-center p-2">
              <span className="text-[9px] tracking-[0.14em] font-medium uppercase">Matcha</span>
              <span className="text-[7px] tracking-[0.1em] uppercase opacity-80">Traditional</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Strip + Green Up Button */}
      <div className="bg-[#222222] text-white/60 py-6 px-6 sm:px-12 relative">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 pr-14">
          <p className="text-xs tracking-[0.12em] uppercase text-center sm:text-left">
            © 2026 1031matcha · Nationwide Delivery Across Nigeria.{' '}
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="ml-4 text-white/40 hover:text-[#72B628] transition-colors cursor-pointer underline underline-offset-4"
              >
                Admin Portal
              </button>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll back to top"
          className="absolute right-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#72B628] hover:bg-[#619E20] text-white flex items-center justify-center shadow transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      </div>
    </footer>
  );
}
