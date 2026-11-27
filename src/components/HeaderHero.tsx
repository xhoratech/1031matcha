import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { HERO_SLIDES } from '../data/matchaData';
import { gsap, prefersReducedMotion } from '../lib/gsapSetup';
import { ResilientImage } from './ResilientImage';
import { PageRoute, TopBar } from './TopBar';

interface HeaderHeroProps {
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  cartCount: number;
  onOpenCart: () => void;
}

export function HeaderHero({
  activePage,
  onNavigate,
  cartCount,
  onOpenCart,
}: HeaderHeroProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const currentSlide = HERO_SLIDES[slideIndex];

  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const sealRingRef = useRef<SVGCircleElement>(null);
  const sealWrapRef = useRef<HTMLDivElement>(null);

  const handlePrev = () => {
    setSlideIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleNext = () => {
    setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  // Seal entrance & gentle continuous ring rotation
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      if (sealWrapRef.current) {
        gsap.from(sealWrapRef.current, {
          scale: 0.75,
          opacity: 0,
          duration: 0.7,
          delay: 0.25,
          ease: 'back.out(1.6)',
        });
      }
      if (sealRingRef.current) {
        gsap.to(sealRingRef.current, {
          rotation: 360,
          transformOrigin: '50% 50%',
          duration: 36,
          repeat: -1,
          ease: 'none',
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Slide entrance & Ken Burns background settle
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      if (bgRef.current) {
        gsap.fromTo(
          bgRef.current,
          { scale: 1.07, opacity: 0.85 },
          { scale: 1, opacity: 1, duration: 1.15, ease: 'power3.out' }
        );
      }

      if (headlineRef.current) {
        const lines = headlineRef.current.querySelectorAll('.hero-line');
        gsap.fromTo(
          lines,
          { y: 38, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.11,
            ease: 'power3.out',
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [slideIndex]);

  return (
    <section ref={sectionRef} id="top" className="relative w-full">
      {/* Full-Bleed Hero Stage */}
      <div className="relative min-h-[680px] sm:min-h-[760px] lg:min-h-[860px] flex flex-col justify-between overflow-hidden bg-[#1D241B]">
        <div ref={bgRef} className="absolute inset-0 will-change-transform">
          <ResilientImage
            src={currentSlide.image}
            alt={`${currentSlide.headlineLine1} ${currentSlide.headlineLine2} 1031matcha`}
            className="w-full h-full object-cover object-center"
          />
        </div>

        {/* Measured Contrast Scrim */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/30 to-black/50 pointer-events-none" />

        <TopBar
          activePage={activePage}
          onNavigate={onNavigate}
          cartCount={cartCount}
          onOpenCart={onOpenCart}
          variant="overlay"
        />

        {/* Center Ultra-Light Hero Headline + Slider Chevrons */}
        <div className="relative z-10 flex-1 flex items-center justify-center px-12 sm:px-20 pb-12">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous hero slide"
            className="absolute left-4 sm:left-10 top-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center text-white/75 hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#72B628] rounded-full"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <div className="text-center max-w-5xl mx-auto overflow-hidden">
            <h1
              ref={headlineRef}
              className="font-extralight text-white text-6xl sm:text-8xl lg:text-[120px] leading-[1.04] tracking-[0.06em] uppercase"
            >
              <span className="hero-line block will-change-transform">
                {currentSlide.headlineLine1}
              </span>
              <span className="hero-line block will-change-transform">
                {currentSlide.headlineLine2}
              </span>
            </h1>
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next hero slide"
            className="absolute right-4 sm:right-10 top-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center text-white/75 hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#72B628] rounded-full"
          >
            <ChevronRight className="w-7 h-7" />
          </button>
        </div>
      </div>

      {/* Signature Straddling Circular "CERTIFIED 100% ORGANIC" Seal */}
      <div
        aria-label="Certified 100% Organic 1031matcha"
        className="relative z-20 flex justify-center -mt-16 pointer-events-none"
      >
        <div
          ref={sealWrapRef}
          className="w-32 h-32 rounded-full bg-[#72B628] shadow-md flex items-center justify-center border-4 border-white/95 will-change-transform"
        >
          <svg
            viewBox="0 0 100 100"
            className="w-full h-full p-1 text-white"
            aria-hidden="true"
          >
            <circle
              ref={sealRingRef}
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="3 2"
              opacity="0.85"
            />
            <text
              x="50"
              y="31"
              textAnchor="middle"
              fill="currentColor"
              fontSize="7.5"
              fontWeight="600"
              letterSpacing="1.4"
            >
              CERTIFIED
            </text>
            <text
              x="50"
              y="40"
              textAnchor="middle"
              fill="currentColor"
              fontSize="7"
              fontWeight="500"
            >
              100%
            </text>
            <rect x="14" y="43" width="72" height="17" rx="2" fill="white" />
            <text
              x="50"
              y="55"
              textAnchor="middle"
              fill="#72B628"
              fontSize="11.5"
              fontWeight="700"
              letterSpacing="0.8"
            >
              ORGANIC
            </text>
            <text
              x="50"
              y="72"
              textAnchor="middle"
              fill="currentColor"
              fontSize="6.5"
              fontWeight="600"
              letterSpacing="1.2"
            >
              1031MATCHA
            </text>
          </svg>
        </div>
      </div>
    </section>
  );
}
