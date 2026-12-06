import {
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const products = pgTable("products", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  englishName: text("english_name").notNull(),
  category: text("category").notNull(),
  collection: text("collection").notNull(),
  description: text("description").notNull(),
  story: text("story").notNull(),
  price: integer("price").notNull(),
  compareAtPrice: integer("compare_at_price"),
  image: text("image").notNull(),
  badge: text("badge"),
  status: text("status").notNull().default("active"),
  featured: boolean("featured").notNull().default(false),
  material: text("material").notNull(),
  lining: text("lining").notNull(),
  hardware: text("hardware").notNull(),
  dimensions: text("dimensions").notNull(),
  weight: text("weight").notNull(),
  care: text("care").notNull(),
  delivery: text("delivery").notNull(),
  details: jsonb("details").$type<string[]>().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const variants = pgTable("variants", {
  id: uuid("id").primaryKey().defaultRandom(),
  productId: uuid("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  sku: text("sku").notNull().unique(),
  color: text("color").notNull(),
  colorHex: text("color_hex").notNull(),
  size: text("size").notNull(),
  stock: integer("stock").notNull().default(0),
  priceDelta: integer("price_delta").notNull().default(0),
  active: boolean("active").notNull().default(true),
});

export const carts = pgTable("carts", {
  id: uuid("id").primaryKey().defaultRandom(),
  token: text("token").notNull().unique(),
  couponCode: text("coupon_code"),
  shippingMethod: text("shipping_method").notNull().default("standard"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const cartItems = pgTable(
  "cart_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    cartId: uuid("cart_id").notNull().references(() => carts.id, { onDelete: "cascade" }),
    productId: uuid("product_id").notNull().references(() => products.id),
    variantId: uuid("variant_id").notNull().references(() => variants.id),
    quantity: integer("quantity").notNull().default(1),
  },
  (table) => [uniqueIndex("cart_variant_unique").on(table.cartId, table.variantId)],
);

export const coupons = pgTable("coupons", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull().unique(),
  title: text("title").notNull(),
  percent: integer("percent").notNull(),
  minSubtotal: integer("min_subtotal").notNull().default(0),
  maxDiscount: integer("max_discount").notNull(),
  active: boolean("active").notNull().default(true),
  usedCount: integer("used_count").notNull().default(0),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
});

export const orders = pgTable("orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderNumber: text("order_number").notNull().unique(),
  orderKey: text("order_key").notNull().unique(),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  province: text("province").notNull(),
  city: text("city").notNull(),
  address: text("address").notNull(),
  postalCode: text("postal_code").notNull(),
  notes: text("notes"),
  subtotal: integer("subtotal").notNull(),
  discount: integer("discount").notNull().default(0),
  shipping: integer("shipping").notNull().default(0),
  total: integer("total").notNull(),
  couponCode: text("coupon_code"),
  shippingMethod: text("shipping_method").notNull(),
  paymentMethod: text("payment_method").notNull().default("offline"),
  paymentStatus: text("payment_status").notNull().default("awaiting_transfer"),
  paymentReference: text("payment_reference"),
  status: text("status").notNull().default("pending_payment"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  productId: uuid("product_id").notNull().references(() => products.id),
  variantId: uuid("variant_id").notNull().references(() => variants.id),
  productName: text("product_name").notNull(),
  productSlug: text("product_slug").notNull(),
  variantName: text("variant_name").notNull(),
  image: text("image").notNull(),
  unitPrice: integer("unit_price").notNull(),
  quantity: integer("quantity").notNull(),
});

export const reviews = pgTable("reviews", {
  id: uuid("id").primaryKey().defaultRandom(),
  productId: uuid("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  rating: integer("rating").notNull(),
  comment: text("comment").notNull(),
  approved: boolean("approved").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const settings = pgTable("settings", {
  id: integer("id").primaryKey().default(1),
  storeName: text("store_name").notNull().default("HASTI BAGS"),
  announcement: text("announcement").notNull(),
  standardShipping: integer("standard_shipping").notNull().default(185000),
  expressShipping: integer("express_shipping").notNull().default(320000),
  freeShippingThreshold: integer("free_shipping_threshold").notNull().default(15000000),
  offlinePaymentsEnabled: boolean("offline_payments_enabled").notNull().default(true),
  cardPaymentsEnabled: boolean("card_payments_enabled").notNull().default(false),
  cardNumber: text("card_number").notNull(),
  cardHolder: text("card_holder").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const subscribers = pgTable("subscribers", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
