import { database } from '../server/checkout/database.js'
import {
  applyCors,
  handleOptions,
  readJsonBody,
  sendApiError,
  sendJson,
  ApiError,
  type ApiRequest,
  type ApiResponse,
} from '../server/checkout/http.js'
import { findOrder, fulfillPaidOrder } from '../server/checkout/orders.js'
import { getCapturedPayment, isValidPaymentSignature } from '../server/checkout/razorpay.js'

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (!applyCors(req, res)) {
    sendJson(res, 403, { error: 'This site is not allowed to use checkout.' })
    return
  }
  if (handleOptions(req, res)) return
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' })
    return
  }

  try {
    const body = await readJsonBody(req)
    const razorpayOrderId = stringValue(body.razorpay_order_id)
    const paymentId = stringValue(body.razorpay_payment_id)
    const signature = stringValue(body.razorpay_signature)
    if (!razorpayOrderId || !paymentId || !/^[a-f\d]{64}$/i.test(signature)) {
      throw new ApiError('Payment verification details are invalid.', 400)
    }
    if (!isValidPaymentSignature(razorpayOrderId, paymentId, signature)) {
      throw new ApiError('Payment verification failed.', 400)
    }

    const order = await findOrder(razorpayOrderId)
    if (!order) throw new ApiError('The order could not be found.', 404)
    if (order.status === 'test_paid') {
      sendJson(res, 200, { status: 'test_paid', orderNumber: order.order_number })
      return
    }
    if (order.status === 'submitted_to_shiprocket' && order.shiprocket_order_id) {
      sendJson(res, 200, { status: 'submitted', orderNumber: order.order_number })
      return
    }

    const payment = await getCapturedPayment(paymentId)
    if (
      payment.id !== paymentId ||
      payment.order_id !== razorpayOrderId ||
      payment.status !== 'captured' ||
      payment.amount !== order.subtotal_paise + order.shipping_paise
    ) {
      throw new ApiError('Payment has not been captured. Please contact Nakha if you were charged.', 409)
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
      WHERE razorpay_order_id = ${razorpayOrderId}
    `

    if (order.checkout_mode === 'test') {
      sendJson(res, 200, { status: 'test_paid', orderNumber: order.order_number })
      return
    }

    try {
      const fulfillment = await fulfillPaidOrder({ ...order, status: 'paid' })
      if (fulfillment === 'pending') {
        sendJson(res, 202, {
          status: 'fulfillment_pending',
          orderNumber: order.order_number,
          message: 'Payment received. Shipping registration is still processing.',
        })
        return
      }
      sendJson(res, 200, { status: 'submitted', orderNumber: order.order_number })
    } catch (error) {
      console.error('Paid order could not be registered with Shiprocket.', error)
      sendJson(res, 202, {
        status: 'fulfillment_pending',
        orderNumber: order.order_number,
        message: 'Payment received, but shipping registration is delayed. Please contact Nakha with your order number.',
      })
    }
  } catch (error) {
    sendApiError(res, error)
  }
}

function stringValue(value: unknown): string {
  return typeof value === 'string' ? value : ''
}
