import { ShoppingBag } from 'lucide-react';
import { BRAND_LOGO_IMAGE } from '../data/matchaData';

export type PageRoute = 'home' | 'what-is-matcha' | 'benefits' | 'order-now' | 'admin';

interface TopBarProps {
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  cartCount: number;
  onOpenCart: () => void;
  variant?: 'overlay' | 'solid';
}

const NAV_ITEMS: { id: PageRoute; label: string; href: string }[] = [
  { id: 'home', label: 'Homepage', href: '#home' },
  { id: 'what-is-matcha', label: 'What is Matcha?', href: '#what-is-matcha' },
  { id: 'benefits', label: 'Benefits of Matcha', href: '#benefits' },
  { id: 'order-now', label: 'Order Now', href: '#order-now' },
];

export function TopBar({
  activePage,
  onNavigate,
  cartCount,
  onOpenCart,
  variant = 'overlay',
}: TopBarProps) {
  const headerClasses =
    variant === 'overlay'
      ? 'relative z-20 border-b border-white/15 bg-black/20 backdrop-blur-[2px]'
      : 'relative z-20 border-b border-white/10 bg-[#1D241B]';

  const leftNavItems = NAV_ITEMS.slice(0, 2);
  const rightNavItems = NAV_ITEMS.slice(2);

  return (
    <header className={headerClasses}>
      <div className="max-w-[1480px] mx-auto px-6 sm:px-10 h-24 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
        {/* Left Zone: First Two Nav Links Aligned Toward Center Logo */}
        <nav
          aria-label="Primary Navigation Left"
          className="hidden lg:flex items-center justify-end pr-4 xl:pr-10 gap-5 xl:gap-10 text-[12px] xl:text-[13px] font-medium tracking-[0.12em] xl:tracking-[0.14em] uppercase text-white/90"
        >
          {leftNavItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.id);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#72B628] underline underline-offset-8 decoration-2'
                    : 'text-white/90 hover:text-[#72B628]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
        <div className="lg:hidden" aria-hidden="true" />

        {/* Center Zone: 1031matcha Gold Crest Logo */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('home');
          }}
          aria-label="1031matcha Homepage"
          className="justify-self-center flex items-center justify-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#72B628] rounded-full"
        >
          <span className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white shadow-md ring-1 ring-white/40 overflow-hidden flex items-center justify-center shrink-0 transition-transform duration-200 hover:scale-105">
            <img
              src={BRAND_LOGO_IMAGE}
              alt="1031matcha logo"
              className="w-full h-full object-contain scale-[1.24]"
            />
          </span>
        </a>

        {/* Right Zone: Remaining Two Nav Links + Order Matcha Button */}
        <div className="flex items-center justify-end lg:justify-between pl-0 lg:pl-4 xl:pl-10 gap-4">
          <nav
            aria-label="Primary Navigation Right"
            className="hidden lg:flex items-center gap-5 xl:gap-10 text-[12px] xl:text-[13px] font-medium tracking-[0.12em] xl:tracking-[0.14em] uppercase text-white/90"
          >
            {rightNavItems.map((item) => {
              const isActive = activePage === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.id);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-[#72B628] underline underline-offset-8 decoration-2'
                      : 'text-white/90 hover:text-[#72B628]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Order Matcha, shopping bag with ${cartCount} items`}
            className="inline-flex items-center gap-2 px-4 sm:px-5 xl:px-6 py-3 bg-[#72B628] hover:bg-[#619E20] text-white text-[12px] xl:text-[13px] font-semibold tracking-[0.12em] uppercase rounded-[2px] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Order Matcha</span>
            {cartCount > 0 && (
              <span className="tabular-nums font-bold">({cartCount})</span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Route Switcher */}
      <nav
        aria-label="Mobile Navigation"
        className="flex lg:hidden items-center justify-center gap-5 px-4 py-2.5 border-t border-white/10 overflow-x-auto text-[11px] font-medium tracking-[0.12em] uppercase"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activePage === item.id;
          return (
            <a
              key={item.id}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.id);
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`whitespace-nowrap shrink-0 ${
                isActive ? 'text-[#72B628] font-semibold' : 'text-white/80'
              }`}
            >
              {item.label}
            </a>
          );
        })}
      </nav>
    </header>
  );
}
