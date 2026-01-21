import { z } from 'zod'

// Zod schemas for order data
export const OrderItemSchema = z.object({
  productId: z.string(),
  name: z.string(),
  quantity: z.number().int().positive(),
  price: z.number().nonnegative(),
})

export const OrderSchema = z.object({
  orderId: z.string(),
  userId: z.string(),
  items: z.array(OrderItemSchema).min(1),
  total: z.number().nonnegative(),
  status: z.enum(['shipped', 'delivered', 'processing']),
  orderDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  shippingAddress: z.string(),
})

export const OrdersSchema = z.array(OrderSchema)

export const userId = '1ab71ce7-70b1-4d7a-8863-4e162d616aaa'
export const mockOrders = [
  // Recent orders (January 2026)
  {
    orderId: 'ORD-2026-7K3M9X',
    userId,
    items: [
      { productId: 'PROD-101', name: 'Wireless Headphones', quantity: 1, price: 89.99 },
      { productId: 'PROD-102', name: 'USB-C Cable', quantity: 2, price: 18.50 },
    ],
    total: 126.99,
    status: 'processing',
    orderDate: '2026-01-13',
    shippingAddress: 'Via Roma 15, 20121 Milano, Italia',
  },
  {
    orderId: 'ORD-2026-4P8Q2W',
    userId,
    items: [{ productId: 'PROD-103', name: 'Laptop Stand', quantity: 1, price: 45.00 }],
    total: 45.00,
    status: 'shipped',
    orderDate: '2026-01-11',
    shippingAddress: 'Via Roma 15, 20121 Milano, Italia',
  },
  {
    orderId: 'ORD-2025-9B5N1T',
    userId,
    items: [{ productId: 'PROD-104', name: 'Mechanical Keyboard', quantity: 1, price: 139.99 }],
    total: 139.99,
    status: 'delivered',
    orderDate: '2025-11-29',
    shippingAddress: 'Via dei Fori Imperiali 42, 00184 Roma, Italia',
  },
  // Orders from 2024
  {
    orderId: 'ORD-2024-2F6R8Y',
    userId,
    items: [{ productId: 'PROD-105', name: 'Wireless Mouse', quantity: 1, price: 27.50 }],
    total: 27.50,
    status: 'delivered',
    orderDate: '2024-08-15',
    shippingAddress: 'Via Roma 15, 20121 Milano, Italia',
  },
  {
    orderId: 'ORD-2024-1A3C5E',
    userId,
    items: [
      { productId: 'PROD-106', name: 'Monitor Stand', quantity: 1, price: 74.99 },
      { productId: 'PROD-107', name: 'HDMI Cable', quantity: 1, price: 13.99 },
    ],
    total: 88.98,
    status: 'delivered',
    orderDate: '2024-03-22',
    shippingAddress: 'Via Roma 15, 20121 Milano, Italia',
  },
  {
    orderId: 'ORD-2024-8H4J6L',
    userId,
    items: [{ productId: 'PROD-108', name: 'Gaming Mouse Pad', quantity: 1, price: 22.99 }],
    total: 22.99,
    status: 'delivered',
    orderDate: '2024-11-05',
    shippingAddress: 'Via dei Fori Imperiali 42, 00184 Roma, Italia',
  },
  // Orders from 2023
  {
    orderId: 'ORD-2023-5D7G9K',
    userId,
    items: [{ productId: 'PROD-109', name: 'USB Hub', quantity: 1, price: 32.50 }],
    total: 32.50,
    status: 'delivered',
    orderDate: '2023-06-18',
    shippingAddress: 'Via Roma 15, 20121 Milano, Italia',
  },
  {
    orderId: 'ORD-2023-3V8Z2M',
    userId,
    items: [
      { productId: 'PROD-110', name: 'Webcam', quantity: 1, price: 82.99 },
      { productId: 'PROD-111', name: 'Microphone', quantity: 1, price: 55.00 },
    ],
    total: 137.99,
    status: 'delivered',
    orderDate: '2023-09-12',
    shippingAddress: 'Via dei Fori Imperiali 42, 00184 Roma, Italia',
  },
  // Orders from 2022
  {
    orderId: 'ORD-2022-6X1B4S',
    userId,
    items: [{ productId: 'PROD-112', name: 'Laptop Sleeve', quantity: 1, price: 36.99 }],
    total: 36.99,
    status: 'delivered',
    orderDate: '2022-12-03',
    shippingAddress: 'Via Roma 15, 20121 Milano, Italia',
  },
  {
    orderId: 'ORD-2022-9W2U7P',
    userId,
    items: [{ productId: 'PROD-113', name: 'Desk Organizer', quantity: 1, price: 18.50 }],
    total: 18.50,
    status: 'delivered',
    orderDate: '2022-04-20',
    shippingAddress: 'Via dei Fori Imperiali 42, 00184 Roma, Italia',
  },
]
