import { useState, type FormEvent } from 'react'
import { checkoutApiBaseUrl } from './checkoutConfig'
import { setPrice } from './catalog'

type CheckoutItem = {
  productId: number
  name: string
  image: string
  quantity: number
}

type CheckoutPanelProps = {
  available: boolean
  publicKeyId: string
  items: CheckoutItem[]
  subtotal: number
  onClose: () => void
}

type CustomerDetails = {
  name: string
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
  area: '',
  landmark: '',
  city: '',
  state: '',
  pincode: '',
  deliveryInstructions: '',
}

const indianStates = [
  'Andaman and Nicobar Islands',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
]

export default function CheckoutPanel({
  available,
  publicKeyId,
  items,
  subtotal,
  onClose,
}: CheckoutPanelProps) {
  const totalQuantity = items.reduce((total, item) => total + item.quantity, 0)
  const productNames = items.map((item) => item.name)
  const [checkoutDetails, setCheckoutDetails] = useState(() => {
    const savedAddress = readDefaultAddress()
    return {
      customer: savedAddress ?? initialCustomer,
      isDefaultAddress: savedAddress !== null,
    }
  })
  const { customer, isDefaultAddress } = checkoutDetails
  const estimatedShipping = customer.state
    ? customer.state === 'Telangana' ? 91 : 114
    : null
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([])
  const [selectedCourierId, setSelectedCourierId] = useState<number | null>(null)
  const [loadingRates, setLoadingRates] = useState(false)
  const [addressReady, setAddressReady] = useState(false)
  const [paying, setPaying] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [orderNumber, setOrderNumber] = useState('')
  const [fulfillmentPending, setFulfillmentPending] = useState(false)
  const [testPayment, setTestPayment] = useState(false)

  const selectedOption = shippingOptions.find(
    (option) => option.courierCompanyId === selectedCourierId,
  )
  const orderSummary = (
    <div className="checkout-order-summary">
      {items.map((item) => (
        <div className="checkout-order-product" key={item.productId}>
          <img src={item.image} alt="" />
          <div>
            <strong>{item.name}</strong>
            <span>Press-on nail set · Qty {item.quantity}</span>
          </div>
          <strong>₹{setPrice * item.quantity}</strong>
        </div>
      ))}
      <dl>
        <div>
          <dt>Items</dt>
          <dd>₹{subtotal}</dd>
        </div>
        <div>
          <dt>Delivery</dt>
          <dd>
            {selectedOption
              ? `₹${selectedOption.shippingAmountRupees}`
              : estimatedShipping !== null
                ? `₹${estimatedShipping}`
              : available
                ? 'Calculated after address'
                : 'Not configured'}
          </dd>
        </div>
        <div className="checkout-order-total">
          <dt>Order total</dt>
          <dd>
            {selectedOption
              ? `₹${subtotal + selectedOption.shippingAmountRupees}`
              : estimatedShipping !== null
                ? `₹${subtotal + estimatedShipping}`
                : `₹${subtotal} + delivery`}
          </dd>
        </div>
      </dl>
    </div>
  )

  const updateCustomer = (field: keyof CustomerDetails, value: string) => {
    setAddressReady(false)
    setCheckoutDetails((current) => ({
      ...current,
      customer: { ...current.customer, [field]: value },
    }))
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
      if (isDefaultAddress) {
        window.localStorage.setItem(
          'nakha-default-address',
          JSON.stringify({ ...customer, deliveryInstructions: '' }),
        )
      } else {
        window.localStorage.removeItem('nakha-default-address')
      }

      if (!available) {
        setAddressReady(true)
        return
      }

      const response = await fetch(`${checkoutApiBaseUrl}/api/shipping-rates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pincode: customer.pincode,
          state: customer.state,
          quantity: totalQuantity,
        }),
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
          items: items.map(({ productId, quantity }) => ({ productId, quantity })),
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
      description: `${productNames.join(', ')} · ${totalQuantity} set${totalQuantity === 1 ? '' : 's'}`,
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

  if (!available && addressReady) {
    return (
      <section className="checkout-panel checkout-address-preview" aria-live="polite">
        <p className="eyebrow">Delivery address</p>
        <h3>Address details ready</h3>
        {orderSummary}
        <address>
          <strong>{customer.name}</strong>
          <span>{customer.addressLine1}</span>
          {customer.addressLine2 && <span>{customer.addressLine2}</span>}
          <span>{[customer.area, customer.landmark].filter(Boolean).join(', ')}</span>
          <span>{customer.city}, {customer.state} {customer.pincode}</span>
          <span>India</span>
          <span>{customer.phone}</span>
          <span>{customer.email}</span>
          {customer.deliveryInstructions && (
            <span>Delivery instructions: {customer.deliveryInstructions}</span>
          )}
        </address>
        <p>
          This is only an address preview. Courier validation, payment, and order placement require
          checkout configuration.
        </p>
        <button
          className="checkout-rate-button"
          type="button"
          onClick={() => setAddressReady(false)}
        >
          Edit address
        </button>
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
            <a href="https://www.instagram.com/nakhaa_10/" target="_blank" rel="noreferrer">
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
          <p className="eyebrow">Add delivery address</p>
          <h3>Enter your delivery details</h3>
        </div>
        <button className="checkout-back" type="button" onClick={onClose}>
          Back to bag
        </button>
      </div>
      <p className="checkout-country-note">
        Domestic delivery is ₹91 within Telangana and ₹114 in other states,
        charged once per order regardless of set quantity.
      </p>
      {!available && (
        <p className="checkout-country-note">
          You can preview your address and fixed delivery charge. Courier validation, payment, and
          order placement are not configured yet.
        </p>
      )}
      {orderSummary}

      <form className="checkout-form" onSubmit={(event) => void getRates(event)}>
        <label>
          Country/Region
          <select autoComplete="country-name" defaultValue="India" disabled>
            <option>India</option>
          </select>
        </label>
        <label>
          Full name (first and last name)
          <input
            autoComplete="name"
            maxLength={100}
            required
            value={customer.name}
            onChange={(event) => updateCustomer('name', event.target.value)}
          />
        </label>
        <label>
          Mobile number
          <input
            autoComplete="tel"
            maxLength={16}
            required
            type="tel"
            value={customer.phone}
            onChange={(event) => updateCustomer('phone', event.target.value)}
          />
          <span className="checkout-field-note">May be used to assist delivery.</span>
        </label>
        <label>
          Email address <span>(for order updates)</span>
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
          Flat, house no., building, company, apartment
          <input
            autoComplete="address-line1"
            maxLength={150}
            required
            value={customer.addressLine1}
            onChange={(event) => updateCustomer('addressLine1', event.target.value)}
          />
        </label>
        <label>
          Area, street, sector, village
          <input
            autoComplete="address-line3"
            maxLength={150}
            required
            value={customer.area}
            onChange={(event) => updateCustomer('area', event.target.value)}
          />
        </label>
        <label>
          Landmark <span>(optional)</span>
          <input
            maxLength={100}
            placeholder="E.g. near Apollo Hospital"
            value={customer.landmark}
            onChange={(event) => updateCustomer('landmark', event.target.value)}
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
            Town/City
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
            <select
              autoComplete="address-level1"
              required
              value={customer.state}
              onChange={(event) => updateCustomer('state', event.target.value)}
            >
              <option value="">Choose a state</option>
              {indianStates.map((state) => <option key={state}>{state}</option>)}
            </select>
          </label>
        </div>
        <label>
          Pincode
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
        <label className="checkout-default-address">
          <input
            checked={isDefaultAddress}
            onChange={(event) => setCheckoutDetails((current) => ({
              ...current,
              isDefaultAddress: event.target.checked,
            }))}
            type="checkbox"
          />
          <span>
            Make this my default address
            <small>Saved only in this browser.</small>
          </span>
        </label>
        <details className="checkout-instructions">
          <summary>Delivery instructions (optional)</summary>
          <label>
            Preferences, notes, access codes and more
            <textarea
              maxLength={300}
              rows={3}
              value={customer.deliveryInstructions}
              onChange={(event) => updateCustomer('deliveryInstructions', event.target.value)}
            />
          </label>
        </details>
        <button className="checkout-rate-button" type="submit" disabled={loadingRates}>
          {loadingRates ? 'Checking delivery options…' : 'Use this address'}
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
              <strong>₹{subtotal + selectedOption.shippingAmountRupees}</strong>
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

function readDefaultAddress(): CustomerDetails | null {
  try {
    const stored = window.localStorage.getItem('nakha-default-address')
    if (!stored) return null
    const parsed: unknown = JSON.parse(stored)
    if (isCustomerDetails(parsed)) return parsed
    throw new Error('Saved delivery address data is invalid.')
  } catch (error) {
    console.error('Could not restore the saved delivery address.', error)
    return null
  }
}

function isCustomerDetails(value: unknown): value is CustomerDetails {
  return typeof value === 'object' &&
    value !== null &&
    'name' in value && typeof value.name === 'string' &&
    'email' in value && typeof value.email === 'string' &&
    'phone' in value && typeof value.phone === 'string' &&
    'addressLine1' in value && typeof value.addressLine1 === 'string' &&
    'addressLine2' in value && typeof value.addressLine2 === 'string' &&
    'area' in value && typeof value.area === 'string' &&
    'landmark' in value && typeof value.landmark === 'string' &&
    'city' in value && typeof value.city === 'string' &&
    'state' in value && typeof value.state === 'string' &&
    'pincode' in value && typeof value.pincode === 'string' &&
    'deliveryInstructions' in value && typeof value.deliveryInstructions === 'string'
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
