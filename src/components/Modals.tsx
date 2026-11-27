import { useEffect, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { gsap, prefersReducedMotion } from '../lib/gsapSetup';
import { IntroPillar, MatchaVideoId, VIDEO_GUIDES } from '../data/matchaData';

interface PillarModalProps {
  pillar: IntroPillar | null;
  onClose: () => void;
}

export function PillarDetailModal({ pillar, onClose }: PillarModalProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!pillar || !cardRef.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 18, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.32, ease: 'power3.out' }
      );
    });
    return () => ctx.revert();
  }, [pillar]);

  if (!pillar) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
        aria-hidden="true"
      />
      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-label={pillar.extendedTitle}
        className="relative z-10 w-full max-w-lg bg-white p-7 sm:p-9 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#72B628]">
              {pillar.title}
            </p>
            <h3 className="text-2xl font-light tracking-wide text-[#2A2D28] mt-1">
              {pillar.extendedTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="w-8 h-8 hover:bg-black/5 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#72766E]">{pillar.extendedBody}</p>

        <ul className="mt-6 space-y-2.5">
          {pillar.highlights.map((point) => (
            <li key={point} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#2A2D28]">
              <Check className="w-4 h-4 text-[#72B628] shrink-0 mt-0.5" />
              <span>{point}</span>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={onClose}
          className="mt-7 w-full py-3 bg-[#222222] hover:bg-[#72B628] text-white text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer"
        >
          Close Guide
        </button>
      </div>
    </div>
  );
}

interface BrewingVideoModalProps {
  isOpen: boolean;
  initialVideoId?: MatchaVideoId;
  singleVideoOnly?: boolean;
  onClose: () => void;
}

export function BrewingVideoModal({
  isOpen,
  initialVideoId = 'how-to-make-matcha',
  singleVideoOnly = false,
  onClose,
}: BrewingVideoModalProps) {
  const [activeVideoId, setActiveVideoId] = useState<MatchaVideoId>(initialVideoId);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveVideoId(initialVideoId);
    }
  }, [isOpen, initialVideoId]);

  useEffect(() => {
    if (!isOpen || !cardRef.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 18, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.32, ease: 'power3.out' }
      );
    });
    return () => ctx.revert();
  }, [isOpen]);

  if (!isOpen) return null;

  const activeGuide =
    VIDEO_GUIDES.find((guide) => guide.id === activeVideoId) ?? VIDEO_GUIDES[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
        aria-hidden="true"
      />
      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-label={activeGuide.title}
        className="relative z-10 w-full max-w-4xl bg-[#222222] text-white overflow-hidden shadow-2xl"
      >
        {/* Top Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-white/10">
          <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[#72B628]">
            1031matcha Video Guides · {activeGuide.shortLabel}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video player"
            className="w-8 h-8 hover:bg-white/10 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Video Topic Selector */}
        {!singleVideoOnly && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-2.5 bg-[#191919] border-b border-white/10">
            <div className="flex flex-wrap items-center gap-2">
              {VIDEO_GUIDES.map((guide) => {
                const isSelected = guide.id === activeGuide.id;
                return (
                  <button
                    key={guide.id}
                    type="button"
                    onClick={() => setActiveVideoId(guide.id)}
                    className={`px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#72B628] text-white'
                        : 'bg-white/8 text-white/75 hover:bg-white/15 hover:text-white'
                    }`}
                  >
                    {guide.shortLabel}
                  </button>
                );
              })}
            </div>

            <span className="px-2.5 py-1 text-[11px] uppercase tracking-wider text-[#72B628] font-semibold">
              Video Stream
            </span>
          </div>
        )}

        {/* Main Video Stage */}
        <div className="relative aspect-[16/9] bg-black">
          <iframe
            key={activeGuide.youtubeId}
            src={`https://www.youtube.com/embed/${activeGuide.youtubeId}?rel=0&modestbranding=1`}
            title={activeGuide.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
