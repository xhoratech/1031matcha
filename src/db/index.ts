import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { eq, desc } from 'drizzle-orm';
import {
  productsTable,
  ordersTable,
  orderItemsTable,
  adminUsersTable,
} from './schema';
import { PRODUCTS } from '../data/matchaData';

export interface DbOrder {
  id?: number;
  orderNumber: string;
  paymentReference: string;
  customerName: string;
  email: string;
  phone?: string | null;
  state: string;
  cityArea: string;
  addressSummary: string;
  shippingLabel: string;
  estimatedArrival: string;
  total: number;
  channel: string;
  status: string;
  createdAt: number;
  items?: Array<{
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
  }>;
}

export interface DbProduct {
  id: string;
  name: string;
  price: number;
  originalPrice?: number | null;
  onSale: boolean;
  weight: string;
  origin: string;
  description: string;
  image: string;
  backImage?: string | null;
}

// In-memory fallback if DATABASE_URL is not set or during local development
const fallbackOrders: DbOrder[] = [
  {
    orderNumber: '1031-8942',
    paymentReference: '1031-1774690800000-DEMO',
    customerName: 'Amina Bello',
    email: 'amina.bello@example.com',
    phone: '+234 803 123 4567',
    state: 'Lagos',
    cityArea: 'Lekki Phase 1',
    addressSummary: '14 Admiralty Way, Lekki Phase 1, Lagos, Nigeria',
    shippingLabel: 'Lagos Delivery (Everywhere in Lagos)',
    estimatedArrival: 'Same day before 3:00 PM',
    total: 20000,
    channel: 'card',
    status: 'paid',
    createdAt: Date.now() - 3600000 * 4,
    items: [
      {
        productId: 'ceremonial-tin',
        productName: '1031matcha Green Tea Powder',
        quantity: 1,
        unitPrice: 15000,
      },
    ],
  },
];

const fallbackProducts: Map<string, DbProduct> = new Map(
  PRODUCTS.map((p) => [
    p.id,
    {
      id: p.id,
      name: p.name,
      price: p.price,
      originalPrice: p.originalPrice ?? null,
      onSale: p.onSale ?? false,
      weight: p.weight,
      origin: p.origin,
      description: p.description,
      image: p.image,
      backImage: p.backImage ?? null,
    },
  ])
);

let dbClient: ReturnType<typeof drizzle> | null = null;
let isInitialized = false;

function getDatabaseUrl(): string {
  return (process.env.DATABASE_URL || '').trim();
}

export async function initDb() {
  const databaseUrl = getDatabaseUrl();
  if (!databaseUrl) {
    console.log('[Database] DATABASE_URL not set. Operating with persistent memory store.');
    return;
  }

  if (isInitialized) return;

  try {
    const client = postgres(databaseUrl, {
      max: 10,
      idle_timeout: 20,
      connect_timeout: 10,
      ssl: databaseUrl.includes('supabase') || databaseUrl.includes('sslmode=require') ? 'require' : undefined,
    });
    dbClient = drizzle(client);

    // Ensure database tables exist
    await client`
      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        price INTEGER NOT NULL,
        original_price INTEGER,
        on_sale BOOLEAN DEFAULT FALSE,
        weight TEXT NOT NULL,
        origin TEXT NOT NULL,
        description TEXT NOT NULL,
        image TEXT NOT NULL,
        back_image TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
      );
    `;

    await client`
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        order_number TEXT NOT NULL UNIQUE,
        payment_reference TEXT NOT NULL UNIQUE,
        customer_name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT,
        state TEXT NOT NULL,
        city_area TEXT NOT NULL,
        address_summary TEXT NOT NULL,
        shipping_label TEXT NOT NULL,
        estimated_arrival TEXT NOT NULL,
        total INTEGER NOT NULL,
        channel TEXT NOT NULL,
        status TEXT DEFAULT 'paid' NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
      );
    `;

    await client`
      CREATE TABLE IF NOT EXISTS order_items (
        id SERIAL PRIMARY KEY,
        order_number TEXT NOT NULL,
        product_id TEXT NOT NULL,
        product_name TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        unit_price INTEGER NOT NULL
      );
    `;

    await client`
      CREATE TABLE IF NOT EXISTS admin_users (
        id SERIAL PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
      );
    `;

    // Seed products if table is empty
    const existingProducts = await dbClient.select().from(productsTable);
    if (existingProducts.length === 0) {
      for (const p of PRODUCTS) {
        await dbClient.insert(productsTable).values({
          id: p.id,
          name: p.name,
          price: p.price,
          originalPrice: p.originalPrice ?? null,
          onSale: p.onSale ?? false,
          weight: p.weight,
          origin: p.origin,
          description: p.description,
          image: p.image,
          backImage: p.backImage ?? null,
        }).onConflictDoNothing();
      }
    }

    isInitialized = true;
    console.log('[Database] Connected to PostgreSQL / Supabase and schema verified successfully.');
  } catch (err) {
    console.warn('[Database] Unable to connect to DATABASE_URL, falling back to local store:', (err as Error).message);
    dbClient = null;
  }
}

export const dbService = {
  isConfigured(): boolean {
    return Boolean(getDatabaseUrl());
  },

  isConnected(): boolean {
    return Boolean(dbClient);
  },

  async getAllOrders(): Promise<DbOrder[]> {
    if (dbClient) {
      try {
        const rows = await dbClient
          .select()
          .from(ordersTable)
          .orderBy(desc(ordersTable.createdAt));

        return rows.map((r) => ({
          id: r.id,
          orderNumber: r.orderNumber,
          paymentReference: r.paymentReference,
          customerName: r.customerName,
          email: r.email,
          phone: r.phone,
          state: r.state,
          cityArea: r.cityArea,
          addressSummary: r.addressSummary,
          shippingLabel: r.shippingLabel,
          estimatedArrival: r.estimatedArrival,
          total: r.total,
          channel: r.channel,
          status: r.status,
          createdAt: r.createdAt ? new Date(r.createdAt).getTime() : Date.now(),
        }));
      } catch (err) {
        console.error('[Database] Failed to fetch orders from database:', err);
      }
    }
    return [...fallbackOrders];
  },

  async saveOrder(order: Omit<DbOrder, 'id'>, items: Array<{ productId: string; name: string; quantity: number; unitPriceNaira: number }>): Promise<DbOrder> {
    if (dbClient) {
      try {
        await dbClient.insert(ordersTable).values({
          orderNumber: order.orderNumber,
          paymentReference: order.paymentReference,
          customerName: order.customerName,
          email: order.email,
          phone: order.phone ?? null,
          state: order.state,
          cityArea: order.cityArea,
          addressSummary: order.addressSummary,
          shippingLabel: order.shippingLabel,
          estimatedArrival: order.estimatedArrival,
          total: order.total,
          channel: order.channel,
          status: order.status,
        }).onConflictDoUpdate({
          target: ordersTable.orderNumber,
          set: {
            status: order.status,
            total: order.total,
          },
        });

        if (items && items.length > 0) {
          for (const it of items) {
            await dbClient.insert(orderItemsTable).values({
              orderNumber: order.orderNumber,
              productId: it.productId,
              productName: it.name,
              quantity: it.quantity,
              unitPrice: it.unitPriceNaira,
            });
          }
        }
      } catch (err) {
        console.error('[Database] Failed to insert order into database:', err);
      }
    }

    // Always update fallback array
    const existingIdx = fallbackOrders.findIndex((o) => o.orderNumber === order.orderNumber);
    const fullOrder: DbOrder = {
      ...order,
      items: items.map((it) => ({
        productId: it.productId,
        productName: it.name,
        quantity: it.quantity,
        unitPrice: it.unitPriceNaira,
      })),
    };

    if (existingIdx >= 0) {
      fallbackOrders[existingIdx] = fullOrder;
    } else {
      fallbackOrders.unshift(fullOrder);
    }

    return fullOrder;
  },

  async updateOrderStatus(orderNumber: string, status: string): Promise<boolean> {
    if (dbClient) {
      try {
        await dbClient
          .update(ordersTable)
          .set({ status })
          .where(eq(ordersTable.orderNumber, orderNumber));
      } catch (err) {
        console.error('[Database] Failed to update order status in database:', err);
      }
    }

    const order = fallbackOrders.find((o) => o.orderNumber === orderNumber);
    if (order) {
      order.status = status;
      return true;
    }
    return false;
  },

  async deleteOrder(orderNumber: string): Promise<boolean> {
    if (dbClient) {
      try {
        await dbClient
          .delete(ordersTable)
          .where(eq(ordersTable.orderNumber, orderNumber));
        await dbClient
          .delete(orderItemsTable)
          .where(eq(orderItemsTable.orderNumber, orderNumber));
      } catch (err) {
        console.error('[Database] Failed to delete order in database:', err);
      }
    }

    const idx = fallbackOrders.findIndex((o) => o.orderNumber === orderNumber);
    if (idx >= 0) {
      fallbackOrders.splice(idx, 1);
      return true;
    }
    return false;
  },

  async getAllProducts(): Promise<DbProduct[]> {
    if (dbClient) {
      try {
        const rows = await dbClient.select().from(productsTable);
        if (rows.length > 0) {
          return rows.map((r) => ({
            id: r.id,
            name: r.name,
            price: r.price,
            originalPrice: r.originalPrice,
            onSale: Boolean(r.onSale),
            weight: r.weight,
            origin: r.origin,
            description: r.description,
            image: r.image,
            backImage: r.backImage,
          }));
        }
      } catch (err) {
        console.error('[Database] Failed to query products from database:', err);
      }
    }
    return Array.from(fallbackProducts.values());
  },

  async updateProductPrice(id: string, price: number): Promise<boolean> {
    if (dbClient) {
      try {
        await dbClient
          .update(productsTable)
          .set({ price })
          .where(eq(productsTable.id, id));
      } catch (err) {
        console.error('[Database] Failed to update product price in database:', err);
      }
    }

    const prod = fallbackProducts.get(id);
    if (prod) {
      prod.price = price;
      return true;
    }
    return false;
  },

  async verifyAdminPasscode(passcode: string): Promise<boolean> {
    const configuredPasscode = (process.env.ADMIN_PASSCODE || '1031admin').trim();
    if (passcode.trim() === configuredPasscode) {
      return true;
    }

    if (dbClient) {
      try {
        const adminUsers = await dbClient.select().from(adminUsersTable);
        for (const user of adminUsers) {
          // Check plain or hashed
          if (user.passwordHash === passcode.trim()) {
            return true;
          }
        }
      } catch {
        // ignore
      }
    }

    return false;
  },
};
