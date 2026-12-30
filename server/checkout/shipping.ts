import { Buffer } from 'node:buffer'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { ApiError } from './http.js'

export const shippingPackage = {
  weightKg: 0.1,
  lengthCm: 20,
  breadthCm: 10,
  heightCm: 20,
} as const

export type ShippingOption = {
  courierCompanyId: number
  courierName: string
  shippingAmountRupees: number
  estimatedDelivery: string
  quoteToken: string
}

type ShippingQuote = {
  pincode: string
  courierCompanyId: number
  courierName: string
  shippingAmountRupees: number
  estimatedDelivery: string
  expiresAt: number
}

type ShiprocketCourier = {
  courier_company_id?: number
  courier_name?: string
  rate?: number | string
  estimated_delivery_days?: string
  etd?: string
}

type ShiprocketRateResponse = {
  data?: {
    available_courier_companies?: ShiprocketCourier[]
  }
  message?: string
}

type ShiprocketLoginResponse = {
  token?: string
  message?: string
}

type ShiprocketCreateOrderResponse = {
  order_id?: string | number
}

let cachedShiprocketToken: string | undefined
let shiprocketTokenExpiresAt = 0

export async function getShippingOptions(pincode: string): Promise<ShippingOption[]> {
  if (!/^\d{6}$/.test(pincode)) {
    throw new ApiError('Enter a valid six-digit Indian PIN code.', 400)
  }

  const token = await getShiprocketToken()
  const query = new URLSearchParams({
    pickup_postcode: '500098',
    delivery_postcode: pincode,
    cod: '0',
    weight: String(shippingPackage.weightKg),
    length: String(shippingPackage.lengthCm),
    breadth: String(shippingPackage.breadthCm),
    height: String(shippingPackage.heightCm),
    declared_value: '999',
  })
  const response = await fetch(
    `https://apiv2.shiprocket.in/v1/external/courier/serviceability/?${query}`,
    {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(12_000),
    },
  )

  const payload = await readShiprocketJson<ShiprocketRateResponse>(response)
  const options = (payload.data?.available_courier_companies ?? [])
    .flatMap((courier): ShippingOption[] => {
      const rate = Number(courier.rate)
      const courierCompanyId = courier.courier_company_id
      if (
        typeof courierCompanyId !== 'number' ||
        !Number.isInteger(courierCompanyId) ||
        !courier.courier_name ||
        !Number.isFinite(rate) ||
        rate <= 0
      ) {
        return []
      }

      const option = {
        courierCompanyId,
        courierName: courier.courier_name,
        shippingAmountRupees: Math.ceil(rate),
        estimatedDelivery: courier.estimated_delivery_days
          ? `${courier.estimated_delivery_days} days`
          : courier.etd ?? 'To be confirmed',
      }
      return [{ ...option, quoteToken: createQuoteToken(pincode, option) }]
    })
    .sort((left, right) => left.shippingAmountRupees - right.shippingAmountRupees)

  if (options.length === 0) {
    throw new ApiError('No prepaid courier is available for this PIN code.', 422)
  }

  return options
}

export function verifyShippingQuote(
  token: string,
  pincode: string,
  courierCompanyId: number,
): ShippingOption {
  const [encodedPayload, signature, extra] = token.split('.')
  if (!encodedPayload || !signature || extra) {
    throw new ApiError('Shipping quote is invalid. Please refresh the rates.', 400)
  }

  const secret = process.env.RAZORPAY_KEY_SECRET
  if (!secret) throw new Error('RAZORPAY_KEY_SECRET is not configured.')

  const expected = createHmac('sha256', secret).update(encodedPayload).digest()
  const actual = Buffer.from(signature, 'hex')
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
    throw new ApiError('Shipping quote is invalid. Please refresh the rates.', 400)
  }

  let quote: ShippingQuote
  try {
    quote = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as ShippingQuote
  } catch {
    throw new ApiError('Shipping quote is invalid. Please refresh the rates.', 400)
  }

  if (
    quote.pincode !== pincode ||
    quote.courierCompanyId !== courierCompanyId ||
    !Number.isInteger(quote.shippingAmountRupees) ||
    quote.shippingAmountRupees <= 0 ||
    quote.expiresAt <= Date.now()
  ) {
    throw new ApiError('Shipping quote expired or changed. Please refresh the rates.', 409)
  }

  return {
    courierCompanyId: quote.courierCompanyId,
    courierName: quote.courierName,
    shippingAmountRupees: quote.shippingAmountRupees,
    estimatedDelivery: quote.estimatedDelivery,
    quoteToken: token,
  }
}

export async function createShiprocketOrder(order: {
  orderNumber: string
  productId: number
  productName: string
  customerName: string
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
  shippingAmountRupees: number
}): Promise<string> {
  const token = await getShiprocketToken()
  const pickupLocation = process.env.SHIPROCKET_PICKUP_LOCATION
  if (!pickupLocation) {
    throw new Error('SHIPROCKET_PICKUP_LOCATION is not configured.')
  }

  const response = await fetch('https://apiv2.shiprocket.in/v1/external/orders/create/adhoc', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      order_id: order.orderNumber,
      order_date: new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(new Date()),
      pickup_location: pickupLocation,
      billing_customer_name: order.customerName,
      billing_address: order.addressLine1,
      billing_address_2: [
        order.addressLine2,
        order.area,
        order.landmark,
        order.deliveryInstructions && `Delivery instructions: ${order.deliveryInstructions}`,
      ].filter(Boolean).join(', '),
      billing_city: order.city,
      billing_pincode: Number(order.pincode),
      billing_state: order.state,
      billing_country: 'India',
      billing_email: order.email,
      billing_phone: Number(order.phone),
      shipping_is_billing: true,
      order_items: [{
        name: order.productName,
        sku: `NAKHA-${order.productId}`,
        units: 1,
        selling_price: 999,
      }],
      payment_method: 'Prepaid',
      shipping_charges: order.shippingAmountRupees,
      sub_total: 999,
      length: shippingPackage.lengthCm,
      breadth: shippingPackage.breadthCm,
      height: shippingPackage.heightCm,
      weight: shippingPackage.weightKg,
    }),
    signal: AbortSignal.timeout(12_000),
  })
  const payload = await readShiprocketJson<ShiprocketCreateOrderResponse>(response)
  if (payload.order_id === undefined) {
    throw new Error('Shiprocket did not return an order ID.')
  }
  return String(payload.order_id)
}

async function getShiprocketToken(): Promise<string> {
  if (cachedShiprocketToken && Date.now() < shiprocketTokenExpiresAt) {
    return cachedShiprocketToken
  }

  const email = process.env.SHIPROCKET_EMAIL
  const password = process.env.SHIPROCKET_PASSWORD
  if (!email || !password) {
    throw new Error('Shiprocket API credentials are not configured.')
  }

  const response = await fetch('https://apiv2.shiprocket.in/v1/external/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
    signal: AbortSignal.timeout(12_000),
  })
  const payload = await readShiprocketJson<ShiprocketLoginResponse>(response)
  if (!payload.token) {
    throw new Error('Shiprocket authentication did not return a token.')
  }
  cachedShiprocketToken = payload.token
  shiprocketTokenExpiresAt = Date.now() + 9 * 24 * 60 * 60 * 1000
  return payload.token
}

function createQuoteToken(
  pincode: string,
  option: Omit<ShippingOption, 'quoteToken'>,
): string {
  const secret = process.env.RAZORPAY_KEY_SECRET
  if (!secret) throw new Error('RAZORPAY_KEY_SECRET is not configured.')

  const payload = Buffer.from(JSON.stringify({
    ...option,
    pincode,
    expiresAt: Date.now() + 5 * 60 * 1000,
  })).toString('base64url')
  const signature = createHmac('sha256', secret).update(payload).digest('hex')
  return `${payload}.${signature}`
}

async function readShiprocketJson<T>(response: Response): Promise<T> {
  const payload: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    console.error('Shiprocket request failed.', response.status, payload)
    throw new ApiError('Shiprocket could not process the request. Please try again later.', 502)
  }
  if (!payload || typeof payload !== 'object') {
    throw new Error('Shiprocket returned an invalid response.')
  }
  return payload as T
}
