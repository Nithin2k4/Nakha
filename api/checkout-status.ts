import { database } from '../server/checkout/database.js'
import { checkoutMode } from '../server/checkout/checkoutConfig.js'
import {
  applyCors,
  handleOptions,
  sendApiError,
  sendJson,
  type ApiRequest,
  type ApiResponse,
} from '../server/checkout/http.js'

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (!applyCors(req, res)) {
    sendJson(res, 403, { error: 'This site is not allowed to use checkout.' })
    return
  }
  if (handleOptions(req, res)) return
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed.' })
    return
  }

  const required = [
    'SHIPROCKET_EMAIL',
    'SHIPROCKET_PASSWORD',
    'SHIPROCKET_PICKUP_LOCATION',
    'RAZORPAY_KEY_ID',
    'RAZORPAY_KEY_SECRET',
    'RAZORPAY_WEBHOOK_SECRET',
    'CHECKOUT_ENABLED',
  ]
  if (
    (!process.env.DATABASE_URL && !process.env.POSTGRES_URL) ||
    required.some((key) => !process.env[key]) ||
    process.env.CHECKOUT_ENABLED !== 'true' ||
    !checkoutMode()
  ) {
    sendJson(res, 200, { enabled: false })
    return
  }

  try {
    const sql = database()
    await Promise.all([
      sql`SELECT 1 FROM nakha_orders LIMIT 1`,
      sql`SELECT 1 FROM nakha_rate_limits LIMIT 1`,
    ])
    sendJson(res, 200, { enabled: true, keyId: process.env.RAZORPAY_KEY_ID })
  } catch (error) {
    sendApiError(res, error)
  }
}
