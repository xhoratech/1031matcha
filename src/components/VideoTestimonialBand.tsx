import { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import {
  KYUSU_VIDEO_IMAGE,
  MatchaVideoId,
  TESTIMONIALS,
  VIDEO_GUIDES,
} from '../data/matchaData';
import { gsap, prefersReducedMotion } from '../lib/gsapSetup';
import { ResilientImage } from './ResilientImage';

interface VideoTestimonialBandProps {
  onOpenVideo: (videoId?: MatchaVideoId) => void;
}

export function VideoTestimonialBand({ onOpenVideo }: VideoTestimonialBandProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = TESTIMONIALS[activeIndex];

  const sectionRef = useRef<HTMLElement>(null);
  const videoCardRef = useRef<HTMLDivElement>(null);
  const quoteWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      if (videoCardRef.current) {
        gsap.from(videoCardRef.current, {
          y: 44,
          scale: 0.96,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: videoCardRef.current,
            start: 'top 88%',
            once: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      if (quoteWrapRef.current) {
        gsap.fromTo(
          quoteWrapRef.current,
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45, ease: 'power2.out' }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [activeIndex]);

  return (
    <section
      ref={sectionRef}
      id="benefits"
      className="relative bg-gradient-to-br from-[#2B251A] via-[#514830] to-[#7D754A] text-white pt-10 pb-28 sm:pb-32"
    >
      {/* Subtle Giant Quotation Marks Watermark in Background */}
      <div
        aria-hidden="true"
        className="absolute inset-0 overflow-hidden pointer-events-none select-none"
      >
        <span className="absolute -bottom-16 left-6 sm:left-20 text-[300px] sm:text-[400px] leading-none font-serif text-white/[0.05]">
          &ldquo;
        </span>
        <span className="absolute top-8 right-6 sm:right-20 text-[300px] sm:text-[400px] leading-none font-serif text-white/[0.05]">
          &rdquo;
        </span>
      </div>

      <div className="relative z-10 max-w-[1120px] mx-auto px-6 sm:px-10">
        {/* Straddling Video Card — Home Guide: How to Make Matcha */}
        <div
          ref={videoCardRef}
          className="-mt-48 sm:-mt-56 relative shadow-2xl overflow-hidden bg-[#1D1912] will-change-transform"
        >
          <button
            type="button"
            onClick={() => onOpenVideo('how-to-make-matcha')}
            aria-label="Play how to make matcha at home video guide"
            className="group relative block w-full aspect-[16/9] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#72B628]"
          >
            <ResilientImage
              src={KYUSU_VIDEO_IMAGE}
              alt="Artisan hands preparing ceremonial matcha with kyusu teapot and bamboo chasen"
              className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent group-hover:from-black/65 transition-colors" />

            {/* Centered Green Circular Play Button */}
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#72B628] group-hover:bg-[#619E20] text-white flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-110">
              <Play className="w-8 h-8 fill-current ml-1" />
            </span>

            <span className="absolute left-5 bottom-5 text-left">
              <span className="block text-[11px] font-semibold tracking-[0.18em] uppercase text-[#A4DF5C]">
                Home Tutorial Video · 04:32
              </span>
              <span className="block text-sm sm:text-base font-medium text-white mt-0.5">
                How to Make Matcha Green Tea at Home (3 Ways)
              </span>
            </span>
          </button>
        </div>

        {/* 3 Curated Video Links Strip */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          {VIDEO_GUIDES.map((guide, index) => (
            <div
              key={guide.id}
              className="bg-black/25 hover:bg-black/35 border border-white/12 p-4 flex flex-col justify-between gap-3 transition-colors"
            >
              <button
                type="button"
                onClick={() => onOpenVideo(guide.id)}
                className="group text-left flex items-start gap-3 cursor-pointer"
              >
                <span className="w-9 h-9 rounded-full bg-[#72B628] group-hover:bg-[#619E20] text-white flex items-center justify-center shrink-0 mt-0.5 transition-transform group-hover:scale-105">
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </span>
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#A4DF5C]">
                    0{index + 1}. {guide.shortLabel}
                  </div>
                  <div className="text-sm font-medium text-white leading-snug mt-1 group-hover:text-[#A4DF5C] transition-colors line-clamp-2">
                    {guide.title}
                  </div>
                </div>
              </button>

              <div className="pt-2.5 border-t border-white/10 flex items-center justify-between text-xs text-white/70">
                <span className="tabular-nums">{guide.duration}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Centered Editorial Testimonial Carousel */}
        <div className="mt-16 sm:mt-20 text-center max-w-3xl mx-auto">
          <div ref={quoteWrapRef} className="will-change-transform">
            <blockquote className="text-xl sm:text-2xl lg:text-[26px] italic leading-relaxed text-white/95 min-h-[104px] flex items-center justify-center">
              {current.quote}
            </blockquote>

            <div className="mt-8">
              <div className="text-sm font-semibold tracking-[0.18em] uppercase text-white">
                {current.author}
              </div>
            </div>
          </div>

          {/* Interactive Pagination Dots */}
          <div className="mt-8 flex items-center justify-center gap-3">
            {TESTIMONIALS.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Show testimonial from ${item.author}`}
                  aria-pressed={isSelected}
                  className={`w-3 h-3 rounded-full transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white scale-110'
                      : 'border border-white/60 hover:border-white'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
