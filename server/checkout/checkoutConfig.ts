import { ApiError } from './http.js'

export type CheckoutMode = 'test' | 'live'

export function checkoutMode(): CheckoutMode | null {
  const mode = process.env.CHECKOUT_MODE
  const keyId = process.env.RAZORPAY_KEY_ID
  if ((mode !== 'test' && mode !== 'live') || !keyId) return null
  if (mode === 'test' && !keyId.startsWith('rzp_test_')) return null
  if (mode === 'live' && !keyId.startsWith('rzp_live_')) return null
  return mode
}

export function assertCheckoutEnabled(): CheckoutMode {
  if (process.env.CHECKOUT_ENABLED !== 'true') {
    throw new ApiError('Checkout is not enabled yet.', 503)
  }
  const mode = checkoutMode()
  if (!mode) {
    throw new ApiError('Checkout is not configured correctly.', 503)
  }
  return mode
}
