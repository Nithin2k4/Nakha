export type Collection =
  | 'Everyday Rituals'
  | 'Designer Nails'
  | 'Bridal Collection'
  | 'Corporate Style'

export type Product = {
  id: number
  name: string
  image: string
  collections: Collection[]
  note: string
  badge?: string
}

export const setPrice = 999

export const imagePath = (path: string) =>
  `${import.meta.env.BASE_URL}images/${path}`

export const products: Product[] = [
  { id: 1, name: 'Golden Hour', image: imagePath('products/product-07.jpg'), collections: ['Designer Nails', 'Bridal Collection'], note: 'Champagne shimmer with a touch of sparkle', badge: 'Signature' },
  { id: 2, name: 'Lavender Moon', image: imagePath('products/product-09.jpg'), collections: ['Designer Nails', 'Bridal Collection'], note: 'Soft lilac shimmer for your everyday magic', badge: 'Nakha favourite' },
  { id: 3, name: 'Rosewater Glow', image: imagePath('products/product-02.jpg'), collections: ['Everyday Rituals', 'Bridal Collection', 'Corporate Style'], note: 'A glossy pink with a pearly finish' },
  { id: 4, name: 'Velvet Rouge', image: imagePath('products/product-04.jpg'), collections: ['Designer Nails'], note: 'A deep, warm red made for a little drama', badge: 'New' },
  { id: 5, name: 'Silver Starlight', image: imagePath('products/product-05.jpg'), collections: ['Designer Nails', 'Bridal Collection'], note: 'Full-on silver sparkle, from every angle' },
  { id: 6, name: 'Cocoa Chrome', image: imagePath('products/product-01.jpg'), collections: ['Everyday Rituals', 'Corporate Style'], note: 'A rich metallic neutral with a golden glow' },
  { id: 7, name: 'Amethyst Dream', image: imagePath('products/product-08.jpg'), collections: ['Designer Nails'], note: 'A lilac glitter moment with celestial energy', badge: 'Limited edit' },
  { id: 8, name: 'Opal Tide', image: imagePath('products/product-06.jpg'), collections: ['Everyday Rituals', 'Corporate Style'], note: 'An icy blue chrome with a soft iridescent shift' },
  { id: 9, name: 'Bronze Muse', image: imagePath('products/product-03.jpg'), collections: ['Designer Nails', 'Corporate Style'], note: 'A soft bronze sheen that catches the light' },
  { id: 10, name: 'Lilac Stardust', image: imagePath('products/product-10.jpg'), collections: ['Designer Nails', 'Bridal Collection'], note: 'A lavender shimmer with a soft pink gleam' },
  { id: 11, name: 'Berry Veil', image: imagePath('products/product-11.jpg'), collections: ['Everyday Rituals', 'Corporate Style'], note: 'A glossy berry-rose finish for any day' },
  { id: 12, name: 'Ruby Solstice', image: imagePath('products/product-04.jpg'), collections: ['Designer Nails', 'Bridal Collection'], note: 'A jewel-toned red for your after-dark look' },
]

export const collections: Collection[] = [
  'Everyday Rituals',
  'Designer Nails',
  'Bridal Collection',
  'Corporate Style',
]

export const collectionSlugs: Record<Collection, string> = {
  'Everyday Rituals': 'everyday-rituals',
  'Designer Nails': 'designer-nails',
  'Bridal Collection': 'bridal-collection',
  'Corporate Style': 'corporate-style',
}

export const productSlug = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const formatPrice = (price: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price)
