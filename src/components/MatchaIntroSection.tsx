import { useEffect, useRef } from 'react';
import { INTRO_PILLARS, POWDER_SPLASH_IMAGE } from '../data/matchaData';
import { gsap, prefersReducedMotion } from '../lib/gsapSetup';
import { ResilientImage } from './ResilientImage';

export function MatchaIntroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const powderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.intro-pillar-card', {
        y: 30,
        opacity: 0,
        duration: 0.7,
        stagger: 0.14,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 82%',
          once: true,
        },
      });

      if (powderRef.current) {
        gsap.fromTo(
          powderRef.current,
          { yPercent: -5 },
          {
            yPercent: 6,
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
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="what-is-matcha"
      className="relative bg-white overflow-hidden pt-20 sm:pt-24 pb-60 sm:pb-68 lg:pb-72"
    >
      {/* Left & Right Matcha Powder Brush Edges on Pure White */}
      <div
        ref={powderRef}
        className="absolute inset-0 pointer-events-none select-none overflow-hidden will-change-transform"
      >
        <ResilientImage
          src={POWDER_SPLASH_IMAGE}
          alt=""
          className="w-full h-full object-cover object-center mix-blend-multiply opacity-95"
        />
        {/* Clean White Center Veil to Keep 3 Columns Crisp */}
        <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[84%] md:w-[72%] bg-gradient-to-r from-transparent via-white/95 to-transparent" />
      </div>

      {/* 3-Column Centered Editorial Grid */}
      <div className="relative z-10 max-w-[1400px] mx-auto px-6 sm:px-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-16 text-center">
          {INTRO_PILLARS.map((pillar) => (
            <div
              key={pillar.id}
              className="intro-pillar-card flex flex-col items-center will-change-transform"
            >
              <h2 className="text-lg sm:text-xl font-medium tracking-[0.14em] uppercase text-[#333333]">
                {pillar.title}
              </h2>
              <p className="mt-4 text-base sm:text-[17px] leading-[1.75] text-[#6A6E66] max-w-[380px]">
                {pillar.summary}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
