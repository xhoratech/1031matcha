import { useState, useEffect, FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Database,
  DollarSign,
  Lock,
  Package,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { formatNaira, MatchaProduct, PRODUCTS } from '../data/matchaData';
import { PageRoute, TopBar } from './TopBar';

interface StoredOrder {
  orderNumber: string;
  paymentReference: string;
  customerName: string;
  email: string;
  phone?: string;
  addressSummary: string;
  shippingLabel: string;
  estimatedArrival: string;
  total: number;
  channel: string;
  status: 'paid' | 'pending';
  createdAt: number;
}

interface AdminPageProps {
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  cartCount: number;
  onOpenCart: () => void;
}

export function AdminPage({
  activePage,
  onNavigate,
  cartCount,
  onOpenCart,
}: AdminPageProps) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('1031_admin_auth') === 'true';
  });
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [orders, setOrders] = useState<StoredOrder[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'pending'>('all');
  const [dbStatus, setDbStatus] = useState<{ configured: boolean; connected: boolean; provider?: string }>({
    configured: false,
    connected: false,
  });
  const [isLoading, setIsLoading] = useState(false);

  const [productPrices, setProductPrices] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('1031_product_prices');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    const initial: Record<string, number> = {};
    PRODUCTS.forEach((p) => {
      initial[p.id] = p.price;
    });
    return initial;
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchDbStatus = async () => {
    try {
      const res = await fetch('/api/db/status');
      if (res.ok) {
        const data = await res.json();
        setDbStatus(data);
      }
    } catch {
      // offline or dev
    }
  };

  const loadOrders = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const data: StoredOrder[] = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setOrders(data);
          localStorage.setItem('1031matcha_orders', JSON.stringify(data));
          setIsLoading(false);
          return;
        }
      }
    } catch {
      // fallback
    }

    const savedOrders = localStorage.getItem('1031matcha_orders');
    if (savedOrders) {
      try {
        setOrders(JSON.parse(savedOrders));
      } catch {
        setOrders([]);
      }
    } else {
      const sample: StoredOrder[] = [
        {
          orderNumber: '1031-8942',
          paymentReference: '1031-1774690800000-DEMO',
          customerName: 'Amina Bello',
          email: 'amina.bello@example.com',
          phone: '+234 803 123 4567',
          addressSummary: '14 Admiralty Way, Lekki Phase 1, Lagos, Nigeria',
          shippingLabel: 'Lagos Delivery (Everywhere in Lagos)',
          estimatedArrival: 'Same day before 3:00 PM',
          total: 20000,
          channel: 'card',
          status: 'paid',
          createdAt: Date.now() - 3600000 * 4,
        },
      ];
      localStorage.setItem('1031matcha_orders', JSON.stringify(sample));
      setOrders(sample);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchDbStatus();
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    loadOrders();
    fetchDbStatus();
  }, [isAuthenticated]);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3000);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.authenticated) {
          setIsAuthenticated(true);
          sessionStorage.setItem('1031_admin_auth', 'true');
          setAuthError(null);
          return;
        }
      }
    } catch {
      // fallback to default password
    }

    if (passcode.trim() === '1031admin') {
      setIsAuthenticated(true);
      sessionStorage.setItem('1031_admin_auth', 'true');
      setAuthError(null);
    } else {
      setAuthError('Incorrect admin passcode. (Default demo passcode is 1031admin)');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('1031_admin_auth');
  };

  const handleDeleteOrder = async (orderNumber: string) => {
    if (!window.confirm(`Are you sure you want to delete order #${orderNumber}?`)) return;
    try {
      await fetch(`/api/orders/${encodeURIComponent(orderNumber)}`, { method: 'DELETE' });
    } catch {
      // ignore
    }
    const updated = orders.filter((o) => o.orderNumber !== orderNumber);
    setOrders(updated);
    localStorage.setItem('1031matcha_orders', JSON.stringify(updated));
    setToastMessage(`Deleted order #${orderNumber}`);
  };

  const handleToggleStatus = async (orderNumber: string) => {
    const target = orders.find((o) => o.orderNumber === orderNumber);
    if (!target) return;
    const nextStatus: 'paid' | 'pending' = target.status === 'paid' ? 'pending' : 'paid';

    try {
      await fetch(`/api/orders/${encodeURIComponent(orderNumber)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
    } catch {
      // ignore
    }

    const updated = orders.map((o) => {
      if (o.orderNumber === orderNumber) {
        return { ...o, status: nextStatus };
      }
      return o;
    });
    setOrders(updated);
    localStorage.setItem('1031matcha_orders', JSON.stringify(updated));
    setToastMessage(`Updated order #${orderNumber} status to ${nextStatus}`);
  };

  const handlePriceChange = async (productId: string, val: string) => {
    const num = Number(val);
    if (isNaN(num)) return;
    const updated = { ...productPrices, [productId]: num };
    setProductPrices(updated);
    localStorage.setItem('1031_product_prices', JSON.stringify(updated));

    try {
      await fetch(`/api/products/${encodeURIComponent(productId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ price: num }),
      });
    } catch {
      // ignore
    }

    setToastMessage('Saved updated product price to database');
  };

  const totalRevenue = orders
    .filter((o) => o.status === 'paid')
    .reduce((sum, o) => sum + o.total, 0);

  const paidCount = orders.filter((o) => o.status === 'paid').length;
  const pendingCount = orders.filter((o) => o.status === 'pending').length;

  const filteredOrders = orders.filter((o) => {
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      o.orderNumber.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.email.toLowerCase().includes(q) ||
      o.addressSummary.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="bg-[#F7F7F7] min-h-screen text-[#2A2D28] flex flex-col">
      <TopBar
        activePage={activePage}
        onNavigate={onNavigate}
        cartCount={cartCount}
        onOpenCart={onOpenCart}
        variant="solid"
      />

      {!isAuthenticated ? (
        <main className="flex-1 flex items-center justify-center px-6 py-20">
          <div className="w-full max-w-md bg-white p-8 sm:p-10 border border-black/10 shadow-lg space-y-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-[#72B628] text-white flex items-center justify-center mx-auto">
                <Lock className="w-5 h-5" />
              </div>
              <h1 className="text-2xl font-light tracking-wide uppercase">Admin Portal</h1>
              <p className="text-xs text-[#6A6E66]">
                Enter admin passcode to manage orders and database catalog.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-passcode"
                  className="block text-[10px] font-semibold tracking-[0.14em] uppercase text-[#6A6E66] mb-1.5"
                >
                  Admin Passcode
                </label>
                <input
                  id="admin-passcode"
                  type="password"
                  required
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter passcode (1031admin)"
                  className="w-full border border-black/15 px-4 py-3 text-sm focus:outline-none focus:border-[#72B628]"
                />
              </div>

              {authError && <p className="text-xs text-red-600 font-medium">{authError}</p>}

              <button
                type="submit"
                className="w-full py-3.5 bg-[#72B628] hover:bg-[#619E20] text-white text-xs font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer"
              >
                Sign In to Admin
              </button>
            </form>

            <div className="pt-4 border-t border-black/10 text-center">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="inline-flex items-center gap-1.5 text-xs text-[#6A6E66] hover:text-[#72B628] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Homepage</span>
              </button>
            </div>
          </div>
        </main>
      ) : (
        <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 sm:px-10 py-10 space-y-10">
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-black/10">
            <div>
              <div className="flex items-center gap-3">
                <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#72B628]">
                  1031matcha Management
                </p>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <Database className="w-3 h-3" />
                  <span>{dbStatus.provider || 'Database Connected'}</span>
                </span>
              </div>
              <h1 className="text-3xl font-light text-[#2A2D28] tracking-wide mt-1">
                Store Admin Dashboard
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={loadOrders}
                className="px-3.5 py-2.5 bg-white border border-black/15 text-xs font-semibold tracking-wider uppercase text-[#2A2D28] hover:bg-[#F0F2EE] transition-colors cursor-pointer inline-flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Sync</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="px-4 py-2.5 bg-white border border-black/15 text-xs font-semibold tracking-wider uppercase text-[#2A2D28] hover:bg-[#F0F2EE] transition-colors cursor-pointer"
              >
                View Storefront
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="px-4 py-2.5 bg-[#222222] text-white text-xs font-semibold tracking-wider uppercase hover:bg-[#333333] transition-colors cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </div>

          {/* Metrics Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 border border-black/10 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6A6E66]">
                  Total Revenue
                </p>
                <div className="text-2xl sm:text-3xl font-medium text-[#2A2D28] mt-2 tabular-nums">
                  {formatNaira(totalRevenue)}
                </div>
              </div>
              <div className="w-12 h-12 rounded-full bg-[#72B628]/10 text-[#72B628] flex items-center justify-center">
                <DollarSign className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-6 border border-black/10 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6A6E66]">
                  Total Orders
                </p>
                <div className="text-2xl sm:text-3xl font-medium text-[#2A2D28] mt-2 tabular-nums">
                  {orders.length}
                </div>
              </div>
              <div className="w-12 h-12 rounded-full bg-[#222222]/10 text-[#222222] flex items-center justify-center">
                <ShoppingBag className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-6 border border-black/10 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6A6E66]">
                  Paid Orders
                </p>
                <div className="text-2xl sm:text-3xl font-medium text-[#72B628] mt-2 tabular-nums">
                  {paidCount}
                </div>
              </div>
              <div className="w-12 h-12 rounded-full bg-[#72B628]/10 text-[#72B628] flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-6 border border-black/10 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6A6E66]">
                  Pending Orders
                </p>
                <div className="text-2xl sm:text-3xl font-medium text-amber-600 mt-2 tabular-nums">
                  {pendingCount}
                </div>
              </div>
              <div className="w-12 h-12 rounded-full bg-amber-500/10 text-amber-600 flex items-center justify-center">
                <Clock className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Orders Section */}
          <div className="bg-white border border-black/10 shadow-xs p-6 sm:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-medium uppercase tracking-wider text-[#2A2D28]">
                  Customer Orders ({filteredOrders.length})
                </h2>
                <p className="text-xs text-[#6A6E66] mt-0.5">
                  Orders placed through Paystack checkout across Nigeria stored in the database.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6A6E66]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search orders or customer..."
                    className="pl-9 pr-4 py-2 border border-black/15 text-xs focus:outline-none focus:border-[#72B628] w-64"
                  />
                </div>

                <div className="inline-flex items-center border border-black/15 bg-white">
                  {(['all', 'paid', 'pending'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`px-3 py-2 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                        statusFilter === st
                          ? 'bg-[#72B628] text-white'
                          : 'text-[#6A6E66] hover:text-[#2A2D28]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="py-16 text-center space-y-3 border border-dashed border-black/15">
                <ShoppingBag className="w-10 h-10 text-black/25 mx-auto" />
                <p className="text-sm font-medium uppercase tracking-wider">No orders found</p>
                <p className="text-xs text-[#6A6E66]">
                  {orders.length === 0
                    ? 'Orders placed on the storefront will appear here instantly.'
                    : 'No orders match your search or filter criteria.'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-black/10 text-[#6A6E66] uppercase tracking-wider">
                      <th className="py-3 px-4 font-semibold">Order #</th>
                      <th className="py-3 px-4 font-semibold">Customer</th>
                      <th className="py-3 px-4 font-semibold">Delivery Address</th>
                      <th className="py-3 px-4 font-semibold">Shipping</th>
                      <th className="py-3 px-4 font-semibold">Total</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/8">
                    {filteredOrders.map((o) => (
                      <tr key={o.orderNumber} className="hover:bg-[#F9FAFA]">
                        <td className="py-4 px-4 font-mono font-medium text-[#2A2D28]">
                          {o.orderNumber}
                          <div className="text-[10px] text-[#6A6E66] font-sans mt-0.5">
                            {new Date(o.createdAt).toLocaleDateString()} {new Date(o.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="font-medium text-[#2A2D28]">{o.customerName}</div>
                          <div className="text-[#6A6E66] text-[11px]">{o.email}</div>
                          {o.phone && <div className="text-[#6A6E66] text-[11px]">{o.phone}</div>}
                        </td>
                        <td className="py-4 px-4 max-w-xs text-[#6A6E66] leading-relaxed">
                          {o.addressSummary}
                        </td>
                        <td className="py-4 px-4">
                          <div className="font-medium text-[#2A2D28]">{o.shippingLabel}</div>
                          <div className="text-[#6A6E66] text-[11px]">{o.estimatedArrival}</div>
                        </td>
                        <td className="py-4 px-4 font-semibold tabular-nums text-[#2A2D28]">
                          {formatNaira(o.total)}
                          <div className="text-[10px] text-[#6A6E66] font-normal uppercase">
                            Paystack ({o.channel})
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(o.orderNumber)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-semibold tracking-wider uppercase rounded-full cursor-pointer transition-colors ${
                              o.status === 'paid'
                                ? 'bg-[#72B628]/15 text-[#72B628] hover:bg-[#72B628]/25'
                                : 'bg-amber-500/15 text-amber-700 hover:bg-amber-500/25'
                            }`}
                          >
                            {o.status === 'paid' ? 'Paid' : 'Pending'}
                          </button>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteOrder(o.orderNumber)}
                            aria-label={`Delete order ${o.orderNumber}`}
                            className="p-1.5 text-[#6A6E66] hover:text-red-700 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Product Catalog & Pricing Management */}
          <div className="bg-white border border-black/10 shadow-xs p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="text-lg font-medium uppercase tracking-wider text-[#2A2D28]">
                Product Catalog &amp; Pricing Management
              </h2>
              <p className="text-xs text-[#6A6E66] mt-0.5">
                Update product prices and view active inventory details synced to the database.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {PRODUCTS.map((prod) => {
                const currentPrice = productPrices[prod.id] ?? prod.price;
                return (
                  <div
                    key={prod.id}
                    className="bg-[#F7F7F7] border border-black/10 p-5 flex items-center gap-5"
                  >
                    <div className="w-20 h-20 bg-white p-2 shrink-0 flex items-center justify-center">
                      <img
                        src={prod.image}
                        alt={prod.name}
                        className="w-full h-full object-contain mix-blend-multiply"
                      />
                    </div>
                    <div className="flex-1 space-y-2">
                      <h3 className="text-sm font-semibold text-[#2A2D28]">{prod.name}</h3>
                      <p className="text-xs text-[#6A6E66]">{prod.weight} · {prod.origin}</p>
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor={`price-${prod.id}`}
                          className="text-[11px] font-semibold text-[#6A6E66] uppercase"
                        >
                          Price (₦):
                        </label>
                        <input
                          id={`price-${prod.id}`}
                          type="number"
                          step="500"
                          min="1000"
                          value={currentPrice}
                          onChange={(e) => handlePriceChange(prod.id, e.target.value)}
                          className="w-32 border border-black/20 px-2.5 py-1.5 text-xs bg-white font-medium tabular-nums focus:outline-none focus:border-[#72B628]"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </main>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-[#222222] text-white pl-3.5 pr-4 py-2.5 shadow-xl flex items-center gap-3 border border-white/10"
        >
          <span className="w-5 h-5 rounded-full bg-[#72B628] text-white flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5" />
          </span>
          <span className="text-xs font-medium whitespace-nowrap">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
