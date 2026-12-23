import { StrictMode, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './App.css'
import './CollectionPage.css'
import {
  collectionSlugs,
  collections,
  formatPrice,
  imagePath,
  productSlug,
  products,
  setPrice,
  type Collection,
} from './catalog'

type CartLine = { productId: number; quantity: number }

const slugToCollection = Object.fromEntries(
  Object.entries(collectionSlugs).map(([name, slug]) => [slug, name]),
) as Record<string, Collection>

const readCart = (): CartLine[] => {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem('nakha-cart') ?? '[]')
    return Array.isArray(parsed)
      ? parsed.filter((line): line is CartLine =>
          typeof line === 'object' &&
          line !== null &&
          typeof (line as CartLine).productId === 'number' &&
          typeof (line as CartLine).quantity === 'number',
        )
      : []
  } catch {
    return []
  }
}

export default function CollectionPage() {
  const requestedSlug = new URLSearchParams(window.location.search).get('collection')
  const collection = requestedSlug ? slugToCollection[requestedSlug] : undefined
  const selectedCollection = collection ?? collections[0]
  const [cart, setCart] = useState<CartLine[]>(readCart)
  const [sort, setSort] = useState<'featured' | 'name'>('featured')
  const [search, setSearch] = useState('')
  const [addedName, setAddedName] = useState('')

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase()
    const filtered = products.filter((product) =>
      product.collections.includes(selectedCollection) &&
      (!query ||
        product.name.toLowerCase().includes(query) ||
        product.note.toLowerCase().includes(query)),
    )
    return sort === 'name'
      ? [...filtered].sort((a, b) => a.name.localeCompare(b.name))
      : filtered
  }, [search, selectedCollection, sort])

  const cartCount = cart.reduce((total, line) => total + line.quantity, 0)

  const addToCart = (productId: number, productName: string) => {
    setCart((current) => {
      const existing = current.find((line) => line.productId === productId)
      const next = existing
        ? current.map((line) =>
            line.productId === productId
              ? { ...line, quantity: line.quantity + 1 }
              : line,
          )
        : [...current, { productId, quantity: 1 }]
      window.localStorage.setItem('nakha-cart', JSON.stringify(next))
      return next
    })
    setAddedName(productName)
  }

  return (
    <>
      <div className="announcement">
        <span aria-hidden="true" className="sparkle">✦</span>
        <span>12 designs to discover · {formatPrice(setPrice)} each</span>
        <span aria-hidden="true" className="sparkle">✦</span>
      </div>
      <header className="site-header collection-site-header">
        <a className="menu-toggle collection-back" href="./index.html" aria-label="Back to Nakha home">
          <span />
          <span />
        </a>
        <a className="wordmark" href="./index.html" aria-label="Nakha home">
          <img className="wordmark-emblem" src={imagePath('brand/nakha-emblem.png')} alt="" />
          <span className="wordmark-type">
            <span>NAKHA</span>
            <small>The Beautiful Luster</small>
          </span>
        </a>
        <div className="header-actions">
          <a className="bag-button" href="./index.html?bag=1" aria-label={`Open shopping bag, ${cartCount} items`}>
            <span className="bag-label">Your bag</span>
            <span className="bag-count">{cartCount}</span>
          </a>
        </div>
      </header>

      <main className="collection-page-main">
        <section className="collection-page-heading">
          <a className="collection-breadcrumb" href="./index.html">Home</a>
          <span>/</span>
          <span>{selectedCollection}</span>
          <p className="eyebrow"><span className="sparkle">✦</span> Nakha collection</p>
          <h1>{selectedCollection}</h1>
          <p>Press-on nail sets for your everyday, occasion and corporate moments.</p>
        </section>

        <nav className="collection-page-tabs" aria-label="Collections">
          {collections.map((item) => (
            <a
              key={item}
              className={item === selectedCollection ? 'is-active' : ''}
              href={`./collection.html?collection=${collectionSlugs[item]}`}
            >
              {item}
            </a>
          ))}
        </nav>

        <section className="collection-page-tools">
          <label className="search-field">
            <span className="visually-hidden">Search this collection</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search this collection"
            />
          </label>
          <label className="sort-field">
            <span>Sort by</span>
            <select value={sort} onChange={(event) => setSort(event.target.value as 'featured' | 'name')}>
              <option value="featured">Featured</option>
              <option value="name">Name, A–Z</option>
            </select>
          </label>
        </section>

        <div className="collection-page-count">{visibleProducts.length} designs</div>
        {visibleProducts.length > 0 ? (
          <div className="collection-page-grid">
            {visibleProducts.map((product) => (
              <article className="collection-product-card" key={product.id}>
                <div className="collection-product-image">
                  {product.badge && <span className="product-badge">{product.badge}</span>}
                  <a
                    className="collection-product-detail-link"
                    href={`./product.html?design=${productSlug(product.name)}`}
                    aria-label={`View ${product.name} product details`}
                  >
                    <img src={product.image} alt={product.name} loading="lazy" />
                  </a>
                  <button type="button" onClick={() => addToCart(product.id, product.name)}>
                    Add to bag · {formatPrice(setPrice)}
                  </button>
                </div>
                <div className="collection-product-info">
                  <div>
                    <span>{selectedCollection}</span>
                    <h2>
                      <a href={`./product.html?design=${productSlug(product.name)}`}>
                        {product.name}
                      </a>
                    </h2>
                  </div>
                  <strong>{formatPrice(setPrice)}</strong>
                </div>
                <p>{product.note}</p>
                <div className="product-stock"><span aria-hidden="true">●</span> In stock</div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-search">
            <h2>No designs found</h2>
            <p>Try another search within this collection.</p>
          </div>
        )}
      </main>

      {addedName && (
        <div className="collection-added-toast" role="status">
          <span>{addedName} added to your bag</span>
          <a href="./index.html?bag=1">View bag</a>
          <button type="button" aria-label="Dismiss" onClick={() => setAddedName('')}>×</button>
        </div>
      )}
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CollectionPage />
  </StrictMode>,
)
