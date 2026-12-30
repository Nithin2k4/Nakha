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
import {
  createOrderNumber,
  productNames,
  validateCustomer,
} from '../server/checkout/orders.js'
import { createRazorpayOrder, razorpayKeyId } from '../server/checkout/razorpay.js'
import { enforceRateLimit } from '../server/checkout/rateLimit.js'
import { verifyShippingQuote } from '../server/checkout/shipping.js'
import { assertCheckoutEnabled } from '../server/checkout/checkoutConfig.js'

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
    const mode = assertCheckoutEnabled()
    await enforceRateLimit(req, 'create-payment-order', 5)
    const body = await readJsonBody(req)
    if (body.clientKeyId !== razorpayKeyId()) {
      throw new ApiError('Checkout configuration changed. Reload the page and try again.', 409)
    }
    const productId = Number(body.productId)
    const courierCompanyId = Number(body.courierCompanyId)
    if (!Number.isInteger(productId) || productId < 1 || productId > productNames.length) {
      throw new ApiError('Choose a valid product.', 400)
    }
    if (body.quantity !== 1) {
      throw new ApiError('Checkout currently supports one set per order.', 400)
    }
    if (!Number.isInteger(courierCompanyId) || courierCompanyId < 1) {
      throw new ApiError('Choose a valid shipping option.', 400)
    }

    const customer = validateCustomer(body)
    if (typeof body.quoteToken !== 'string') {
      throw new ApiError('Shipping quote is missing. Please refresh the rates.', 400)
    }
    const selectedOption = verifyShippingQuote(
      body.quoteToken,
      customer.pincode,
      courierCompanyId,
    )

    const orderNumber = createOrderNumber()
    const shippingPaise = selectedOption.shippingAmountRupees * 100
    const subtotalPaise = 99_900
    const totalPaise = subtotalPaise + shippingPaise
    const paymentOrder = await createRazorpayOrder(totalPaise, orderNumber)
    if (!paymentOrder.id) {
      throw new Error('Razorpay did not return an order ID.')
    }

    const sql = database()
    await sql`
      INSERT INTO nakha_orders (
        order_number, razorpay_order_id, checkout_mode, status, product_id, product_name,
        customer_name, customer_email, customer_phone, address_line1,
        address_line2, area, landmark, city, state, pincode, delivery_instructions,
        subtotal_paise, shipping_paise, courier_company_id, courier_name, estimated_delivery
      ) VALUES (
        ${orderNumber}, ${paymentOrder.id}, ${mode}, 'awaiting_payment', ${productId},
        ${productNames[productId - 1]}, ${customer.name}, ${customer.email},
        ${customer.phone}, ${customer.addressLine1}, ${customer.addressLine2},
        ${customer.area}, ${customer.landmark}, ${customer.city}, ${customer.state},
        ${customer.pincode}, ${customer.deliveryInstructions},
        ${subtotalPaise}, ${shippingPaise}, ${selectedOption.courierCompanyId},
        ${selectedOption.courierName}, ${selectedOption.estimatedDelivery}
      )
    `

    sendJson(res, 200, {
      keyId: razorpayKeyId(),
      orderId: paymentOrder.id,
      orderNumber,
      amount: totalPaise,
      currency: 'INR',
      shippingAmountRupees: selectedOption.shippingAmountRupees,
      courierName: selectedOption.courierName,
      estimatedDelivery: selectedOption.estimatedDelivery,
    })
  } catch (error) {
    sendApiError(res, error)
  }
}
