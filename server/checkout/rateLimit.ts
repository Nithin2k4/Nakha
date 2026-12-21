import { createHmac } from 'node:crypto'
import { database } from './database.js'
import { ApiError, type ApiRequest } from './http.js'

export async function enforceRateLimit(
  req: ApiRequest,
  scope: 'shipping-rates' | 'create-payment-order',
  maximumRequests: number,
): Promise<void> {
  const trustedForwardedFor = req.headers['x-vercel-forwarded-for']
  const forwardedValue = Array.isArray(trustedForwardedFor)
    ? trustedForwardedFor[0]
    : trustedForwardedFor
  const clientAddress = forwardedValue?.split(',')[0].trim() || req.socket.remoteAddress
  if (!clientAddress) {
    throw new ApiError('Could not validate this request. Please try again.', 400)
  }

  const secret = process.env.RAZORPAY_KEY_SECRET
  if (!secret) throw new Error('RAZORPAY_KEY_SECRET is not configured.')
  const clientHash = createHmac('sha256', secret).update(clientAddress).digest('hex')
  const sql = database()
  const rows = await sql`
    INSERT INTO nakha_rate_limits (
      client_hash, scope, window_started_at, request_count
    ) VALUES (
      ${clientHash}, ${scope}, NOW(), 1
    )
    ON CONFLICT (client_hash, scope)
    DO UPDATE SET
      request_count = CASE
        WHEN nakha_rate_limits.window_started_at <
          NOW() - INTERVAL '10 minutes'
        THEN 1
        ELSE nakha_rate_limits.request_count + 1
      END,
      window_started_at = CASE
        WHEN nakha_rate_limits.window_started_at <
          NOW() - INTERVAL '10 minutes'
        THEN NOW()
        ELSE nakha_rate_limits.window_started_at
      END
    RETURNING request_count
  `

  const requestCount = Number(rows[0]?.request_count)
  if (requestCount > maximumRequests) {
    throw new ApiError('Too many requests. Please wait a few minutes and try again.', 429)
  }
}
