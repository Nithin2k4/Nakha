import { useEffect, useMemo, useState } from 'react'
import './App.css'
import CheckoutPanel from './CheckoutPanel'
import { checkoutApiBaseUrl, hasCheckoutBuildConfig } from './checkoutConfig'

type Collection =
  | 'Everyday Rituals'
  | 'Designer Nails'
  | 'Bridal Collection'
  | 'Corporate Style'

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

type SortOrder = 'featured' | 'name'

const imagePath = (path: string) => `${import.meta.env.BASE_URL}images/${path}`
const setPrice = 999
const whatsappNumber = '919553242864'
const supportEmail = 'srijaaduvala@gmail.com'
const instagramUrl = 'https://www.instagram.com/nakhaa_10/'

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
const currentYear = new Date().getFullYear()
const announcements = [
  'A little luster, made just for you',
  '12 designs to discover · ₹999 each',
  'Estimated delivery in 5–7 business days · No cash on delivery',
]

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

function HeartIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path d="M20.2 8.6c0 5.2-8.2 10.1-8.2 10.1S3.8 13.8 3.8 8.6a4.1 4.1 0 0 1 7.3-2.5l.9 1.1.9-1.1a4.1 4.1 0 0 1 7.3 2.5Z" />
    </svg>
  )
}

function Sparkle() {
  return <span className="sparkle" aria-hidden="true">✦</span>
}

const isCartLine = (value: unknown): value is CartLine =>
  typeof value === 'object' &&
  value !== null &&
  'productId' in value &&
  typeof value.productId === 'number' &&
  products.some((product) => product.id === value.productId) &&
  'quantity' in value &&
  typeof value.quantity === 'number' &&
  Number.isInteger(value.quantity) &&
  value.quantity > 0

const readStoredCart = (): CartLine[] => {
  try {
    const stored = window.localStorage.getItem('nakha-cart')
    if (!stored) return []
    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed)) throw new Error('Saved shopping bag data is invalid.')
    return parsed.filter(isCartLine)
  } catch (error) {
    console.error('Could not restore the saved shopping bag.', error)
    return []
  }
}

const readStoredWishlist = (): number[] => {
  try {
    const stored = window.localStorage.getItem('nakha-wishlist')
    if (!stored) return []
    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed)) throw new Error('Saved wishlist data is invalid.')
    return parsed.filter(
      (id): id is number =>
        typeof id === 'number' && products.some((product) => product.id === id),
    )
  } catch (error) {
    console.error('Could not restore the saved wishlist.', error)
    return []
  }
}

function App() {
  const [introVisible, setIntroVisible] = useState(
    () => !window.sessionStorage.getItem('nakha-intro-seen'),
  )
  const [activeCollection, setActiveCollection] = useState<Collection | null>(null)
  const [searchText, setSearchText] = useState('')
  const [cart, setCart] = useState<CartLine[]>(readStoredCart)
  const [wishlist, setWishlist] = useState<number[]>(readStoredWishlist)
  const [wishlistOnly, setWishlistOnly] = useState(false)
  const [newArrivalsOnly, setNewArrivalsOnly] = useState(false)
  const [sortOrder, setSortOrder] = useState<SortOrder>('featured')
  const [announcementIndex, setAnnouncementIndex] = useState(0)
  const [announcementPaused, setAnnouncementPaused] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [expandedMenu, setExpandedMenu] = useState<'collections' | null>(null)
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
    if (announcementPaused) return
    const timer = window.setInterval(() => {
      setAnnouncementIndex((current) => (current + 1) % announcements.length)
    }, 4200)
    return () => window.clearInterval(timer)
  }, [announcementPaused])

  useEffect(() => {
    window.localStorage.setItem('nakha-cart', JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    window.localStorage.setItem('nakha-wishlist', JSON.stringify(wishlist))
  }, [wishlist])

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

    const filtered = products.filter((product) => {
      const matchesCategory =
        activeCollection === null || product.collections.includes(activeCollection)
      const matchesWishlist = !wishlistOnly || wishlist.includes(product.id)
      const matchesArrival = !newArrivalsOnly || product.badge === 'New'
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.note.toLowerCase().includes(query)

      return matchesCategory && matchesWishlist && matchesArrival && matchesSearch
    })
    return sortOrder === 'name'
      ? [...filtered].sort((first, second) => first.name.localeCompare(second.name))
      : filtered
  }, [activeCollection, newArrivalsOnly, searchText, sortOrder, wishlist, wishlistOnly])

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0)
  const cartTotal = cart.reduce((total, item) => total + item.quantity * setPrice, 0)
  const newArrival = products.find((product) => product.badge === 'New')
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
    setWishlistOnly(false)
    setNewArrivalsOnly(false)
    setMenuOpen(false)
    setExpandedMenu(null)
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })
  }

  const chooseNewArrivals = () => {
    setActiveCollection(null)
    setSearchText('')
    setWishlistOnly(false)
    setNewArrivalsOnly(true)
    setMenuOpen(false)
    setExpandedMenu(null)
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })
  }

  const toggleWishlist = (productId: number) => {
    setWishlist((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId],
    )
  }

  const chooseWishlist = () => {
    setWishlistOnly((current) => !current)
    setActiveCollection(null)
    setNewArrivalsOnly(false)
    setSearchText('')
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
        <span key={announcementIndex} aria-live="off">
          {announcements[announcementIndex]}
        </span>
        <button
          className="announcement-toggle"
          type="button"
          aria-label={announcementPaused ? 'Resume announcements' : 'Pause announcements'}
          onClick={() => setAnnouncementPaused((current) => !current)}
        >
          {announcementPaused ? 'Play' : 'Pause'}
        </button>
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

        <nav className="desktop-nav" aria-label="Store">
          <button type="button" onClick={() => chooseCollection(null)}>Shop all</button>
          <button type="button" onClick={chooseNewArrivals}>New arrivals</button>
          <a href="#collections">Collections</a>
          <a href="#our-ritual">About</a>
          <a href="#contact">Contact</a>
        </nav>

        <div className="header-actions">
          <button
            className="header-icon-button search-shortcut"
            type="button"
            aria-label="Search designs"
            onClick={() => {
              document.getElementById('design-search')?.focus()
              document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })
            }}
          >
            <SearchIcon />
          </button>
          <button
            className={`header-icon-button wishlist-button${wishlistOnly ? ' is-active' : ''}`}
            type="button"
            aria-label={wishlistOnly ? 'Show all designs' : `Show saved designs, ${wishlist.length} saved`}
            aria-pressed={wishlistOnly}
            onClick={chooseWishlist}
          >
            <HeartIcon />
            {wishlist.length > 0 && <span className="header-action-count">{wishlist.length}</span>}
          </button>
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
        </div>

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
              aria-expanded={expandedMenu === 'collections'}
              onClick={() => setExpandedMenu((current) => current === 'collections' ? null : 'collections')}
            >
              <span><span className="nav-index">02</span>Collections</span>
              <span className="nav-plus" aria-hidden="true">{expandedMenu === 'collections' ? '−' : '+'}</span>
            </button>
            {expandedMenu === 'collections' && (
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
          <button className="nav-item" type="button" onClick={chooseNewArrivals}>
            <span className="nav-index">03</span>
            <span>New arrivals</span>
            <ArrowIcon />
          </button>
          <a className="nav-item" href="#our-ritual" onClick={() => setMenuOpen(false)}>
            <span className="nav-index">04</span>
            <span>About Nakha</span>
            <ArrowIcon />
          </a>
          <a className="nav-item" href="#faq" onClick={() => setMenuOpen(false)}>
            <span className="nav-index">05</span>
            <span>FAQs</span>
            <ArrowIcon />
          </a>
          <a className="nav-item" href="#contact" onClick={() => setMenuOpen(false)}>
            <span className="nav-index">06</span>
            <span>Contact us</span>
            <ArrowIcon />
          </a>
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
                Shop now <ArrowIcon />
              </a>
              <span className="hero-price">Every design <strong>{formatPrice(setPrice)}</strong></span>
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

        <section className="collections-section section-wrap" id="collections">
          <div className="section-heading">
            <div>
              <p className="eyebrow"><Sparkle /> Find your finish</p>
              <h2>Shop by <em>collection.</em></h2>
            </div>
            <button className="text-button" type="button" onClick={() => chooseCollection(null)}>
              Shop all designs <ArrowIcon />
            </button>
          </div>
          <div className="collection-grid">
            {collections.map((collection) => {
              const collectionProduct = products.find((product) =>
                product.collections.includes(collection),
              )
              if (!collectionProduct) return null
              return (
                <button
                  className="collection-card"
                  key={collection}
                  type="button"
                  onClick={() => chooseCollection(collection)}
                >
                  <img src={collectionProduct.image} alt="" loading="lazy" />
                  <span className="collection-card-overlay" />
                  <span className="collection-card-title">{collection}</span>
                  <span className="collection-card-cta">Explore collection <ArrowIcon /></span>
                </button>
              )
            })}
          </div>
        </section>

        {newArrival && (
          <section className="new-arrival-section section-wrap" aria-labelledby="new-arrival-title">
            <div className="new-arrival-image">
              <img src={newArrival.image} alt={`${newArrival.name} press-on nail design`} loading="lazy" />
              <span className="product-badge">{newArrival.badge}</span>
            </div>
            <div className="new-arrival-copy">
              <p className="eyebrow"><Sparkle /> Just arrived</p>
              <h2 id="new-arrival-title">{newArrival.name}</h2>
              <p>{newArrival.note}</p>
              <span className="new-arrival-price">{formatPrice(setPrice)}</span>
              <div className="new-arrival-actions">
                <button
                  className="button button-dark"
                  type="button"
                  onClick={() => {
                    setSelectedProductId(newArrival.id)
                    setGallerySlide(0)
                  }}
                >
                  Discover the set <ArrowIcon />
                </button>
                <button
                  className="text-button"
                  type="button"
                  onClick={chooseNewArrivals}
                >
                  Shop new arrivals
                </button>
              </div>
            </div>
          </section>
        )}

        <section className="shop-section section-wrap" id="shop">
          <div className="section-heading">
            <div>
              <p className="eyebrow"><Sparkle /> {wishlistOnly ? 'Your saved designs' : newArrivalsOnly ? 'Fresh from Nakha' : 'Your next set is here'}</p>
              <h2>{wishlistOnly ? <>Your <em>wishlist.</em></> : newArrivalsOnly ? <>New <em>arrivals.</em></> : <>Find your <em>kind of lovely.</em></>}</h2>
              <p className="section-description">
                Pick the set that feels like you. Every design is ₹999.
              </p>
            </div>
            <span className="product-total">{visibleProducts.length} {visibleProducts.length === 1 ? 'design' : 'designs'}</span>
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
              id="design-search"
                type="search"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Search designs"
              />
            </label>
            <label className="sort-field">
            <span>Sort by</span>
            <select
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value === 'name' ? 'name' : 'featured')}
            >
              <option value="featured">Featured</option>
              <option value="name">Name, A–Z</option>
            </select>
            </label>
          </div>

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
                      className={`product-wishlist${wishlist.includes(product.id) ? ' is-active' : ''}`}
                      type="button"
                      aria-label={`${wishlist.includes(product.id) ? 'Remove' : 'Save'} ${product.name} ${wishlist.includes(product.id) ? 'from' : 'to'} wishlist`}
                      aria-pressed={wishlist.includes(product.id)}
                      onClick={() => toggleWishlist(product.id)}
                    >
                      <HeartIcon />
                    </button>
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
                    <span className="product-price">{formatPrice(setPrice)}</span>
                  </div>
                  <div className="product-stock">
                    <span aria-hidden="true">●</span> In stock
                  </div>
                  <p className="product-note">{product.note}</p>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-search">
              <span>✧</span>
              <h3>{wishlistOnly ? 'No saved designs yet' : 'No designs found just yet'}</h3>
              <p>{wishlistOnly ? 'Tap the heart on a design to save it here.' : 'Try a different search or explore all of our designs.'}</p>
              <button
                className="text-button"
                type="button"
                onClick={() => {
                  setSearchText('')
                  setActiveCollection(null)
                  setWishlistOnly(false)
                  setNewArrivalsOnly(false)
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

        <section className="faq-section section-wrap" id="faq">
          <div className="faq-heading">
            <p className="eyebrow"><Sparkle /> A few helpful details</p>
            <h2>Good to <em>know.</em></h2>
          </div>
          <div className="faq-list">
            <details>
              <summary>What comes with a Nakha set?</summary>
              <p>Each set includes press-on nails and an application kit with glue, sticky tabs, wipes, a buffer, cuticle oil, a mini file and a cuticle stick.</p>
            </details>
            <details>
              <summary>How long does delivery take?</summary>
              <p>Estimated delivery is 5–7 business days. Timing may vary by destination. Domestic courier rates are shown at checkout when available.</p>
            </details>
            <details>
              <summary>Can I pay cash on delivery?</summary>
              <p>Cash on delivery is not available. Domestic online checkout requires online payment.</p>
            </details>
            <details>
              <summary>Do you ship internationally?</summary>
              <p>International delivery is available, with shipping quoted separately. Contact Nakha on Instagram for a quote.</p>
            </details>
          </div>
          <a
            className="text-button faq-contact"
            href={instagramUrl}
            target="_blank"
            rel="noreferrer"
          >
            Have another question? Contact us <ArrowIcon />
          </a>
        </section>

        <section className="contact-section" id="contact">
          <div className="contact-inner section-wrap">
            <div>
              <p className="eyebrow"><Sparkle /> Contact Nakha</p>
              <h2>Need a little <em>help?</em></h2>
              <p className="contact-support-note">Support is available 24 hours.</p>
            </div>
            <div className="contact-links">
              <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer">
                <span>WhatsApp</span>
                <strong>+91 95532 42864</strong>
              </a>
              <a href={`mailto:${supportEmail}`}>
                <span>Email</span>
                <strong>{supportEmail}</strong>
              </a>
              <a href={instagramUrl} target="_blank" rel="noreferrer">
                <span>Instagram</span>
                <strong>@nakhaa_10</strong>
              </a>
              <div className="contact-address">
                <span>Location</span>
                <strong>Uppal, Hyderabad</strong>
              </div>
            </div>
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
          href={instagramUrl}
          target="_blank"
          rel="noreferrer"
        >
          Find us on Instagram <ArrowIcon />
        </a>
        <span className="footer-copyright">© {currentYear} Nakha</span>
      </footer>

      <a
        className="whatsapp-float"
        href={`https://wa.me/${whatsappNumber}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Contact Nakha on WhatsApp"
      >
        <span aria-hidden="true">☺</span>
        <span>WhatsApp</span>
      </a>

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
                      <span className="cart-line-price">{formatPrice(quantity * setPrice)}</span>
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
                Add to bag · {formatPrice(setPrice)} <ArrowIcon />
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  )
}

export default App
