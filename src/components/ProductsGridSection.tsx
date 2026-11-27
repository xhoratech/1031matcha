import { useEffect, useRef } from 'react';
import { Plus } from 'lucide-react';
import { DECOR_BOWL_IMAGE, formatNaira, MatchaProduct, PRODUCTS } from '../data/matchaData';
import { gsap, prefersReducedMotion } from '../lib/gsapSetup';
import { ResilientImage } from './ResilientImage';

interface ProductsGridSectionProps {
  onAddToCart: (product: MatchaProduct) => void;
  onInspectProduct: (product: MatchaProduct) => void;
}

export function ProductsGridSection({
  onAddToCart,
  onInspectProduct,
}: ProductsGridSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const decorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.home-product-card', {
        y: 34,
        opacity: 0,
        duration: 0.65,
        stagger: { amount: 0.48, from: 'start' },
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.home-product-grid',
          start: 'top 84%',
          once: true,
        },
      });

      if (decorRef.current) {
        gsap.fromTo(
          decorRef.current,
          { y: -18, rotation: 8 },
          {
            y: 24,
            rotation: 22,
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
      id="products"
      className="relative bg-white py-20 lg:py-24 overflow-hidden"
    >
      {/* Subtle Top-Right Decorative Matcha Bowl Peeking Accent */}
      <div
        ref={decorRef}
        aria-hidden="true"
        className="hidden lg:block absolute -top-10 -right-14 w-80 h-80 pointer-events-none select-none opacity-95 will-change-transform"
      >
        <ResilientImage
          src={DECOR_BOWL_IMAGE}
          alt=""
          className="w-full h-full object-contain mix-blend-multiply"
        />
      </div>

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 sm:px-12">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-light tracking-[0.14em] uppercase text-[#333333] text-center mb-16">
          Matcha Based Products
        </h2>

        {/* Centered 2-Product Showcase */}
        <div className="home-product-grid grid grid-cols-1 md:grid-cols-2 max-w-[960px] mx-auto gap-10 lg:gap-14">
          {PRODUCTS.map((product) => {
            return (
              <article
                key={product.id}
                className="home-product-card group flex flex-col items-center text-center will-change-transform"
              >
                {/* Square Neutral Studio Card */}
                <div className="relative w-full aspect-square bg-[#F7F7F7] overflow-hidden flex items-center justify-center p-7">
                  {product.onSale && (
                    <span className="absolute top-4 right-4 z-10 w-14 h-14 rounded-full bg-[#72B628] text-white text-xs font-semibold tracking-wider uppercase flex items-center justify-center shadow-xs">
                      Sale
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => onInspectProduct(product)}
                    aria-label={`Inspect ${product.name}`}
                    className="w-full h-full flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#72B628]"
                  >
                    <ResilientImage
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                    />
                  </button>

                  {/* Hover Quick-Add Action */}
                  <button
                    type="button"
                    onClick={() => onAddToCart(product)}
                    aria-label={`Add ${product.name} to bag`}
                    className="absolute inset-x-4 bottom-4 py-3 bg-[#222222]/90 hover:bg-[#72B628] text-white text-xs font-semibold tracking-[0.14em] uppercase opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 focus-visible:opacity-100 focus-visible:translate-y-0 transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add to Bag</span>
                  </button>
                </div>

                {/* Product Title & Tabular Price */}
                <button
                  type="button"
                  onClick={() => onInspectProduct(product)}
                  className="mt-5 text-base sm:text-lg font-medium text-[#2A2D28] hover:text-[#72B628] transition-colors cursor-pointer"
                >
                  {product.name}
                </button>

                <div className="mt-1.5 text-[15px] text-[#6A6E66] tabular-nums">
                  {product.originalPrice && (
                    <span className="line-through text-[#A5A9A0] mr-2">
                      {formatNaira(product.originalPrice)}
                    </span>
                  )}
                  <span className={product.onSale ? 'text-[#2A2D28] font-medium' : ''}>
                    {formatNaira(product.price)}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
