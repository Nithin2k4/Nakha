import { Buffer } from 'node:buffer'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { ApiError } from './http.js'

type RazorpayOrderResponse = {
  id?: string
  amount?: number
  currency?: string
}

type RazorpayPaymentResponse = {
  id?: string
  order_id?: string
  amount?: number
  status?: string
}

export function razorpayKeyId(): string {
  const keyId = process.env.RAZORPAY_KEY_ID
  if (!keyId) throw new Error('RAZORPAY_KEY_ID is not configured.')
  return keyId
}

export async function createRazorpayOrder(
  amountPaise: number,
  receipt: string,
): Promise<RazorpayOrderResponse> {
  const response = await razorpayRequest<RazorpayOrderResponse>('/orders', {
    method: 'POST',
    body: JSON.stringify({
      amount: amountPaise,
      currency: 'INR',
      receipt,
      notes: { nakha_order_number: receipt },
    }),
  })
  if (!response.id || response.amount !== amountPaise || response.currency !== 'INR') {
    throw new Error('Razorpay returned an unexpected order response.')
  }
  return response
}

export async function getCapturedPayment(paymentId: string): Promise<RazorpayPaymentResponse> {
  return razorpayRequest<RazorpayPaymentResponse>(`/payments/${encodeURIComponent(paymentId)}`)
}

export function isValidPaymentSignature(
  orderId: string,
  paymentId: string,
  signature: string,
): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET
  if (!secret) throw new Error('RAZORPAY_KEY_SECRET is not configured.')

  const expected = createHmacSignature(`${orderId}|${paymentId}`, secret)
  const expectedBuffer = Buffer.from(expected, 'hex')
  const actualBuffer = Buffer.from(signature, 'hex')
  return expectedBuffer.length === actualBuffer.length &&
    timingSafeEqual(expectedBuffer, actualBuffer)
}

export function isValidWebhookSignature(body: string | Buffer, signature: string): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET
  if (!secret) throw new Error('RAZORPAY_WEBHOOK_SECRET is not configured.')

  const expected = createHmacSignature(body, secret)
  const expectedBuffer = Buffer.from(expected, 'hex')
  const actualBuffer = Buffer.from(signature, 'hex')
  return expectedBuffer.length === actualBuffer.length &&
    timingSafeEqual(expectedBuffer, actualBuffer)
}

async function razorpayRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const keyId = process.env.RAZORPAY_KEY_ID
  const keySecret = process.env.RAZORPAY_KEY_SECRET
  if (!keyId || !keySecret) {
    throw new Error('Razorpay API credentials are not configured.')
  }

  const response = await fetch(`https://api.razorpay.com/v1${path}`, {
    ...init,
    headers: {
      Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`,
      'Content-Type': 'application/json',
      ...init.headers,
    },
    signal: AbortSignal.timeout(12_000),
  })
  const payload: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    console.error('Razorpay request failed.', response.status, payload)
    throw new ApiError('Razorpay could not process the request. Please try again later.', 502)
  }
  if (!payload || typeof payload !== 'object') {
    throw new Error('Razorpay returned an invalid response.')
  }
  return payload as T
}

function createHmacSignature(message: string | Buffer, secret: string): string {
  return createHmac('sha256', secret).update(message).digest('hex')
}
