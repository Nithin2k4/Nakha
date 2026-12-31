const currentYear = new Date().getFullYear()

function ArrowIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M3.5 10h12m-5-5 5 5-5 5" />
    </svg>
  )
}

export default function ShippingPage() {
  return (
    <div className="shipping-page">
      <header className="shipping-page-header">
        <a className="shipping-page-wordmark" href="./index.html" aria-label="Nakha home">
          <span>NAKHA</span>
          <small>The Beautiful Luster</small>
        </a>
        <a className="shipping-page-back" href="./index.html">
          Back to the store <ArrowIcon />
        </a>
      </header>

      <main className="shipping-page-main">
        <p className="eyebrow">Shipping information</p>
        <h1>Shipping, wherever you are.</h1>
        <p className="shipping-page-intro">
          We deliver across India and internationally. Here’s what to expect
          when your Nakha order is on its way.
        </p>

        <div className="shipping-detail-grid">
          <article className="shipping-detail-card">
            <span>01</span>
            <h2>Delivery coverage</h2>
            <p>We ship across India and to international destinations.</p>
          </article>
          <article className="shipping-detail-card">
            <span>02</span>
            <h2>Estimated delivery</h2>
            <p>
              Estimated delivery is 5–7 business days for domestic and
              international orders. Actual timing may vary by destination.
            </p>
          </article>
          <article className="shipping-detail-card">
            <span>03</span>
            <h2>Shipping charges</h2>
            <p>
              Flat domestic delivery is ₹91 within Telangana and ₹114 for
              other Indian states, charged once per order regardless of the
              number of sets. International shipping is quoted separately.
            </p>
          </article>
          <article className="shipping-detail-card">
            <span>04</span>
            <h2>Payment</h2>
            <p>Cash on delivery (COD) is not available.</p>
          </article>
        </div>

        <p className="shipping-page-note">
          Online payment is required for domestic checkout; cash on delivery is
          not available. For an international shipping quote,{' '}
          <a href="https://www.instagram.com/nakhaa_10/" target="_blank" rel="noreferrer">
            contact us on Instagram
          </a>.
        </p>

        <a className="shipping-page-cta" href="./index.html">
          Explore the collection <ArrowIcon />
        </a>
      </main>

      <footer className="shipping-page-footer">
        <a href="./index.html">NAKHA</a>
        <span>© {currentYear} Nakha</span>
      </footer>
    </div>
  )
}
