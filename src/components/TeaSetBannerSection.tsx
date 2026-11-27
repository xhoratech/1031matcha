import { useEffect, useRef } from 'react';
import { TEA_SET_BANNER_IMAGE, TEA_SET_COLLECTION_PRODUCT, MatchaProduct } from '../data/matchaData';
import { gsap, prefersReducedMotion } from '../lib/gsapSetup';
import { ResilientImage } from './ResilientImage';

interface TeaSetBannerSectionProps {
  onOrderCollection: (product: MatchaProduct) => void;
}

export function TeaSetBannerSection({ onOrderCollection }: TeaSetBannerSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      if (bgRef.current) {
        gsap.fromTo(
          bgRef.current,
          { yPercent: -8, scale: 1.08 },
          {
            yPercent: 8,
            scale: 1.08,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }

      if (contentRef.current) {
        gsap.from(contentRef.current.children, {
          y: 28,
          opacity: 0,
          duration: 0.75,
          stagger: 0.14,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            once: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-[520px] sm:min-h-[620px] flex items-center justify-center overflow-hidden bg-[#1F221D]"
    >
      <div ref={bgRef} className="absolute inset-0 will-change-transform">
        <ResilientImage
          src={TEA_SET_BANNER_IMAGE}
          alt="1031matcha complete bamboo whisk, stoneware bowl, teapot, and matcha powder collection"
          className="w-full h-full object-cover object-center"
        />
      </div>

      {/* Contrast Scrim */}
      <div className="absolute inset-0 bg-black/45 pointer-events-none" />

      {/* Centered Display Title + Crisp White CTA */}
      <div ref={contentRef} className="relative z-10 text-center px-6 py-24 max-w-4xl mx-auto">
        <h2 className="font-extralight text-5xl sm:text-7xl lg:text-[78px] tracking-[0.08em] uppercase text-white leading-[1.12]">
          <span>Matcha </span>
          <span className="text-[#72B628] font-light">Tea Set</span>
          <span className="block">Collection</span>
        </h2>

        <button
          type="button"
          onClick={() => onOrderCollection(TEA_SET_COLLECTION_PRODUCT)}
          className="mt-10 inline-flex items-center justify-center px-11 py-4 bg-white hover:bg-[#72B628] text-[#2A2D28] hover:text-white text-[13px] font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Order Matcha
        </button>
      </div>
    </section>
  );
}
