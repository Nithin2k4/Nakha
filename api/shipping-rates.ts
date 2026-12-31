import { getShippingOptions } from '../server/checkout/shipping.js'
import { enforceRateLimit } from '../server/checkout/rateLimit.js'
import { assertCheckoutEnabled } from '../server/checkout/checkoutConfig.js'
import {
  applyCors,
  handleOptions,
  readJsonBody,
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
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' })
    return
  }

  try {
    assertCheckoutEnabled()
    await enforceRateLimit(req, 'shipping-rates', 30)
    const body = await readJsonBody(req)
    if (
      typeof body.pincode !== 'string' ||
      typeof body.state !== 'string' ||
      typeof body.quantity !== 'number' ||
      !Number.isSafeInteger(body.quantity) ||
      body.quantity < 1
    ) {
      sendJson(res, 400, { error: 'Enter a delivery state, PIN code, and valid order quantity.' })
      return
    }

    const options = await getShippingOptions(body.pincode, body.state, body.quantity)
    sendJson(res, 200, { options })
  } catch (error) {
    sendApiError(res, error)
  }
}
