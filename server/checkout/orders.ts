import { randomInt } from 'node:crypto'
import { database } from './database.js'
import { ApiError } from './http.js'
import { createShiprocketOrder } from './shipping.js'

export const productNames = [
  'Golden Hour',
  'Lavender Moon',
  'Rosewater Glow',
  'Velvet Rouge',
  'Silver Starlight',
  'Cocoa Chrome',
  'Amethyst Dream',
  'Opal Tide',
  'Bronze Muse',
  'Lilac Stardust',
  'Berry Veil',
  'Ruby Solstice',
] as const

export type OrderItem = {
  productId: number
  productName: string
  quantity: number
}

export type CustomerDetails = {
  name: string
  email: string
  phone: string
  addressLine1: string
  addressLine2: string
  area: string
  landmark: string
  city: string
  state: string
  pincode: string
  deliveryInstructions: string
}

export type OrderRecord = {
  order_number: string
  razorpay_order_id: string
  checkout_mode: 'test' | 'live'
  status: string
  product_id: number
  product_name: string
  order_items: OrderItem[]
  customer_name: string
  customer_email: string
  customer_phone: string
  address_line1: string
  address_line2: string
  area: string
  landmark: string
  city: string
  state: string
  pincode: string
  delivery_instructions: string
  subtotal_paise: number
  shipping_paise: number
  courier_company_id: number
  courier_name: string
  shiprocket_order_id: string | null
}

export function validateOrderItems(value: unknown): OrderItem[] {
  if (!Array.isArray(value) || value.length === 0 || value.length > productNames.length) {
    throw new ApiError('Add at least one valid set to your order.', 400)
  }

  const seenProductIds = new Set<number>()
  let subtotalPaise = 0
  const items = value.map((entry) => {
    if (!entry || typeof entry !== 'object') {
      throw new ApiError('Order items are invalid.', 400)
    }

    const item = entry as Record<string, unknown>
    const productId = item.productId
    const quantity = item.quantity
    if (
      typeof productId !== 'number' ||
      !Number.isInteger(productId) ||
      productId < 1 ||
      productId > productNames.length ||
      typeof quantity !== 'number' ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      seenProductIds.has(productId)
    ) {
      throw new ApiError('Choose valid products and quantities for your order.', 400)
    }

    seenProductIds.add(productId)
    subtotalPaise += quantity * 99_900
    if (!Number.isSafeInteger(subtotalPaise)) {
      throw new ApiError('The order total is too large to process.', 400)
    }
    return {
      productId,
      productName: productNames[productId - 1],
      quantity,
    }
  })
  return items
}

export function validateCustomer(body: Record<string, unknown>): CustomerDetails {
  const name = textField(body.name, 'Name', 100)
  const email = textField(body.email, 'Email', 254).toLowerCase()
  const phoneInput = textField(body.phone, 'Phone number', 16)
  if (!/^[+\d\s()-]+$/.test(phoneInput)) {
    throw new ApiError('Enter a valid Indian phone number.', 400)
  }
  const phoneDigits = phoneInput.replace(/\D/g, '')
  const phone = phoneDigits.length === 12 && phoneDigits.startsWith('91')
    ? phoneDigits.slice(2)
    : phoneDigits
  const addressLine1 = textField(body.addressLine1, 'Address', 150)
  const addressLine2 = optionalTextField(body.addressLine2, 'Apartment or suite', 150)
  const area = textField(body.area, 'Area, street, sector or village', 150)
  const landmark = optionalTextField(body.landmark, 'Landmark', 100)
  const city = textField(body.city, 'City', 80)
  const state = textField(body.state, 'State', 80)
  const pincode = textField(body.pincode, 'PIN code', 6)
  const deliveryInstructions = optionalTextField(
    body.deliveryInstructions,
    'Delivery instructions',
    300,
  )

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError('Enter a valid email address.', 400)
  }
  if (!/^\d{10}$/.test(phone)) {
    throw new ApiError('Enter a valid Indian phone number.', 400)
  }
  if (!/^\d{6}$/.test(pincode)) {
    throw new ApiError('Enter a valid six-digit Indian PIN code.', 400)
  }
  if ((state === 'Telangana') !== pincode.startsWith('50')) {
    throw new ApiError('The selected state does not match the delivery PIN code.', 400)
  }

  return {
    name,
    email,
    phone,
    addressLine1,
    addressLine2,
    area,
    landmark,
    city,
    state,
    pincode,
    deliveryInstructions,
  }
}

export function createOrderNumber(): string {
  return `${Date.now()}${randomInt(100000, 1_000_000)}`
}

export async function findOrder(razorpayOrderId: string): Promise<OrderRecord | null> {
  const sql = database()
  const rows = await sql`
    SELECT order_number, razorpay_order_id, status, product_id, product_name, order_items,
      customer_name, customer_email, customer_phone, address_line1, address_line2,
      area, landmark, city, state, pincode, delivery_instructions, subtotal_paise,
      shipping_paise, courier_company_id, courier_name, shiprocket_order_id, checkout_mode
    FROM nakha_orders
    WHERE razorpay_order_id = ${razorpayOrderId}
    LIMIT 1
  `
  return (rows[0] as OrderRecord | undefined) ?? null
}

export async function fulfillPaidOrder(order: OrderRecord): Promise<
  'submitted' | 'already_submitted' | 'pending'
> {
  if (order.status === 'submitted_to_shiprocket' || order.shiprocket_order_id) {
    return 'already_submitted'
  }

  const sql = database()
  const claimed = await sql`
    UPDATE nakha_orders
    SET status = 'fulfilling', updated_at = NOW()
    WHERE razorpay_order_id = ${order.razorpay_order_id}
      AND (
        status IN ('paid', 'fulfillment_pending')
        OR (status = 'fulfilling' AND updated_at < NOW() - INTERVAL '5 minutes')
      )
    RETURNING order_number
  `
  if (claimed.length === 0) {
    const currentRows = await sql`
      SELECT status, shiprocket_order_id
      FROM nakha_orders
      WHERE razorpay_order_id = ${order.razorpay_order_id}
      LIMIT 1
    `
    const current = currentRows[0] as
      | { status: string; shiprocket_order_id: string | null }
      | undefined
    return current?.status === 'submitted_to_shiprocket' || current?.shiprocket_order_id
      ? 'already_submitted'
      : 'pending'
  }

  try {
    const shiprocketOrderId = await createShiprocketOrder({
      orderNumber: order.order_number,
      items: order.order_items,
      quantity: order.order_items.reduce((total, item) => total + item.quantity, 0),
      subtotalRupees: Math.ceil(order.subtotal_paise / 100),
      customerName: order.customer_name,
      email: order.customer_email,
      phone: order.customer_phone,
      addressLine1: order.address_line1,
      addressLine2: order.address_line2,
      area: order.area,
      landmark: order.landmark,
      city: order.city,
      state: order.state,
      pincode: order.pincode,
      deliveryInstructions: order.delivery_instructions,
      shippingAmountRupees: Math.ceil(order.shipping_paise / 100),
    })
    await sql`
      UPDATE nakha_orders
      SET status = 'submitted_to_shiprocket', shiprocket_order_id = ${shiprocketOrderId},
        updated_at = NOW()
      WHERE razorpay_order_id = ${order.razorpay_order_id}
    `
    return 'submitted'
  } catch (error) {
    await sql`
      UPDATE nakha_orders
      SET status = 'fulfillment_pending', updated_at = NOW()
      WHERE razorpay_order_id = ${order.razorpay_order_id}
    `
    throw error
  }
}

function textField(value: unknown, label: string, maxLength: number): string {
  if (typeof value !== 'string') {
    throw new ApiError(`${label} is required.`, 400)
  }
  const trimmed = value.trim()
  if (!trimmed || trimmed.length > maxLength) {
    throw new ApiError(`Enter a valid ${label.toLowerCase()}.`, 400)
  }
  return trimmed
}

function optionalTextField(value: unknown, label: string, maxLength: number): string {
  if (value === undefined || value === null) return ''
  if (typeof value !== 'string' || value.trim().length > maxLength) {
    throw new ApiError(`Enter valid ${label.toLowerCase()}.`, 400)
  }
  return value.trim()
}
