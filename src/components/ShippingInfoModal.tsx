import { RefreshCw, ShieldCheck, Truck, X } from 'lucide-react';

interface ShippingInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ShippingInfoModal({ isOpen, onClose }: ShippingInfoModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Shipping and Returns Policy"
        className="relative z-10 w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-white text-[#2A2D28] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-black/10">
          <span className="text-xs font-semibold tracking-[0.14em] uppercase text-[#2A2D28]">
            Shipping &amp; Returns
          </span>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close shipping dialog"
            className="w-8 h-8 hover:bg-black/5 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#72B628]">
              Freshness &amp; Delivery
            </p>
            <h3 className="text-2xl font-light text-[#2A2D28] mt-1">
              1031matcha Nigeria Delivery &amp; Freshness Policy
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-[#72766E] leading-relaxed">
              Every 150g pouch is stored in climate-controlled freshness for delivery across Lagos
              and nationwide in Nigeria. Lagos orders placed before 3:00 PM arrive the same day.
            </p>
          </div>

          {/* Rate Table */}
          <div className="border border-black/10 divide-y divide-black/10 text-xs">
            <div className="grid grid-cols-3 bg-[#F7F7F7] px-4 py-2.5 font-semibold uppercase tracking-wider text-[#2A2D28]">
              <span>Method</span>
              <span>Estimated Transit</span>
              <span className="text-right">Rate</span>
            </div>
            <div className="grid grid-cols-3 px-4 py-3 items-center">
              <span className="font-medium">Everywhere in Lagos</span>
              <span className="text-[#72766E]">Same day (before 3 PM)</span>
              <span className="text-right tabular-nums">₦5,000</span>
            </div>
            <div className="grid grid-cols-3 px-4 py-3 items-center">
              <span className="font-medium">Outside Lagos (Nationwide Nigeria)</span>
              <span className="text-[#72766E]">1 to 2 business days</span>
              <span className="text-right tabular-nums">₦6,500</span>
            </div>
          </div>

          {/* 3 Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="bg-[#F7F7F7] p-4 space-y-1.5">
              <Truck className="w-4 h-4 text-[#72B628]" />
              <div className="text-xs font-semibold uppercase tracking-wider">
                Lagos &amp; All Nigeria States
              </div>
              <p className="text-[11px] text-[#72766E] leading-relaxed">
                Same-day ₦5,000 rider dispatch across Lagos, plus ₦6,500 courier delivery to every
                state outside Lagos in Nigeria.
              </p>
            </div>
            <div className="bg-[#F7F7F7] p-4 space-y-1.5">
              <ShieldCheck className="w-4 h-4 text-[#72B628]" />
              <div className="text-xs font-semibold uppercase tracking-wider">
                Online Payment Only
              </div>
              <p className="text-[11px] text-[#72766E] leading-relaxed">
                Pay online by card or bank transfer at checkout. Delivery only across Lagos and
                Nigeria.
              </p>
            </div>
            <div className="bg-[#F7F7F7] p-4 space-y-1.5">
              <RefreshCw className="w-4 h-4 text-[#72B628]" />
              <div className="text-xs font-semibold uppercase tracking-wider">
                30-Day Guarantee
              </div>
              <p className="text-[11px] text-[#72766E] leading-relaxed">
                Sealed unopened 150g pouches can be exchanged or returned within 30 days.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
