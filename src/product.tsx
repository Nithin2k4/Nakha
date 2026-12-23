import { useEffect, useState, type FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './App.css'
import './CollectionPage.css'
import './ProductPage.css'
import {
  formatPrice,
  imagePath,
  productSlug,
  products,
  setPrice,
} from './catalog'

const supportEmail = 'srijaaduvala@gmail.com'
const productSlugParam = new URLSearchParams(window.location.search).get('design')
const product = products.find((item) => productSlug(item.name) === productSlugParam)
const productGallery = product
  ? [
      { src: product.image, alt: `${product.name} press-on nail design` },
      { src: imagePath('brand/box-includes.png'), alt: 'What comes with a Nakha set' },
      { src: imagePath('brand/nakha-signature-card.png'), alt: 'Nakha signature set and packaging' },
    ]
  : []

type CartLine = { productId: number; quantity: number }

const readCart = (): CartLine[] => {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem('nakha-cart') ?? '[]')
    if (!Array.isArray(parsed)) return []
    return parsed.filter((line): line is CartLine =>
      typeof line === 'object' &&
      line !== null &&
      'productId' in line &&
      typeof line.productId === 'number' &&
      products.some((item) => item.id === line.productId) &&
      'quantity' in line &&
      typeof line.quantity === 'number' &&
      Number.isInteger(line.quantity) &&
      line.quantity > 0,
    )
  } catch (error) {
    console.error('Could not restore the saved shopping bag.', error)
    return []
  }
}

export default function ProductPage() {
  const [cart, setCart] = useState<CartLine[]>(readCart)
  const [activeImage, setActiveImage] = useState(0)
  const [added, setAdded] = useState(false)
  const [reviewMessage, setReviewMessage] = useState('')

  const gallery = productGallery
  const relatedProducts = product
    ? products
        .filter((item) => item.id !== product.id && item.collections.some((collection) => product.collections.includes(collection)))
        .slice(0, 4)
    : []
  const cartCount = cart.reduce((total, line) => total + line.quantity, 0)

  useEffect(() => {
    if (!product) return
    document.title = `${product.name} Press-On Nails | Nakha`
    document.querySelector('meta[name="description"]')?.setAttribute(
      'content',
      `${product.note}. Discover the ${product.name} press-on nail set from Nakha.`,
    )
    document.querySelector('meta[property="og:title"]')?.setAttribute(
      'content',
      `${product.name} | Nakha`,
    )
    document.querySelector('meta[property="og:description"]')?.setAttribute(
      'content',
      `${product.note}. Discover the ${product.name} press-on nail set from Nakha.`,
    )
    if (productGallery[0]) {
      document.querySelector('meta[property="og:image"]')?.setAttribute('content', productGallery[0].src)
    }
  }, [])

  if (!product) {
    return (
      <main className="product-not-found">
        <p className="eyebrow">Nakha · The Beautiful Luster</p>
        <h1>We couldn't find that design.</h1>
        <a className="button button-dark" href="./index.html">Explore all designs</a>
      </main>
    )
  }

  const addToBag = () => {
    setCart((current) => {
      const existing = current.find((line) => line.productId === product.id)
      const next = existing
        ? current.map((line) =>
            line.productId === product.id
              ? { ...line, quantity: line.quantity + 1 }
              : line,
          )
        : [...current, { productId: product.id, quantity: 1 }]
      window.localStorage.setItem('nakha-cart', JSON.stringify(next))
      return next
    })
    setAdded(true)
  }

  const sendReview = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const name = String(formData.get('name') ?? '').trim()
    const rating = String(formData.get('rating') ?? '')
    const review = String(formData.get('review') ?? '').trim()
    const subject = encodeURIComponent(`Product review: ${product.name}`)
    const body = encodeURIComponent(`Product: ${product.name}\nName: ${name}\nRating: ${rating}/5\n\n${review}`)
    window.location.href = `mailto:${supportEmail}?subject=${subject}&body=${body}`
    setReviewMessage('Your email app will open with your review addressed to Nakha. Reviews are checked before being published.')
  }

  return (
    <>
      <div className="announcement">
        <span aria-hidden="true" className="sparkle">✦</span>
        <span>A little luster, made just for you · {formatPrice(setPrice)}</span>
        <span aria-hidden="true" className="sparkle">✦</span>
      </div>
      <header className="site-header collection-site-header">
        <a className="menu-toggle product-back" href="./index.html" aria-label="Back to Nakha home">←</a>
        <a className="wordmark" href="./index.html" aria-label="Nakha home">
          <img className="wordmark-emblem" src={imagePath('brand/nakha-emblem.png')} alt="" />
          <span className="wordmark-type"><span>NAKHA</span><small>The Beautiful Luster</small></span>
        </a>
        <div className="header-actions">
          <a className="bag-button" href="./index.html?bag=1" aria-label={`Open shopping bag, ${cartCount} items`}>
            <span className="bag-label">Your bag</span>
            <span className="bag-count">{cartCount}</span>
          </a>
        </div>
      </header>

      <main className="product-page">
        <nav className="product-breadcrumb" aria-label="Breadcrumb">
          <a href="./index.html">Home</a><span>/</span>
          <a href={`./collection.html?collection=${product.collections[0].toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}>
            {product.collections[0]}
          </a><span>/</span><span>{product.name}</span>
        </nav>

        <section className="product-detail-layout">
          <div className="product-gallery">
            <div className="product-main-image">
              <img src={gallery[activeImage].src} alt={gallery[activeImage].alt} />
            </div>
            <div className="product-thumbnails" aria-label="Product images">
              {gallery.map((image, index) => (
                <button
                  type="button"
                  className={index === activeImage ? 'is-active' : ''}
                  key={image.src}
                  aria-label={`Show image ${index + 1}: ${image.alt}`}
                  aria-pressed={index === activeImage}
                  onClick={() => setActiveImage(index)}
                >
                  <img src={image.src} alt="" />
                </button>
              ))}
            </div>
          </div>

          <div className="product-purchase-panel">
            <p className="eyebrow"><span className="sparkle">✦</span> {product.badge ?? 'Nakha collection'}</p>
            <h1>{product.name}</h1>
            <p className="product-detail-note">{product.note}</p>
            <div className="product-detail-price">{formatPrice(setPrice)}</div>
            <p className="product-detail-stock"><span aria-hidden="true">●</span> In stock</p>
            <div className="product-collection-tags" aria-label="Product collections">
              {product.collections.map((collection) => (
                <a key={collection} href={`./collection.html?collection=${collection.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}>
                  {collection}
                </a>
              ))}
            </div>
            <p className="product-variant-note">Explore the collection that suits your moment.</p>
            <button className="button button-dark product-add-button" type="button" onClick={addToBag}>
              Add to bag · {formatPrice(setPrice)}
            </button>
            {added && (
              <div className="product-added-message" role="status">
                Added to your bag. <a href="./index.html?bag=1">View bag</a>
              </div>
            )}
            <p className="product-shipping-note">
              Delivery estimates are 5–7 business days. Shipping is calculated by destination at checkout. Cash on delivery is not available.
            </p>
            <a className="product-shipping-link" href="./shipping.html">Shipping information →</a>

            <div className="product-detail-accordions">
              <details>
                <summary>What comes in the box</summary>
                <p>Press-on nail set, alcohol wipes, sticky tabs, sponge buffer, cuticle oil, mini nail file, nail glue and cuticle stick.</p>
              </details>
              <details>
                <summary>How to apply</summary>
                <p>Prep and clean your nails, choose glue or sticky tabs, then press each nail firmly for 10–15 seconds. Follow the instructions included in your kit.</p>
              </details>
              <details>
                <summary>Care and removal</summary>
                <p>Follow the care and removal instructions included with your set. Remove gently and stop if you feel discomfort.</p>
              </details>
            </div>
          </div>
        </section>

        <section className="product-suggestions" aria-labelledby="product-suggestions-title">
          <p className="eyebrow"><span className="sparkle">✦</span> A little more to love</p>
          <h2 id="product-suggestions-title">You may also <em>love.</em></h2>
          <div className="product-suggestion-grid">
            {relatedProducts.map((item) => (
              <article className="collection-product-card" key={item.id}>
                <a className="collection-product-image" href={`./product.html?design=${productSlug(item.name)}`}>
                  {item.badge && <span className="product-badge">{item.badge}</span>}
                  <img src={item.image} alt={item.name} loading="lazy" />
                </a>
                <div className="collection-product-info">
                  <div>
                    <span>{item.collections[0]}</span>
                    <h3><a href={`./product.html?design=${productSlug(item.name)}`}>{item.name}</a></h3>
                  </div>
                  <strong>{formatPrice(setPrice)}</strong>
                </div>
                <p>{item.note}</p>
                <a className="product-suggestion-link" href={`./product.html?design=${productSlug(item.name)}`}>View design →</a>
              </article>
            ))}
          </div>
        </section>

        <section className="product-review-section" id="reviews">
          <div className="product-review-heading">
            <p className="eyebrow"><span className="sparkle">✦</span> Your experience matters</p>
            <h2>Reviews for <em>{product.name}.</em></h2>
            <p>No customer reviews have been published for this design yet.</p>
          </div>
          <form className="product-review-form" onSubmit={sendReview}>
            <h3>Write a review</h3>
            <label>
              Your name
              <input name="name" autoComplete="name" required maxLength={80} />
            </label>
            <fieldset>
              <legend>Your rating</legend>
              <div className="review-rating-options">
                {[5, 4, 3, 2, 1].map((rating) => (
                  <label key={rating}>
                    <input type="radio" name="rating" value={rating} required />
                    <span aria-label={`${rating} stars`}>{'★'.repeat(rating)}{'☆'.repeat(5 - rating)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label>
              Your review
              <textarea name="review" required minLength={10} maxLength={2000} rows={5} />
            </label>
            <button className="button button-dark" type="submit">Continue to email</button>
            <p className="review-privacy-note">Your email app opens to send the review to Nakha. Reviews are checked before they are published; submitting here does not publish a review automatically.</p>
            {reviewMessage && <p className="review-submit-message" role="status">{reviewMessage}</p>}
          </form>
        </section>
      </main>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<ProductPage />)
