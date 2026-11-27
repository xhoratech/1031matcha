import 'dotenv/config';
import crypto from 'crypto';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { dbService, initDb } from './src/db/index';

interface CatalogProduct {
  id: string;
  name: string;
  priceNaira: number;
}

interface PendingOrderRecord {
  reference: string;
  orderNumber: string;
  customerName: string;
  email: string;
  phone: string;
  state: string;
  cityArea: string;
  addressSummary: string;
  shippingLabel: string;
  estimatedArrival: string;
  subtotalNaira: number;
  shippingCostNaira: number;
  totalNaira: number;
  expectedAmountKobo: number;
  items: Array<{ productId: string; name: string; quantity: number; unitPriceNaira: number }>;
  status: 'pending' | 'paid';
  createdAt: number;
}

const AUTHORITATIVE_CATALOG: Record<string, CatalogProduct> = {
  'strawberry-matcha-latte': {
    id: 'strawberry-matcha-latte',
    name: '1031matcha Strawberry Latte Mix',
    priceNaira: 15000,
  },
  'ceremonial-tin': {
    id: 'ceremonial-tin',
    name: '1031matcha Green Tea Powder',
    priceNaira: 15000,
  },
  'tea-set-collection': {
    id: 'tea-set-collection',
    name: '1031matcha Tea Set Collection',
    priceNaira: 30000,
  },
};

const NIGERIA_STATES = new Set([
  'Lagos',
  'Abuja (FCT)',
  'Abia',
  'Adamawa',
  'Akwa Ibom',
  'Anambra',
  'Bauchi',
  'Bayelsa',
  'Benue',
  'Borno',
  'Cross River',
  'Delta',
  'Ebonyi',
  'Edo',
  'Ekiti',
  'Enugu',
  'Gombe',
  'Imo',
  'Jigawa',
  'Kaduna',
  'Kano',
  'Katsina',
  'Kebbi',
  'Kogi',
  'Kwara',
  'Nasarawa',
  'Niger',
  'Ogun',
  'Ondo',
  'Osun',
  'Oyo',
  'Plateau',
  'Rivers',
  'Sokoto',
  'Taraba',
  'Yobe',
  'Zamfara',
]);

const LAGOS_SHIPPING_FEE = 5000;
const OUTSIDE_LAGOS_SHIPPING_FEE = 6500;
const PAYSTACK_API_BASE = 'https://api.paystack.co';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REFERENCE_REGEX = /^[a-zA-Z0-9_-]{6,80}$/;

const pendingOrders = new Map<string, PendingOrderRecord>();

function getPaystackSecretKey(): string {
  return (process.env.PAYSTACK_SECRET_KEY ?? '').trim();
}

function resolveCallbackUrl(req: Request): string {
  const configuredAppUrl = (process.env.APP_URL ?? '').trim();
  if (configuredAppUrl.startsWith('https://') || configuredAppUrl.startsWith('http://')) {
    return configuredAppUrl.replace(/\/+$/, '');
  }
  const forwardedProto = req.get('x-forwarded-proto');
  const protocol = forwardedProto ? forwardedProto.split(',')[0].trim() : req.protocol;
  const host = req.get('x-forwarded-host') || req.get('host');
  if (host) {
    return `${protocol}://${host}`;
  }
  return 'http://localhost:3000';
}

function pruneStaleOrders(): void {
  const cutoff = Date.now() - 24 * 60 * 60 * 1000;
  for (const [key, order] of pendingOrders.entries()) {
    if (order.createdAt < cutoff) {
      pendingOrders.delete(key);
    }
  }
}

async function startServer() {
  await initDb();

  const app = express();
  app.set('trust proxy', true);

  // Paystack webhook endpoint must read raw JSON body for HMAC-SHA512 verification
  app.post(
    '/api/paystack/webhook',
    express.raw({ type: 'application/json', limit: '128kb' }),
    async (req: Request, res: Response) => {
      const secretKey = getPaystackSecretKey();
      if (!secretKey) {
        return res.status(503).json({ error: 'Paystack is not configured.' });
      }

      const signatureHeader = req.get('x-paystack-signature') ?? '';
      if (!Buffer.isBuffer(req.body) || !signatureHeader) {
        return res.status(400).json({ error: 'Invalid webhook payload or signature.' });
      }

      const expectedSignature = crypto
        .createHmac('sha512', secretKey)
        .update(req.body)
        .digest('hex');

      const sigBuffer = Buffer.from(signatureHeader, 'utf8');
      const expectedBuffer = Buffer.from(expectedSignature, 'utf8');
      if (
        sigBuffer.length !== expectedBuffer.length ||
        !crypto.timingSafeEqual(sigBuffer, expectedBuffer)
      ) {
        return res.status(401).json({ error: 'Invalid Paystack signature.' });
      }

      try {
        const event = JSON.parse(req.body.toString('utf8')) as {
          event?: string;
          data?: { reference?: string; status?: string; amount?: number; currency?: string };
        };

        if (
          event.event === 'charge.success' &&
          event.data?.status === 'success' &&
          event.data?.currency === 'NGN' &&
          typeof event.data?.reference === 'string'
        ) {
          const order = pendingOrders.get(event.data.reference);
          if (order && Number(event.data.amount) >= order.expectedAmountKobo) {
            order.status = 'paid';
            await dbService.saveOrder(
              {
                orderNumber: order.orderNumber,
                paymentReference: order.reference,
                customerName: order.customerName,
                email: order.email,
                phone: order.phone,
                state: order.state,
                cityArea: order.cityArea,
                addressSummary: order.addressSummary,
                shippingLabel: order.shippingLabel,
                estimatedArrival: order.estimatedArrival,
                total: order.totalNaira,
                channel: 'webhook',
                status: 'paid',
                createdAt: order.createdAt,
              },
              order.items
            );
          }
        }
      } catch {
        return res.status(400).json({ error: 'Malformed webhook JSON.' });
      }

      return res.status(200).json({ received: true });
    }
  );

  app.use(express.json({ limit: '64kb' }));

  // Database Connection Status Endpoint
  app.get('/api/db/status', (_req: Request, res: Response) => {
    return res.json({
      configured: dbService.isConfigured(),
      connected: dbService.isConnected(),
      provider: dbService.isConnected() ? 'PostgreSQL (Supabase/Drizzle)' : 'In-Memory Store',
    });
  });

  // Orders REST API
  app.get('/api/orders', async (_req: Request, res: Response) => {
    try {
      const orders = await dbService.getAllOrders();
      return res.json(orders);
    } catch {
      return res.status(500).json({ error: 'Failed to retrieve orders.' });
    }
  });

  app.patch('/api/orders/:orderNumber', async (req: Request, res: Response) => {
    try {
      const orderNumber = req.params.orderNumber;
      const status = typeof req.body?.status === 'string' ? req.body.status : 'paid';
      const success = await dbService.updateOrderStatus(orderNumber, status);
      return res.json({ success });
    } catch {
      return res.status(500).json({ error: 'Failed to update order status.' });
    }
  });

  app.delete('/api/orders/:orderNumber', async (req: Request, res: Response) => {
    try {
      const orderNumber = req.params.orderNumber;
      const success = await dbService.deleteOrder(orderNumber);
      return res.json({ success });
    } catch {
      return res.status(500).json({ error: 'Failed to delete order.' });
    }
  });

  // Products REST API
  app.get('/api/products', async (_req: Request, res: Response) => {
    try {
      const products = await dbService.getAllProducts();
      return res.json(products);
    } catch {
      return res.status(500).json({ error: 'Failed to retrieve products.' });
    }
  });

  app.patch('/api/products/:id', async (req: Request, res: Response) => {
    try {
      const id = req.params.id;
      const price = Number(req.body?.price);
      if (!Number.isInteger(price) || price < 100) {
        return res.status(400).json({ error: 'Invalid price value.' });
      }
      const success = await dbService.updateProductPrice(id, price);
      return res.json({ success });
    } catch {
      return res.status(500).json({ error: 'Failed to update product price.' });
    }
  });

  // Admin Auth API
  app.post('/api/admin/login', async (req: Request, res: Response) => {
    try {
      const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
      const valid = await dbService.verifyAdminPasscode(passcode);
      if (valid) {
        return res.json({ authenticated: true });
      }
      return res.status(401).json({ authenticated: false, error: 'Incorrect admin passcode.' });
    } catch {
      return res.status(500).json({ error: 'Failed to process admin login.' });
    }
  });

  // Paystack Initialize
  app.post('/api/paystack/initialize', async (req: Request, res: Response) => {
    try {
      const secretKey = getPaystackSecretKey();
      if (!secretKey) {
        return res.status(503).json({
          error:
            'Paystack is not configured yet. Add PAYSTACK_SECRET_KEY in Settings -> Secrets to enable live checkout.',
        });
      }

      const body = req.body as {
        items?: Array<{ productId?: unknown; quantity?: unknown }>;
        customer?: {
          fullName?: unknown;
          email?: unknown;
          phone?: unknown;
          state?: unknown;
          cityArea?: unknown;
          address?: unknown;
        };
      };

      if (!Array.isArray(body?.items) || body.items.length === 0 || body.items.length > 20) {
        return res.status(400).json({ error: 'Your shopping bag is empty or invalid.' });
      }

      const normalizedItems: PendingOrderRecord['items'] = [];
      let subtotalNaira = 0;

      for (const entry of body.items) {
        if (typeof entry?.productId !== 'string') {
          return res.status(400).json({ error: 'Invalid product selected.' });
        }
        const catalogItem = AUTHORITATIVE_CATALOG[entry.productId];
        if (!catalogItem) {
          return res.status(400).json({ error: 'Unknown product in bag.' });
        }
        const quantity = Number(entry.quantity);
        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
          return res.status(400).json({ error: 'Invalid product quantity.' });
        }

        subtotalNaira += catalogItem.priceNaira * quantity;
        normalizedItems.push({
          productId: catalogItem.id,
          name: catalogItem.name,
          quantity,
          unitPriceNaira: catalogItem.priceNaira,
        });
      }

      const fullName =
        typeof body?.customer?.fullName === 'string' ? body.customer.fullName.trim() : '';
      const email =
        typeof body?.customer?.email === 'string' ? body.customer.email.trim().toLowerCase() : '';
      const phone = typeof body?.customer?.phone === 'string' ? body.customer.phone.trim() : '';
      const state = typeof body?.customer?.state === 'string' ? body.customer.state.trim() : '';
      const cityArea =
        typeof body?.customer?.cityArea === 'string' ? body.customer.cityArea.trim() : '';
      const address =
        typeof body?.customer?.address === 'string' ? body.customer.address.trim() : '';

      if (
        fullName.length < 2 ||
        fullName.length > 120 ||
        !EMAIL_REGEX.test(email) ||
        email.length > 160 ||
        phone.length < 6 ||
        phone.length > 30 ||
        !NIGERIA_STATES.has(state) ||
        cityArea.length < 2 ||
        cityArea.length > 100 ||
        address.length < 4 ||
        address.length > 240
      ) {
        return res.status(400).json({
          error: 'Please enter valid Nigerian delivery details and a valid email address.',
        });
      }

      const isLagos = state === 'Lagos';
      const shippingCostNaira = isLagos ? LAGOS_SHIPPING_FEE : OUTSIDE_LAGOS_SHIPPING_FEE;
      const shippingLabel = isLagos
        ? 'Lagos Delivery (Everywhere in Lagos)'
        : `${state} Delivery (Outside Lagos)`;
      const estimatedArrival = isLagos ? 'Same day before 3:00 PM' : '1 to 2 business days';
      const totalNaira = subtotalNaira + shippingCostNaira;
      const expectedAmountKobo = Math.round(totalNaira * 100);

      const suffix = crypto.randomBytes(5).toString('hex').toUpperCase();
      const orderNumber = `1031-${suffix.slice(0, 6)}`;
      const reference = `1031-${Date.now()}-${suffix}`;
      const addressSummary = `${address}, ${cityArea}, ${state}, Nigeria`;

      const callbackUrl = resolveCallbackUrl(req);

      const paystackResponse = await fetch(`${PAYSTACK_API_BASE}/transaction/initialize`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${secretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          amount: expectedAmountKobo,
          currency: 'NGN',
          reference,
          callback_url: callbackUrl,
          channels: ['card', 'bank', 'ussd', 'bank_transfer'],
          metadata: {
            orderNumber,
            customerName: fullName,
            phone,
            state,
            cityArea,
            addressSummary,
            shippingLabel,
            estimatedArrival,
            subtotalNaira,
            shippingCostNaira,
            expectedTotalNaira: totalNaira,
            expectedAmountKobo,
            items: normalizedItems,
          },
        }),
      });

      const paystackPayload = (await paystackResponse.json()) as {
        status?: boolean;
        message?: string;
        data?: {
          authorization_url?: string;
          access_code?: string;
          reference?: string;
        };
      };

      if (
        !paystackResponse.ok ||
        !paystackPayload.status ||
        !paystackPayload.data?.access_code ||
        !paystackPayload.data?.reference
      ) {
        return res.status(502).json({
          error: paystackPayload.message || 'Unable to initialize Paystack transaction.',
        });
      }

      pruneStaleOrders();
      pendingOrders.set(paystackPayload.data.reference, {
        reference: paystackPayload.data.reference,
        orderNumber,
        customerName: fullName,
        email,
        phone,
        state,
        cityArea,
        addressSummary,
        shippingLabel,
        estimatedArrival,
        subtotalNaira,
        shippingCostNaira,
        totalNaira,
        expectedAmountKobo,
        items: normalizedItems,
        status: 'pending',
        createdAt: Date.now(),
      });

      return res.json({
        accessCode: paystackPayload.data.access_code,
        authorizationUrl: paystackPayload.data.authorization_url,
        reference: paystackPayload.data.reference,
        orderNumber,
      });
    } catch {
      return res.status(500).json({ error: 'Unable to start Paystack checkout right now.' });
    }
  });

  // Paystack Verify
  app.get('/api/paystack/verify/:reference', async (req: Request, res: Response) => {
    try {
      const secretKey = getPaystackSecretKey();
      if (!secretKey) {
        return res.status(503).json({
          error: 'Paystack is not configured on the server.',
        });
      }

      const rawRef = Array.isArray(req.params.reference)
        ? req.params.reference[0]
        : req.params.reference;
      const reference = typeof rawRef === 'string' ? rawRef.trim() : '';

      if (!REFERENCE_REGEX.test(reference)) {
        return res.status(400).json({ error: 'Invalid payment reference.' });
      }

      const verifyRes = await fetch(
        `${PAYSTACK_API_BASE}/transaction/verify/${encodeURIComponent(reference)}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${secretKey}`,
          },
        }
      );

      const verifyPayload = (await verifyRes.json()) as {
        status?: boolean;
        message?: string;
        data?: {
          status?: string;
          reference?: string;
          amount?: number;
          currency?: string;
          channel?: string;
          paid_at?: string;
          customer?: { email?: string };
          metadata?: {
            orderNumber?: string;
            customerName?: string;
            phone?: string;
            state?: string;
            cityArea?: string;
            addressSummary?: string;
            shippingLabel?: string;
            estimatedArrival?: string;
            expectedAmountKobo?: number;
            expectedTotalNaira?: number;
            items?: Array<{ productId: string; name: string; quantity: number; unitPriceNaira: number }>;
          };
        };
      };

      if (!verifyRes.ok || !verifyPayload.status || !verifyPayload.data) {
        return res.status(502).json({
          error: verifyPayload.message || 'Unable to verify transaction with Paystack.',
        });
      }

      const tx = verifyPayload.data;
      if (tx.status !== 'success' || tx.currency !== 'NGN') {
        return res.status(402).json({
          verified: false,
          status: tx.status ?? 'failed',
          error: 'Payment has not been completed.',
        });
      }

      const pendingOrder = pendingOrders.get(reference);
      const expectedAmountKobo =
        pendingOrder?.expectedAmountKobo ?? Number(tx.metadata?.expectedAmountKobo ?? 0);

      if (expectedAmountKobo > 0 && Number(tx.amount) < expectedAmountKobo) {
        return res.status(400).json({
          verified: false,
          error: 'Verified amount does not match the order total.',
        });
      }

      if (pendingOrder) {
        pendingOrder.status = 'paid';
      }

      const paidAmountNaira = Math.round(Number(tx.amount ?? 0) / 100);
      const orderNumber = pendingOrder?.orderNumber ?? tx.metadata?.orderNumber ?? reference.slice(0, 12);
      const customerName = pendingOrder?.customerName ?? tx.metadata?.customerName ?? 'Valued Customer';
      const email = pendingOrder?.email ?? tx.customer?.email ?? '';
      const phone = pendingOrder?.phone ?? tx.metadata?.phone ?? '';
      const state = pendingOrder?.state ?? tx.metadata?.state ?? 'Nigeria';
      const cityArea = pendingOrder?.cityArea ?? tx.metadata?.cityArea ?? '';
      const addressSummary = pendingOrder?.addressSummary ?? tx.metadata?.addressSummary ?? 'Nigeria';
      const shippingLabel = pendingOrder?.shippingLabel ?? tx.metadata?.shippingLabel ?? 'Nigeria Delivery';
      const estimatedArrival = pendingOrder?.estimatedArrival ?? tx.metadata?.estimatedArrival ?? '1 to 2 business days';
      const total = pendingOrder?.totalNaira ?? paidAmountNaira;
      const channel = tx.channel ?? 'online';
      const items = pendingOrder?.items ?? tx.metadata?.items ?? [];

      // Save verified order to database
      await dbService.saveOrder(
        {
          orderNumber,
          paymentReference: tx.reference ?? reference,
          customerName,
          email,
          phone,
          state,
          cityArea,
          addressSummary,
          shippingLabel,
          estimatedArrival,
          total,
          channel,
          status: 'paid',
          createdAt: Date.now(),
        },
        items
      );

      return res.json({
        verified: true,
        reference: tx.reference ?? reference,
        orderNumber,
        customerName,
        email,
        addressSummary,
        shippingLabel,
        estimatedArrival,
        total,
        channel,
      });
    } catch {
      return res.status(500).json({ error: 'Failed to verify Paystack transaction.' });
    }
  });

  const distDir = path.resolve(process.cwd(), 'dist');
  const isProduction =
    process.env.NODE_ENV === 'production' ||
    (process.env.npm_lifecycle_event === 'start' && fs.existsSync(path.join(distDir, 'index.html')));

  if (isProduction) {
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        return res.status(404).json({ error: 'Not found' });
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        return res.sendFile(indexFile);
      }
      return res.status(404).send('Application build not found.');
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`1031matcha server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
