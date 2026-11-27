import { pgTable, text, integer, timestamp, serial, numeric, boolean } from 'drizzle-orm/pg-core';

export const productsTable = pgTable('products', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  price: integer('price').notNull(),
  originalPrice: integer('original_price'),
  onSale: boolean('on_sale').default(false),
  weight: text('weight').notNull(),
  origin: text('origin').notNull(),
  description: text('description').notNull(),
  image: text('image').notNull(),
  backImage: text('back_image'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const ordersTable = pgTable('orders', {
  id: serial('id').primaryKey(),
  orderNumber: text('order_number').notNull().unique(),
  paymentReference: text('payment_reference').notNull().unique(),
  customerName: text('customer_name').notNull(),
  email: text('email').notNull(),
  phone: text('phone'),
  state: text('state').notNull(),
  cityArea: text('city_area').notNull(),
  addressSummary: text('address_summary').notNull(),
  shippingLabel: text('shipping_label').notNull(),
  estimatedArrival: text('estimated_arrival').notNull(),
  total: integer('total').notNull(),
  channel: text('channel').notNull(),
  status: text('status').default('paid').notNull(), // 'paid' | 'pending'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const orderItemsTable = pgTable('order_items', {
  id: serial('id').primaryKey(),
  orderNumber: text('order_number').notNull(),
  productId: text('product_id').notNull(),
  productName: text('product_name').notNull(),
  quantity: integer('quantity').notNull(),
  unitPrice: integer('unit_price').notNull(),
});

export const adminUsersTable = pgTable('admin_users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
