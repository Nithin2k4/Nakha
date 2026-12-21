import { useState, type FormEvent } from 'react'
import { checkoutApiBaseUrl } from './checkoutConfig'

type CheckoutPanelProps = {
  available: boolean
  publicKeyId: string
  productId: number
  productName: string
  onClose: () => void
}

type CustomerDetails = {
  name: string
  email: string
  phone: string
  addressLine1: string
  addressLine2: string
  city: string
  state: string
  pincode: string
}

type ShippingOption = {
  courierCompanyId: number
  courierName: string
  shippingAmountRupees: number
  estimatedDelivery: string
  quoteToken: string
}

type PaymentOrder = {
  keyId: string
  orderId: string
  orderNumber: string
  amount: number
  currency: 'INR'
  shippingAmountRupees: number
  courierName: string
  estimatedDelivery: string
}

type PaymentSuccess = {
  razorpay_order_id: string
  razorpay_payment_id: string
  razorpay_signature: string
}

type RazorpayOptions = {
  key: string
  amount: number
  currency: string
  name: string
  description: string
  order_id: string
  prefill: { name: string; email: string; contact: string }
  theme: { color: string }
  handler: (response: PaymentSuccess) => void
  modal: { ondismiss: () => void }
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => {
      open: () => void
      on: (event: string, handler: (response: { error?: { description?: string } }) => void) => void
    }
  }
}

const initialCustomer: CustomerDetails = {
  name: '',
  email: '',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  pincode: '',
}

export default function CheckoutPanel({
  available,
  publicKeyId,
  productId,
  productName,
  onClose,
}: CheckoutPanelProps) {
  const [customer, setCustomer] = useState(initialCustomer)
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([])
  const [selectedCourierId, setSelectedCourierId] = useState<number | null>(null)
  const [loadingRates, setLoadingRates] = useState(false)
  const [paying, setPaying] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [orderNumber, setOrderNumber] = useState('')
  const [fulfillmentPending, setFulfillmentPending] = useState(false)
  const [testPayment, setTestPayment] = useState(false)

  const selectedOption = shippingOptions.find(
    (option) => option.courierCompanyId === selectedCourierId,
  )

  const updateCustomer = (field: keyof CustomerDetails, value: string) => {
    setCustomer((current) => ({ ...current, [field]: value }))
    if (field === 'pincode') {
      setShippingOptions([])
      setSelectedCourierId(null)
    }
  }

  const getRates = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoadingRates(true)
    setErrorMessage('')
    setShippingOptions([])
    setSelectedCourierId(null)

    try {
      const response = await fetch(`${checkoutApiBaseUrl}/api/shipping-rates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pincode: customer.pincode }),
      })
      const payload = await readResponse<{ options: ShippingOption[] }>(response)
      setShippingOptions(payload.options)
      if (payload.options.length > 0) {
        setSelectedCourierId(payload.options[0].courierCompanyId)
      }
    } catch (error) {
      setErrorMessage(errorMessageFrom(error))
    } finally {
      setLoadingRates(false)
    }
  }

  const beginPayment = async () => {
    if (!selectedOption) {
      setErrorMessage('Choose a shipping option before continuing.')
      return
    }

    setPaying(true)
    setErrorMessage('')
    let checkoutOpened = false
    try {
      const response = await fetch(`${checkoutApiBaseUrl}/api/create-payment-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          quantity: 1,
          courierCompanyId: selectedOption.courierCompanyId,
          quoteToken: selectedOption.quoteToken,
          clientKeyId: publicKeyId,
          ...customer,
        }),
      })
      const paymentOrder = await readResponse<PaymentOrder>(response)
      if (paymentOrder.keyId !== publicKeyId) {
        throw new Error('Checkout configuration changed. Reload the page and try again.')
      }
      await openRazorpay(paymentOrder)
      checkoutOpened = true
    } catch (error) {
      setErrorMessage(errorMessageFrom(error))
    } finally {
      if (!checkoutOpened) setPaying(false)
    }
  }

  const openRazorpay = async (paymentOrder: PaymentOrder) => {
    await loadRazorpayScript()
    if (!window.Razorpay) {
      throw new Error('Razorpay checkout could not be loaded. Please try again.')
    }

    const checkout = new window.Razorpay({
      key: paymentOrder.keyId,
      amount: paymentOrder.amount,
      currency: paymentOrder.currency,
      name: 'Nakha',
      description: `${productName} · one press-on nail set`,
      order_id: paymentOrder.orderId,
      prefill: {
        name: customer.name,
        email: customer.email,
        contact: customer.phone,
      },
      theme: { color: '#765f80' },
      modal: { ondismiss: () => setPaying(false) },
      handler: (response) => {
        void verifyPayment(response)
      },
    })
    checkout.on('payment.failed', (response) => {
      setPaying(false)
      setErrorMessage(
        response.error?.description ?? 'Payment was not completed. You can try again.',
      )
    })
    checkout.open()
  }

  const verifyPayment = async (payment: PaymentSuccess) => {
    setPaying(true)
    setErrorMessage('')
    try {
      const response = await fetch(`${checkoutApiBaseUrl}/api/verify-payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payment),
      })
      const payload = await readResponse<{
        status: string
        orderNumber: string
        message?: string
      }>(response)
      setOrderNumber(payload.orderNumber)
      setFulfillmentPending(payload.status === 'fulfillment_pending')
      setTestPayment(payload.status === 'test_paid')
    } catch (error) {
      setErrorMessage(
        `${errorMessageFrom(error)} If your bank shows a charge, keep your payment ID and contact Nakha.`,
      )
    } finally {
      setPaying(false)
    }
  }

  if (!available) {
    return (
      <section className="checkout-panel" aria-live="polite">
        <p className="eyebrow">Checkout setup</p>
        <p>Online checkout is being set up. Please try again later.</p>
        <button className="continue-shopping" type="button" onClick={onClose}>
          Back to your bag
        </button>
      </section>
    )
  }

  if (orderNumber) {
    return (
      <section className="checkout-panel checkout-result" aria-live="polite">
        <p className="eyebrow">
          {testPayment ? 'Test payment complete' : fulfillmentPending ? 'Payment received' : 'Thank you'}
        </p>
        <h3>
          {testPayment
            ? 'The test payment was verified.'
            : fulfillmentPending
              ? 'Your order is saved.'
              : 'Your order is confirmed.'}
        </h3>
        <p>Order number: <strong>{orderNumber}</strong></p>
        {testPayment && <p>No live order or shipment was created.</p>}
        {!fulfillmentPending && !testPayment && (
          <p>We’ll prepare your shipment and share updates as it is arranged.</p>
        )}
        {fulfillmentPending && (
          <p>
            Shipping registration is delayed. Please contact us on{' '}
            <a href="https://www.instagram.com/nakha_tbl_10/" target="_blank" rel="noreferrer">
              Instagram
            </a>{' '}
            with your order number.
          </p>
        )}
        <button className="continue-shopping" type="button" onClick={onClose}>
          Close
        </button>
      </section>
    )
  }

  return (
    <section className="checkout-panel">
      <div className="checkout-panel-heading">
        <div>
          <p className="eyebrow">Delivery details</p>
          <h3>Where should we send it?</h3>
        </div>
        <button className="checkout-back" type="button" onClick={onClose}>
          Back to bag
        </button>
      </div>
      <p className="checkout-country-note">
        Online checkout currently supports delivery within India. For international orders,
        please contact us.
      </p>
      <p className="checkout-country-note">
        Delivery details are stored to manage your order and sent to Shiprocket for shipping.
        Payment is handled by Razorpay.
      </p>

      <form className="checkout-form" onSubmit={(event) => void getRates(event)}>
        <label>
          Full name
          <input
            autoComplete="name"
            maxLength={100}
            required
            value={customer.name}
            onChange={(event) => updateCustomer('name', event.target.value)}
          />
        </label>
        <label>
          Email
          <input
            autoComplete="email"
            maxLength={254}
            required
            type="email"
            value={customer.email}
            onChange={(event) => updateCustomer('email', event.target.value)}
          />
        </label>
        <label>
          Phone
          <input
            autoComplete="tel"
            maxLength={16}
            required
            type="tel"
            value={customer.phone}
            onChange={(event) => updateCustomer('phone', event.target.value)}
          />
        </label>
        <label>
          Address
          <input
            autoComplete="address-line1"
            maxLength={150}
            required
            value={customer.addressLine1}
            onChange={(event) => updateCustomer('addressLine1', event.target.value)}
          />
        </label>
        <label>
          Apartment, suite, etc. <span>(optional)</span>
          <input
            autoComplete="address-line2"
            maxLength={150}
            value={customer.addressLine2}
            onChange={(event) => updateCustomer('addressLine2', event.target.value)}
          />
        </label>
        <div className="checkout-form-row">
          <label>
            City
            <input
              autoComplete="address-level2"
              maxLength={80}
              required
              value={customer.city}
              onChange={(event) => updateCustomer('city', event.target.value)}
            />
          </label>
          <label>
            State
            <input
              autoComplete="address-level1"
              maxLength={80}
              required
              value={customer.state}
              onChange={(event) => updateCustomer('state', event.target.value)}
            />
          </label>
        </div>
        <label>
          PIN code
          <input
            autoComplete="postal-code"
            inputMode="numeric"
            maxLength={6}
            pattern="[0-9]{6}"
            required
            value={customer.pincode}
            onChange={(event) => updateCustomer('pincode', event.target.value)}
          />
        </label>
        <button className="checkout-rate-button" type="submit" disabled={loadingRates}>
          {loadingRates ? 'Checking rates…' : 'Check shipping options'}
        </button>
      </form>

      {shippingOptions.length > 0 && (
        <fieldset className="shipping-options">
          <legend>Choose shipping</legend>
          {shippingOptions.map((option) => (
            <label className="shipping-option" key={option.courierCompanyId}>
              <input
                checked={selectedCourierId === option.courierCompanyId}
                name="courier"
                onChange={() => setSelectedCourierId(option.courierCompanyId)}
                type="radio"
              />
              <span>
                <strong>{option.courierName}</strong>
                <small>Estimated delivery: {option.estimatedDelivery}</small>
              </span>
              <strong>₹{option.shippingAmountRupees}</strong>
            </label>
          ))}
          {selectedOption && (
            <div className="checkout-total">
              <span>Total including shipping</span>
              <strong>₹{999 + selectedOption.shippingAmountRupees}</strong>
            </div>
          )}
          <button
            className="checkout-pay-button"
            type="button"
            disabled={paying || selectedCourierId === null}
            onClick={() => void beginPayment()}
          >
            {paying ? 'Please wait…' : 'Continue to secure payment'}
          </button>
        </fieldset>
      )}

      {errorMessage && <p className="checkout-error" role="alert">{errorMessage}</p>}
      {paying && <p className="checkout-progress" role="status">Confirming your order…</p>}
    </section>
  )
}

async function readResponse<T>(response: Response): Promise<T> {
  const payload: unknown = await response.json().catch(() => null)
  if (!payload || typeof payload !== 'object') {
    throw new Error('The checkout service returned an invalid response.')
  }
  if (!response.ok) {
    const error = 'error' in payload && typeof payload.error === 'string'
      ? payload.error
      : 'The request could not be completed.'
    throw new Error(error)
  }
  return payload as T
}

function errorMessageFrom(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}

function loadRazorpayScript(): Promise<void> {
  if (window.Razorpay) return Promise.resolve()

  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
    )
    const script = existing ?? document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => {
      if (!existing) script.remove()
      reject(new Error('Razorpay checkout could not be loaded.'))
    }
    if (!existing) document.body.appendChild(script)
  })
}
