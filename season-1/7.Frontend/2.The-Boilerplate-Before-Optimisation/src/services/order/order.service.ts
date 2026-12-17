import { addresses, findProduct, orders, users } from "@/mocks";
import { readStorage, writeStorage } from "@/services/storage";
import { createId } from "@/utils";
import type { OrderLine, OrderStatus } from "@/types";
import type {
  OrderPage,
  OrderRecord,
  PlaceOrderInput,
  SupportTicket,
} from "./order.types";

/**
 * Mock orders backed by local storage, seeded from the mock feed once.
 */
const ORDERS_KEY = "shopfront.orders";
const FREE_SHIPPING_FROM = 4999;
const SHIPPING_FEE = 79;
const DISCOUNT_FROM = 5000;
const FLAT_DISCOUNT = 500;
const TAX_RATE = 0.05;

function lineFor(productId: string, quantity: number): OrderLine {
  const product = findProduct(productId);
  if (!product) throw new Error(`missing mock product ${productId}`);

  return {
    productId,
    name: product.name,
    brand: product.brand,
    image: product.image,
    quantity,
    price: product.price,
  };
}

function price(lines: OrderLine[]) {
  const subtotal = lines.reduce(
    (sum, line) => sum + line.price * line.quantity,
    0,
  );
  const discount = subtotal >= DISCOUNT_FROM ? FLAT_DISCOUNT : 0;
  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  const tax = Math.round(subtotal * TAX_RATE);
  return {
    subtotal,
    discount,
    shipping,
    tax,
    total: subtotal - discount + shipping + tax,
  };
}

const SEED_LINES: Record<string, OrderLine[]> = {
  "ORD-4211": [lineFor("p1", 1), lineFor("p4", 2)],
  "ORD-4188": [lineFor("p5", 1)],
  "ORD-4050": [lineFor("p3", 1), lineFor("p8", 1), lineFor("p4", 1)],
  "ORD-3990": [lineFor("p2", 1)],
};

const SEED_PAYMENT: Record<string, string> = {
  "ORD-4211": "UPI",
  "ORD-4188": "Card",
  "ORD-4050": "Cash on delivery",
  "ORD-3990": "UPI",
};

function seedOrders(): OrderRecord[] {
  return orders.map((order, index) => {
    const customer = users.find((user) => user.name === order.customer);
    const lines = SEED_LINES[order.id] ?? [];
    const totals = price(lines);
    const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);

    return {
      ...order,
      ...totals,
      itemCount,
      customerId: customer?.id ?? "u1",
      lines,
      address: addresses[index % addresses.length] ?? null,
      paymentMethod: SEED_PAYMENT[order.id] ?? "UPI",
      supportTickets: [],
    };
  });
}

function readOrders(): OrderRecord[] {
  const raw = readStorage(ORDERS_KEY);
  if (!raw) return seedOrders();

  try {
    const parsed = JSON.parse(raw) as OrderRecord[];
    return Array.isArray(parsed) ? parsed : seedOrders();
  } catch {
    return seedOrders();
  }
}

function writeOrders(records: OrderRecord[]) {
  writeStorage(ORDERS_KEY, JSON.stringify(records));
}

function nextOrderId(records: OrderRecord[]) {
  const highest = records.reduce((max, record) => {
    const match = record.id.match(/^ORD-(\d+)$/);
    if (!match) return max;
    return Math.max(max, Number(match[1]));
  }, 4000);
  return `ORD-${highest + 1}`;
}

export function listOrders(): OrderRecord[] {
  return readOrders();
}

export function listOrdersForCustomer(customerId: string): OrderRecord[] {
  return readOrders().filter((record) => record.customerId === customerId);
}

export function getOrder(id: string): OrderRecord | null {
  return readOrders().find((record) => record.id === id) ?? null;
}

export function placeOrder(input: PlaceOrderInput): OrderRecord {
  const records = readOrders();
  const totals = price(input.lines);
  const record: OrderRecord = {
    id: nextOrderId(records),
    status: "placed",
    total: totals.total,
    itemCount: input.lines.reduce((sum, line) => sum + line.quantity, 0),
    placedAt: new Date().toISOString().slice(0, 10),
    customer: input.customerName,
    customerId: input.customerId,
    lines: input.lines,
    address: input.address,
    paymentMethod: input.paymentMethod,
    subtotal: totals.subtotal,
    discount: totals.discount,
    shipping: totals.shipping,
    tax: totals.tax,
    supportTickets: [],
  };

  writeOrders([record, ...records]);
  return record;
}

export function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
): OrderRecord {
  const records = readOrders();
  const target = records.find((record) => record.id === orderId);
  if (!target) throw new Error("Order not found.");

  const updated: OrderRecord = { ...target, status };
  writeOrders(
    records.map((record) => (record.id === orderId ? updated : record)),
  );
  return updated;
}

export function cancelOrder(orderId: string): OrderRecord {
  const target = getOrder(orderId);
  if (!target) throw new Error("Order not found.");
  if (target.status === "delivered" || target.status === "cancelled") {
    throw new Error("This order can no longer be cancelled.");
  }
  return updateOrderStatus(orderId, "cancelled");
}

export function addSupportTicket(
  orderId: string,
  topic: string,
  message: string,
): OrderRecord {
  const records = readOrders();
  const target = records.find((record) => record.id === orderId);
  if (!target) throw new Error("Order not found.");
  if (!message.trim()) throw new Error("Write a short message for support.");

  const ticket: SupportTicket = {
    id: createId("TKT"),
    topic,
    message: message.trim(),
    createdAt: new Date().toISOString(),
    status: "open",
  };

  const updated: OrderRecord = {
    ...target,
    supportTickets: [...(target.supportTickets ?? []), ticket],
  };
  writeOrders(
    records.map((record) => (record.id === orderId ? updated : record)),
  );
  return updated;
}

export function listOrderPage(): OrderPage {
  const items = listOrders();
  return { items, totalCount: items.length };
}
