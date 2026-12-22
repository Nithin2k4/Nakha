import { useEffect, useMemo, useState } from 'react'
import './App.css'
import CheckoutPanel from './CheckoutPanel'
import { checkoutApiBaseUrl, hasCheckoutBuildConfig } from './checkoutConfig'

type Collection =
  | 'Everyday Rituals'
  | 'Designer Nails'
  | 'Bridal Collection'
  | 'Corporate Style'

type ShapeOption = 'Almond · Short' | 'Almond · Medium' | 'Square' | 'Stiletto'

type Product = {
  id: number
  name: string
  image: string
  collections: Collection[]
  note: string
  badge?: string
}

type CartLine = {
  productId: number
  quantity: number
}

const imagePath = (path: string) => `${import.meta.env.BASE_URL}images/${path}`

const products: Product[] = [
  {
    id: 1,
    name: 'Golden Hour',
    image: imagePath('products/product-07.jpg'),
    collections: ['Designer Nails', 'Bridal Collection'],
    note: 'Champagne shimmer with a touch of sparkle',
    badge: 'Signature',
  },
  {
    id: 2,
    name: 'Lavender Moon',
    image: imagePath('products/product-09.jpg'),
    collections: ['Designer Nails', 'Bridal Collection'],
    note: 'Soft lilac shimmer for your everyday magic',
    badge: 'Nakha favourite',
  },
  {
    id: 3,
    name: 'Rosewater Glow',
    image: imagePath('products/product-02.jpg'),
    collections: ['Everyday Rituals', 'Bridal Collection', 'Corporate Style'],
    note: 'A glossy pink with a pearly finish',
  },
  {
    id: 4,
    name: 'Velvet Rouge',
    image: imagePath('products/product-04.jpg'),
    collections: ['Designer Nails'],
    note: 'A deep, warm red made for a little drama',
    badge: 'New',
  },
  {
    id: 5,
    name: 'Silver Starlight',
    image: imagePath('products/product-05.jpg'),
    collections: ['Designer Nails', 'Bridal Collection'],
    note: 'Full-on silver sparkle, from every angle',
  },
  {
    id: 6,
    name: 'Cocoa Chrome',
    image: imagePath('products/product-01.jpg'),
    collections: ['Everyday Rituals', 'Corporate Style'],
    note: 'A rich metallic neutral with a golden glow',
  },
  {
    id: 7,
    name: 'Amethyst Dream',
    image: imagePath('products/product-08.jpg'),
    collections: ['Designer Nails'],
    note: 'A lilac glitter moment with celestial energy',
    badge: 'Limited edit',
  },
  {
    id: 8,
    name: 'Opal Tide',
    image: imagePath('products/product-06.jpg'),
    collections: ['Everyday Rituals', 'Corporate Style'],
    note: 'An icy blue chrome with a soft iridescent shift',
  },
  {
    id: 9,
    name: 'Bronze Muse',
    image: imagePath('products/product-03.jpg'),
    collections: ['Designer Nails', 'Corporate Style'],
    note: 'A soft bronze sheen that catches the light',
  },
  {
    id: 10,
    name: 'Lilac Stardust',
    image: imagePath('products/product-10.jpg'),
    collections: ['Designer Nails', 'Bridal Collection'],
    note: 'A lavender shimmer with a soft pink gleam',
  },
  {
    id: 11,
    name: 'Berry Veil',
    image: imagePath('products/product-11.jpg'),
    collections: ['Everyday Rituals', 'Corporate Style'],
    note: 'A glossy berry-rose finish for any day',
  },
  {
    id: 12,
    name: 'Ruby Solstice',
    image: imagePath('products/product-04.jpg'),
    collections: ['Designer Nails', 'Bridal Collection'],
    note: 'A jewel-toned red for your after-dark look',
  },
]

const collections: Collection[] = [
  'Everyday Rituals',
  'Designer Nails',
  'Bridal Collection',
  'Corporate Style',
]
const shapeOptions: ShapeOption[] = [
  'Almond · Short',
  'Almond · Medium',
  'Square',
  'Stiletto',
]
const currentYear = new Date().getFullYear()

const boxItems = [
  { name: 'Alcohol wipes', quantity: '× 2', detail: 'For a clean, fresh start' },
  { name: 'Sheets of sticky tabs', quantity: '× 2', detail: 'An alternative way to apply' },
  { name: 'Sponge buffer', quantity: '× 1', detail: 'Prep and smooth your nails' },
  { name: 'Cuticle oil roll-on', quantity: '× 1', detail: 'A little finishing-care moment' },
  { name: 'Mini nail file', quantity: '× 1', detail: 'Shape and refine as you like' },
  { name: 'Nail glue tube · 2 g', quantity: '× 1', detail: 'For a secure glue application' },
  { name: 'Acrylic cuticle stick', quantity: '× 1', detail: 'For gentle cuticle care' },
]

const formatPrice = (price: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price)

function ArrowIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M3.5 10h12m-5-5 5 5-5 5" />
    </svg>
  )
}

function BagIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path d="M5.2 8.5h13.6l1 12H4.2l1-12Z" />
      <path d="M8.5 9V6.8a3.5 3.5 0 0 1 7 0V9" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <circle cx="10.8" cy="10.8" r="6.3" />
      <path d="m15.4 15.4 4.1 4.1" />
    </svg>
  )
}

function Sparkle() {
  return <span className="sparkle" aria-hidden="true">✦</span>
}

function ShapeIcon({ shape }: { shape: ShapeOption }) {
  const paths: Record<ShapeOption, string> = {
    'Almond · Short': 'M8 26C5 20 5 11 8 6c2-3 6-3 8 0 3 5 3 14 0 20-2 3-6 3-8 0Z',
    'Almond · Medium': 'M8 29C4 22 4 10 8 4c2-3 6-3 8 0 4 6 4 18 0 25-2 3-6 3-8 0Z',
    Square: 'M6 5c0-2 2-3 6-3s6 1 6 3v23H6V5Z',
    Stiletto: 'M8 29C5 21 3 12 12 2c9 10 7 19 4 27-2 3-6 3-8 0Z',
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 24 32" fill="none">
      <path d={paths[shape]} />
    </svg>
  )
}

function App() {
  const [introVisible, setIntroVisible] = useState(
    () => !window.sessionStorage.getItem('nakha-intro-seen'),
  )
  const [activeCollection, setActiveCollection] = useState<Collection | null>(null)
  const [activeShape, setActiveShape] = useState<ShapeOption | null>(null)
  const [searchText, setSearchText] = useState('')
  const [cart, setCart] = useState<CartLine[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [expandedMenu, setExpandedMenu] = useState<'ritual' | 'shapes' | null>(null)
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null)
  const [gallerySlide, setGallerySlide] = useState(0)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [checkoutAvailable, setCheckoutAvailable] = useState(false)
  const [checkoutKeyId, setCheckoutKeyId] = useState('')
  const [checkoutStatusMessage, setCheckoutStatusMessage] = useState('')

  useEffect(() => {
    if (!introVisible) return

    const timer = window.setTimeout(() => {
      window.sessionStorage.setItem('nakha-intro-seen', 'true')
      setIntroVisible(false)
    }, 1750)

    return () => window.clearTimeout(timer)
  }, [introVisible])

  useEffect(() => {
    if (!menuOpen && selectedProductId === null) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        setExpandedMenu(null)
        setSelectedProductId(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen, selectedProductId])

  useEffect(() => {
    if (!cartOpen) return
    if (!hasCheckoutBuildConfig) {
      return
    }

    const controller = new AbortController()

    fetch(`${checkoutApiBaseUrl}/api/checkout-status`, { signal: controller.signal })
      .then(async (response) => {
        const payload: unknown = await response.json()
        if (!response.ok || !payload || typeof payload !== 'object') {
          throw new Error('Checkout setup is temporarily unavailable.')
        }
        const enabled = 'enabled' in payload && payload.enabled === true
        const keyId = 'keyId' in payload && typeof payload.keyId === 'string'
          ? payload.keyId
          : ''
        setCheckoutAvailable(enabled && Boolean(keyId))
        setCheckoutKeyId(keyId)
        setCheckoutStatusMessage(
          enabled && keyId ? '' : 'Checkout is being set up. Please try again later.',
        )
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        console.error('Could not check checkout availability.', error)
        setCheckoutAvailable(false)
        setCheckoutKeyId('')
        setCheckoutStatusMessage('Checkout is temporarily unavailable. Please try again later.')
      })

    return () => controller.abort()
  }, [cartOpen])

  const visibleProducts = useMemo(() => {
    const query = searchText.trim().toLowerCase()

    return products.filter((product) => {
      const matchesCategory =
        activeCollection === null || product.collections.includes(activeCollection)
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.note.toLowerCase().includes(query)

      return matchesCategory && matchesSearch
    })
  }, [activeCollection, searchText])

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0)
  const cartTotal = cart.reduce((total, item) => total + item.quantity * 999, 0)
  const cartProducts = cart.flatMap((line) => {
    const product = products.find((item) => item.id === line.productId)
    return product ? [{ ...line, product }] : []
  })
  const selectedProduct = products.find((product) => product.id === selectedProductId)
  const gallerySlides = selectedProduct
    ? [
        {
          label: 'The nail design',
          image: selectedProduct.image,
          alt: `${selectedProduct.name} nail design`,
        },
        {
          label: "What's in the box",
          image: imagePath('brand/box-includes.png'),
          alt: 'Everything included in a Nakha set',
        },
        {
          label: 'The Nakha signature',
          image: imagePath('brand/nakha-signature-card.png'),
          alt: 'Nakha signature press-on nail set card',
        },
      ]
    : []
  const selectedGallerySlide = gallerySlides[gallerySlide] ?? gallerySlides[0]

  const closeIntro = () => {
    window.sessionStorage.setItem('nakha-intro-seen', 'true')
    setIntroVisible(false)
  }

  const openCart = () => {
    setCheckoutAvailable(false)
    setCheckoutKeyId('')
    setCheckoutStatusMessage('')
    setCartOpen(true)
  }

  const closeCart = () => {
    setCartOpen(false)
    setCheckoutOpen(false)
  }

  const addToCart = (productId: number) => {
    setCart((currentCart) => {
      const existingLine = currentCart.find((line) => line.productId === productId)

      if (existingLine) {
        return currentCart.map((line) =>
          line.productId === productId
            ? { ...line, quantity: line.quantity + 1 }
            : line,
        )
      }

      return [...currentCart, { productId, quantity: 1 }]
    })
    openCart()
  }

  const changeQuantity = (productId: number, change: number) => {
    setCart((currentCart) =>
      currentCart
        .map((line) =>
          line.productId === productId
            ? { ...line, quantity: line.quantity + change }
            : line,
        )
        .filter((line) => line.quantity > 0),
    )
  }

  const chooseCollection = (collection: Collection | null) => {
    setActiveCollection(collection)
    setSearchText('')
    setMenuOpen(false)
    setExpandedMenu(null)
    if (collection === null) setActiveShape(null)
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })
  }

  const chooseShape = (shape: ShapeOption) => {
    setActiveShape(shape)
    setMenuOpen(false)
    setExpandedMenu(null)
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })
  }

  const changeGallerySlide = (change: number) => {
    setGallerySlide((current) => (current + change + gallerySlides.length) % gallerySlides.length)
  }

  return (
    <>
      {introVisible && (
        <div className="intro" role="status" aria-label="Welcome to Nakha">
          <div className="intro-glow" aria-hidden="true" />
          <img
            className="intro-logo"
            src={imagePath('brand/nakha-logo.png')}
            alt="Nakha — The Beautiful Luster"
          />
          <p className="intro-caption">A little luster is on its way</p>
          <button className="intro-skip" type="button" onClick={closeIntro}>
            Skip
          </button>
        </div>
      )}

      <div className="announcement">
        <Sparkle />
        <span>A little luster, made just for you</span>
        <Sparkle />
      </div>

      <header className="site-header">
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => {
            setMenuOpen((isOpen) => !isOpen)
            setExpandedMenu(null)
          }}
        >
          <span />
          <span />
        </button>

        <a className="wordmark" href="#top" aria-label="Nakha home">
          <img className="wordmark-emblem" src={imagePath('brand/nakha-emblem.png')} alt="" />
          <span className="wordmark-type">
            <span>NAKHA</span>
            <small>The Beautiful Luster</small>
          </span>
        </a>

        <button
          className="bag-button"
          type="button"
          aria-label={`Open shopping bag, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
          onClick={openCart}
        >
          <span className="bag-label">Your bag</span>
          <BagIcon />
          <span className="bag-count">{cartCount}</span>
        </button>

        <nav className={`main-nav${menuOpen ? ' is-open' : ''}`} aria-label="Main">
          <button className="nav-item nav-shop" type="button" onClick={() => chooseCollection(null)}>
            <span className="nav-index">01</span>
            <span>Shop <small>All designs</small></span>
            <ArrowIcon />
          </button>

          <div className="nav-group">
            <button
              className="nav-group-toggle"
              type="button"
              aria-expanded={expandedMenu === 'ritual'}
              onClick={() => setExpandedMenu((current) => current === 'ritual' ? null : 'ritual')}
            >
              <span><span className="nav-index">02</span>Nakha Ritual</span>
              <span className="nav-plus" aria-hidden="true">{expandedMenu === 'ritual' ? '−' : '+'}</span>
            </button>
            {expandedMenu === 'ritual' && (
              <div className="nav-submenu">
                {collections.map((collection, index) => (
                  <button
                    key={collection}
                    type="button"
                    onClick={() => chooseCollection(collection)}
                  >
                    <span>{['i', 'ii', 'iii', 'iv'][index]}</span>{collection}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="nav-group">
            <button
              className="nav-group-toggle"
              type="button"
              aria-expanded={expandedMenu === 'shapes'}
              onClick={() => setExpandedMenu((current) => current === 'shapes' ? null : 'shapes')}
            >
              <span><span className="nav-index">04</span>Shapes</span>
              <span className="nav-plus" aria-hidden="true">{expandedMenu === 'shapes' ? '−' : '+'}</span>
            </button>
            {expandedMenu === 'shapes' && (
              <div className="nav-submenu nav-shapes">
                {shapeOptions.map((shape) => (
                  <button key={shape} type="button" onClick={() => chooseShape(shape)}>
                    <ShapeIcon shape={shape} />{shape}
                  </button>
                ))}
              </div>
            )}
          </div>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow"><Sparkle /> Nails, with a little more you</p>
            <h1>Your next<br />little <em>luster.</em></h1>
            <p className="hero-description">
              A beautiful set can change the whole feeling. Find the finish
              that feels like you, and make any day a little more special.
            </p>
            <div className="hero-actions">
              <a className="button button-dark" href="#shop">
                Find your set <ArrowIcon />
              </a>
              <span className="hero-price">Every design <strong>₹999</strong></span>
            </div>
            <div className="hero-signoff">
              <span className="signoff-rule" />
              <span>Thoughtfully picked. Lovely to wear.</span>
            </div>
            <span className="hero-star hero-star-one" aria-hidden="true">✧</span>
            <span className="hero-star hero-star-two" aria-hidden="true">✦</span>
          </div>

          <div className="hero-art">
            <div className="hero-image-frame">
              <img
                src={imagePath('products/nakha-hero-set.png')}
                alt="Nakha signature set with ten gold-glitter nail extensions"
                fetchPriority="high"
              />
            </div>
            <div className="hero-art-note">
              <span className="note-icon">✧</span>
              <span><small>Meet your</small><strong>new favourite</strong></span>
            </div>
            <div className="hero-roundel" aria-hidden="true">
              <span>THE BEAUTIFUL LUSTER</span>
              <strong>✦</strong>
            </div>
            <div className="hero-flower" aria-hidden="true">✿</div>
          </div>
        </section>

        <div className="benefit-ribbon" aria-label="Nakha highlights">
          <span><i>01</i> 12 designs to discover</span>
          <span className="ribbon-divider" />
          <span><i>02</i> One lovely price · ₹999</span>
          <span className="ribbon-divider" />
          <span><i>03</i> A little kit, included</span>
        </div>

        <section className="shop-section section-wrap" id="shop">
          <div className="section-heading">
            <div>
              <p className="eyebrow"><Sparkle /> Your next set is here</p>
              <h2>Find your <em>kind of lovely.</em></h2>
              <p className="section-description">
                Pick the set that feels like you. Every design is ₹999.
              </p>
            </div>
            <span className="product-total">{visibleProducts.length.toString().padStart(2, '0')} designs</span>
          </div>

          <div className="shop-controls">
            <div className="filter-list" role="group" aria-label="Filter designs">
              <button
                className={`filter-button${activeCollection === null ? ' is-active' : ''}`}
                type="button"
                aria-pressed={activeCollection === null}
                onClick={() => chooseCollection(null)}
              >
                All designs
              </button>
              {collections.map((collection) => (
                <button
                  className={`filter-button${activeCollection === collection ? ' is-active' : ''}`}
                  key={collection}
                  type="button"
                  aria-pressed={activeCollection === collection}
                  onClick={() => chooseCollection(collection)}
                >
                  {collection}
                </button>
              ))}
            </div>
            <label className="search-field">
              <SearchIcon />
              <span className="visually-hidden">Search nail designs</span>
              <input
                type="search"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Search designs"
              />
            </label>
          </div>

          <div className="shape-filter-list" role="group" aria-label="Filter by nail shape">
            <span className="shape-filter-label">Shop by shape</span>
            {shapeOptions.map((shape) => (
              <button
                className={`shape-filter-button${activeShape === shape ? ' is-active' : ''}`}
                key={shape}
                type="button"
                aria-pressed={activeShape === shape}
                onClick={() => setActiveShape((current) => current === shape ? null : shape)}
              >
                <ShapeIcon shape={shape} />{shape}
              </button>
            ))}
            {activeShape && (
              <button
                className="shape-filter-clear"
                type="button"
                onClick={() => setActiveShape(null)}
              >
                Clear shape
              </button>
            )}
          </div>

          {activeShape && (
            <p className="shape-selection-note">
              Showing designs available in {activeShape}. Every design is offered in this shape.
            </p>
          )}

          {visibleProducts.length > 0 ? (
            <div className="product-grid">
              {visibleProducts.map((product, index) => (
                <article className="product-card" key={product.id} style={{ animationDelay: `${index * 45}ms` }}>
                  <div className="product-image-wrap">
                    <button
                      className="product-view"
                      type="button"
                      onClick={() => {
                        setSelectedProductId(product.id)
                        setGallerySlide(0)
                      }}
                      aria-label={`View ${product.name} details`}
                    >
                      <img
                        className={`product-image product-image-${product.id}`}
                        src={product.image}
                        alt=""
                        loading="lazy"
                      />
                    </button>
                    {product.badge && <span className="product-badge">{product.badge}</span>}
                    <button
                      className="quick-add"
                      type="button"
                      onClick={() => addToCart(product.id)}
                      aria-label={`Add ${product.name} to your bag`}
                    >
                      <span>Add to bag</span><span className="quick-add-plus">+</span>
                    </button>
                  </div>
                  <div className="product-info">
                    <div>
                      <span className="product-category">{product.collections[0]}</span>
                      <h3>
                        <button
                          className="product-name-button"
                          type="button"
                          onClick={() => {
                            setSelectedProductId(product.id)
                            setGallerySlide(0)
                          }}
                        >
                          {product.name}
                        </button>
                      </h3>
                    </div>
                    <span className="product-price">₹999</span>
                  </div>
                  <p className="product-note">{product.note}</p>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-search">
              <span>✧</span>
              <h3>No designs found just yet</h3>
              <p>Try a different search or explore all of our designs.</p>
              <button
                className="text-button"
                type="button"
                onClick={() => {
                  setSearchText('')
                  setActiveCollection(null)
                  setActiveShape(null)
                }}
              >
                Show all designs <ArrowIcon />
              </button>
            </div>
          )}
        </section>

        <section className="ritual-section" id="our-ritual">
          <div className="ritual-inner section-wrap">
            <div className="ritual-image">
              <img
                src={imagePath('products/product-03.jpg')}
                alt="A hand wearing Nakha's warm metallic gold nail set"
                loading="lazy"
              />
              <span className="ritual-image-caption">A little detail. A lot of feeling.</span>
            </div>
            <div className="ritual-copy">
              <p className="eyebrow"><Sparkle /> Your moment, your way</p>
              <h2>Make getting ready<br />your favourite <em>ritual.</em></h2>
              <p>
                Choose your design, take a little time for yourself, and let
                your nails finish the story. Nakha is here for the everyday
                magic and the moments you want to remember.
              </p>
              <a className="text-button" href="#shop">Explore the collection <ArrowIcon /></a>
              <span className="ritual-decoration" aria-hidden="true">✧</span>
            </div>
          </div>
        </section>

        <section className="box-section section-wrap" id="in-the-box">
          <div className="box-heading">
            <p className="eyebrow"><Sparkle /> A little something extra</p>
            <h2>Everything for your <em>nail moment.</em></h2>
            <p className="section-description">
              Your set comes with the essentials to prep, apply and finish.
            </p>
          </div>
          <div className="box-layout">
            <div className="box-photo-wrap">
              <img
                src={imagePath('brand/box-includes.png')}
                alt="Nakha packaging and nail application kit with glue, sticky tabs, wipes, buffer, oil and cuticle stick"
                loading="lazy"
              />
              <span className="box-photo-caption">Packed with care, from Nakha</span>
            </div>
            <div className="box-list">
              <p className="box-list-kicker">Kit includes</p>
              {boxItems.map((item, index) => (
                <div className="box-item" key={item.name}>
                  <span className="box-item-index">{String(index + 1).padStart(2, '0')}</span>
                  <span className="box-item-copy">
                    <strong>{item.name}</strong>
                    <small>{item.detail}</small>
                  </span>
                  <span className="box-item-quantity">{item.quantity}</span>
                </div>
              ))}
              <div className="box-footnote">
                <Sparkle />
                <span>Use glue or sticky tabs, whichever suits your moment.</span>
              </div>
            </div>
          </div>
        </section>

        <section className="how-section">
          <div className="section-wrap">
            <div className="how-heading">
              <p className="eyebrow"><Sparkle /> A lovely little ritual</p>
              <h2>Ready when <em>you are.</em></h2>
            </div>
            <div className="steps-grid">
              <article className="step-card">
                <span className="step-number">01</span>
                <span className="step-symbol">⌁</span>
                <h3>Prep gently</h3>
                <p>Clean your nails, shape them, and take a moment with the buffer.</p>
              </article>
              <article className="step-card">
                <span className="step-number">02</span>
                <span className="step-symbol">✧</span>
                <h3>Choose your hold</h3>
                <p>Apply your set with nail glue or the included sticky tabs.</p>
              </article>
              <article className="step-card">
                <span className="step-number">03</span>
                <span className="step-symbol">♡</span>
                <h3>Press &amp; hold</h3>
                <p>Place each nail and press firmly for 10–15 seconds.</p>
              </article>
              <article className="step-card">
                <span className="step-number">04</span>
                <span className="step-symbol">☾</span>
                <h3>Let it set</h3>
                <p>Give your nails a little time before water or heavy use.</p>
              </article>
            </div>
            <p className="care-note">
              Always follow the instructions included in your kit. Take care
              when applying and removing your nails.
            </p>
          </div>
        </section>

        <section className="closing-note">
          <span className="closing-flower" aria-hidden="true">✿</span>
          <p className="eyebrow">Nakha · The Beautiful Luster</p>
          <h2>Leave a little <em>sparkle</em> wherever you go.</h2>
          <a className="button button-light" href="#shop">Find your set <ArrowIcon /></a>
        </section>

        <section className="shipping-summary" aria-labelledby="shipping-summary-title">
          <div className="shipping-summary-copy">
            <p className="eyebrow"><Sparkle /> Shipping across India &amp; beyond</p>
            <h2 id="shipping-summary-title">A little luster, delivered.</h2>
            <p>
              Estimated delivery is 5–7 business days for India and international
              destinations.{' '}
              {checkoutAvailable
                ? 'Domestic courier rates are shown at checkout; international orders are quoted separately.'
                : 'Shipping rates are being configured; international orders are quoted separately.'}{' '}
              Cash on delivery is not available.
            </p>
          </div>
          <a className="shipping-summary-link" href="./shipping.html">
            See shipping details <ArrowIcon />
          </a>
        </section>
      </main>

      <footer className="site-footer">
        <a className="footer-wordmark" href="#top">NAKHA</a>
        <span className="footer-tagline">The Beautiful Luster</span>
        <p>Made for your kind of lovely.</p>
        <a className="footer-shipping" href="./shipping.html">
          Shipping details <ArrowIcon />
        </a>
        <a
          className="footer-social"
          href="https://www.instagram.com/nakha_tbl_10/"
          target="_blank"
          rel="noreferrer"
        >
          Find us on Instagram <ArrowIcon />
        </a>
        <span className="footer-copyright">© {currentYear} Nakha</span>
      </footer>

      {cartOpen && (
        <div className="cart-layer" onClick={closeCart}>
          <aside
            className="cart-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="cart-header">
              <div>
                <p className="eyebrow">A little luster, coming up</p>
                <h2 id="cart-title">Your bag <span>({cartCount})</span></h2>
              </div>
              <button
                className="close-button"
                type="button"
                aria-label="Close shopping bag"
                onClick={closeCart}
              >
                ×
              </button>
            </div>

            {cartProducts.length > 0 ? (
              <>
                <div className="cart-lines">
                  {cartProducts.map(({ productId, quantity, product }) => (
                    <div className="cart-line" key={productId}>
                      <img src={product.image} alt="" />
                      <div className="cart-line-details">
                        <strong>{product.name}</strong>
                        <span>Press-on nail set</span>
                        <div className="quantity-control" aria-label={`Quantity for ${product.name}`}>
                          <button
                            type="button"
                            aria-label={`Remove one ${product.name}`}
                            onClick={() => changeQuantity(productId, -1)}
                          >
                            −
                          </button>
                          <span>{quantity}</span>
                          <button
                            type="button"
                            aria-label={`Add one ${product.name}`}
                            onClick={() => changeQuantity(productId, 1)}
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <span className="cart-line-price">{formatPrice(quantity * 999)}</span>
                    </div>
                  ))}
                </div>
                <div className="cart-summary">
                  <div><span>Subtotal</span><strong>{formatPrice(cartTotal)}</strong></div>
                  <p>
                    {checkoutAvailable
                      ? 'Domestic shipping is calculated from your destination. Online checkout supports one set per order in India.'
                      : 'Domestic shipping rates are being configured. Online checkout supports one set per order in India.'}{' '}
                    <a href="./shipping.html">See shipping details</a>.
                  </p>
                  {cartCount !== 1 && (
                    <p className="checkout-status-note">
                      Checkout currently supports one set per order. Adjust your bag to continue.
                    </p>
                  )}
                  {!hasCheckoutBuildConfig && (
                    <p className="checkout-status-note">
                      Checkout is being set up. Please try again later.
                    </p>
                  )}
                  {checkoutStatusMessage && (
                    <p className="checkout-status-note">{checkoutStatusMessage}</p>
                  )}
                  <button
                    className="checkout-button"
                    type="button"
                    disabled={!checkoutAvailable || cartCount !== 1}
                    onClick={() => setCheckoutOpen((current) => !current)}
                  >
                    Checkout
                  </button>
                  <button className="continue-shopping" type="button" onClick={closeCart}>
                    Continue exploring
                  </button>
                </div>
                {checkoutOpen && cartCount === 1 && cartProducts[0] && (
                  <CheckoutPanel
                    available={checkoutAvailable}
                    publicKeyId={checkoutKeyId}
                    productId={cartProducts[0].productId}
                    productName={cartProducts[0].product.name}
                    onClose={() => setCheckoutOpen(false)}
                  />
                )}
              </>
            ) : (
              <div className="cart-empty">
                <span aria-hidden="true">✧</span>
                <h3>Your bag is waiting for a little luster.</h3>
                <p>Explore the collection and add a set you love.</p>
                <button
                  className="button button-dark"
                  type="button"
                  onClick={closeCart}
                >
                  Explore designs <ArrowIcon />
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {selectedProduct && selectedGallerySlide && (
        <div className="design-gallery-layer" onClick={() => setSelectedProductId(null)}>
          <section
            className="design-gallery"
            role="dialog"
            aria-modal="true"
            aria-labelledby="design-gallery-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="gallery-close"
              type="button"
              aria-label="Close design details"
              onClick={() => setSelectedProductId(null)}
            >
              ×
            </button>
            <div className="gallery-image-wrap">
              <img src={selectedGallerySlide.image} alt={selectedGallerySlide.alt} />
              <button
                className="gallery-arrow gallery-previous"
                type="button"
                aria-label="Previous slide"
                onClick={() => changeGallerySlide(-1)}
              >
                ‹
              </button>
              <button
                className="gallery-arrow gallery-next"
                type="button"
                aria-label="Next slide"
                onClick={() => changeGallerySlide(1)}
              >
                ›
              </button>
            </div>
            <div className="gallery-content">
              <p className="eyebrow"><Sparkle /> {selectedGallerySlide.label}</p>
              <h2 id="design-gallery-title">{selectedProduct.name}</h2>
              <p>{selectedProduct.note}</p>
              <div className="gallery-pagination" aria-label="Slide navigation">
                {gallerySlides.map((slide, index) => (
                  <button
                    className={gallerySlide === index ? 'is-active' : ''}
                    key={slide.label}
                    type="button"
                    aria-label={`Show slide ${index + 1}: ${slide.label}`}
                    aria-pressed={gallerySlide === index}
                    onClick={() => setGallerySlide(index)}
                  />
                ))}
                <span>{String(gallerySlide + 1).padStart(2, '0')} / 03</span>
              </div>
              <button
                className="button button-dark gallery-add"
                type="button"
                onClick={() => {
                  setSelectedProductId(null)
                  addToCart(selectedProduct.id)
                }}
              >
                Add to bag · ₹999 <ArrowIcon />
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  )
}

export default App
