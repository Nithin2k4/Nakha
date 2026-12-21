import { Buffer } from 'node:buffer'
import { database } from '../server/checkout/database.js'
import {
  sendApiError,
  sendJson,
  ApiError,
  type ApiRequest,
  type ApiResponse,
} from '../server/checkout/http.js'
import { findOrder, fulfillPaidOrder } from '../server/checkout/orders.js'
import { getCapturedPayment, isValidWebhookSignature } from '../server/checkout/razorpay.js'

export const config = { api: { bodyParser: false } }

type PaymentEvent = {
  id?: string
  order_id?: string
  status?: string
}

type WebhookEvent = {
  event?: string
  payload?: {
    payment?: {
      entity?: PaymentEvent
    }
  }
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' })
    return
  }

  try {
    const rawBody = await readRawBody(req)
    const signatureHeader = req.headers['x-razorpay-signature']
    const signature = Array.isArray(signatureHeader) ? signatureHeader[0] : signatureHeader
    if (!signature || !/^[a-f\d]{64}$/i.test(signature) || !isValidWebhookSignature(rawBody, signature)) {
      throw new ApiError('Invalid webhook signature.', 400)
    }

    const event = JSON.parse(rawBody.toString('utf8')) as WebhookEvent
    if (event.event !== 'payment.captured' && event.event !== 'order.paid') {
      sendJson(res, 200, { received: true })
      return
    }

    const paymentEvent = event.payload?.payment?.entity
    const orderId = paymentEvent?.order_id
    const paymentId = paymentEvent?.id
    if (!orderId || !paymentId || paymentEvent?.status !== 'captured') {
      throw new ApiError('Payment event is missing captured payment details.', 400)
    }

    const order = await findOrder(orderId)
    if (!order) throw new ApiError('The order could not be found.', 404)
    const payment = await getCapturedPayment(paymentId)
    if (
      payment.order_id !== orderId ||
      payment.status !== 'captured' ||
      payment.amount !== order.subtotal_paise + order.shipping_paise
    ) {
      throw new ApiError('Payment details do not match the stored order.', 409)
    }

    const sql = database()
    await sql`
      UPDATE nakha_orders
      SET status = CASE
          WHEN checkout_mode = 'test' THEN 'test_paid'
          WHEN status = 'awaiting_payment' THEN 'paid'
          ELSE status
        END,
        payment_id = ${paymentId}, paid_at = COALESCE(paid_at, NOW()),
        updated_at = NOW()
      WHERE razorpay_order_id = ${orderId}
    `
    if (order.checkout_mode === 'test') {
      sendJson(res, 200, { received: true })
      return
    }

    const result = await fulfillPaidOrder({ ...order, status: 'paid' })
    if (result === 'pending') {
      sendJson(res, 503, { error: 'Order fulfillment is still processing.' })
      return
    }
    sendJson(res, 200, { received: true })
  } catch (error) {
    sendApiError(res, error)
  }
}

async function readRawBody(req: ApiRequest): Promise<Buffer> {
  const chunks: Buffer[] = []
  let totalLength = 0
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    totalLength += buffer.length
    if (totalLength > 64_000) {
      throw new ApiError('Webhook body is too large.', 413)
    }
    chunks.push(buffer)
  }
  return Buffer.concat(chunks)
}
