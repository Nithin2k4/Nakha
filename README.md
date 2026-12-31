# Nakha — The Beautiful Luster

Nakha is a responsive storefront for the brand's press-on nail sets. It uses
React, TypeScript, and Vite, with a lilac and amethyst visual theme.

## Requirements

- Node.js `20.19.0` or newer in the 20.x line, or `22.12.0` or newer.
  These are the minimum versions required by Vite 8. Node.js 22 LTS or newer
  is recommended.
- npm, included with Node.js.
- A modern browser for viewing the storefront.

### Install Node.js and npm on Windows

1. Download and install the Node.js 22 LTS Windows installer from
   [nodejs.org](https://nodejs.org/en/download/). npm is included with Node.js;
   it does not need a separate installation.
2. Keep the default installer options, including adding Node.js to `PATH`.
3. Close and reopen VS Code so its terminal picks up the updated `PATH`.
4. In a new VS Code terminal, verify the installation:

   ```powershell
   node --version
   npm.cmd --version
   ```

If either command is still not recognized, restart Windows after installing
Node.js and try again.

## Install and run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173/`.
Leave the development command running while you use the site. Press `Ctrl+C`
in that terminal to stop it.

PowerShell can block the `npm.ps1` script because of its execution policy.
This is not a project error. In PowerShell, use `npm.cmd` instead of `npm` for
all npm commands; for example, run `npm.cmd run build` to build the site.
There is no need to change the PowerShell execution policy.

## Available commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local Vite development server. |
| `npm run lint` | Run Oxlint on the project. |
| `npm run build` | Type-check the project and create the production build in `dist/`. |
| `npm run preview` | Serve the built `dist/` site locally. Run `npm run build` first. |

There is no automated test-suite script yet. Before publishing, run:

```sh
npm run lint
npm run build
npm run preview

```

## Packages

The package manifest and lockfile are the source of truth for package
versions. `npm ci` installs the locked versions, including required
transitive dependencies.

### Runtime packages

- `react` (`^19.3.1`) — UI components and application state.
- `react-dom` (`^19.3.1`) — renders the React app in the browser.
- `@neondatabase/serverless` — connects Vercel API functions to Neon Postgres.

### Development and build packages

- `vite` (`^8.4.0`) — development server and production bundler.
- `@vitejs/plugin-react` (`^6.3.0`) — React support for Vite.
- `typescript` (`~7.0.2`) — type-checks the application.
- `@types/react` (`^19.3.0`), `@types/react-dom` (`^19.3.0`), and
  `@types/node` (`^26.6.6`) — TypeScript definitions.
- `oxlint` (`^1.94.0`) — lint checks.

## Project structure

```text
index.html                 HTML entry point and page metadata
src/App.tsx                Storefront, product data, filters, and bag preview
src/App.css                Storefront and responsive component styles
src/catalog.ts             Shared product and collection catalogue
src/product.tsx            Full product detail, related designs, and review form
src/product.html           Product detail page entry point
src/collection.tsx         Collection landing pages and product grids
src/collection.html        Collection page entry point
src/ShippingPage.tsx       Shipping information page
src/shipping.html          Shipping page entry point
src/index.css              Global styles and lilac theme colors
src/main.tsx               React application entry point
src/shipping.tsx           Shipping page entry point
src/CheckoutPanel.tsx      Address, live-rate, and Razorpay checkout UI
api/                       Vercel checkout, payment, and webhook functions
server/checkout/            Shared checkout API logic
database/schema.sql        Order and API rate-limit tables
public/images/brand/       Nakha logo and "What's in the box" image
public/images/products/    Product and hero photography
```

## Storefront and checkout

- Twelve designs are displayed at ₹999 each. Product names are draft names
  and can be edited in `src/App.tsx`.
- The storefront includes collection browsing, search, featured/name sorting,
  a wishlist, and a shopping bag persisted in the browser. Wishlist and bag
  contents are saved locally on the shopper's device.
- Product and collection links open dedicated pages. Product pages include an
  image gallery, add-to-bag action, related designs, and a review form that
  prepares an email to Nakha. Reviews are not displayed until reviewed by the
  brand; no customer ratings or testimonials are fabricated.
- The shopping bag supports adding products and changing quantities. Checkout
  supports multiple sets per order for Indian destinations. Domestic delivery
  is charged once per order: ₹91 within Telangana and ₹114 for other states.
- Account login and newsletter signup are not configured.
- Customer support details are configured for WhatsApp `9553242864`, email
  `srijaaduvala@gmail.com`, Instagram `@nakhaa_10`, and the Uppal, Hyderabad
  location. Support is presented as available 24 hours.
- The shipping page lists India and international delivery coverage, 5–7
  business-day estimates, flat domestic shipping charges, and the no-COD policy.
- The checkout code is set up to use Shiprocket for domestic courier serviceability,
  Razorpay for payment, and a Neon Postgres database connected through Vercel
  for order records. Checkout remains disabled until these services are
  configured and tested.
- The package profile estimates each set at 100 g and 20 × 10 × 20 cm. For
  multi-set Shiprocket quotes, weight and parcel height scale by set quantity;
  verify the combined packed dimensions before production fulfillment.
- In live mode, a successful payment creates a prepaid order in Shiprocket.
  Courier assignment and pickup scheduling still need to be completed there.
- Checkout order records contain the customer's contact and delivery details,
  including area, landmark, and delivery instructions. A shopper can optionally
  save their default delivery address in their browser. Restrict access to the
  connected database and publish appropriate privacy, payment, and returns
  information before enabling production checkout.
- Returns and full brand-story content are not configured.
- The supplied product archive has eleven distinct design images for twelve
  listings. Ruby Solstice temporarily reuses the Velvet Rouge photo until its
  own product photo is provided.
- Product and brand images are local files in `public/images`; no external image
  service is needed to run the site.

## Publish with GitHub Pages

The repository's Pages site publishes from the `main` branch. The root page
redirects to the built storefront in `dist/`. After changing the site, rebuild
and push the updated source and output:

```powershell
npm.cmd run build
git add .
git add -f dist
git commit -m "Update storefront"
git push
```

The public storefront is at
`https://nithin2k4.github.io/Nakha/dist/`; the root Pages URL redirects there.
Shipping information is at
`https://nithin2k4.github.io/Nakha/dist/shipping.html`.
GitHub Pages updates automatically after the push. No environment variables or
backend services are required for the storefront preview; checkout stays
disabled until its separate backend is configured.

## Checkout backend setup

The checkout API is configured as Vercel functions from the repository's
`api/` directory. The storefront can remain on GitHub Pages; its production build
needs the Vercel project URL as a build-time variable.
Vercel Postgres is no longer available for new databases, so connect a Neon
Postgres database through the Vercel Marketplace.

1. Create a Vercel project connected to this repository. Use `npm run build`
   as the build command and `dist` as the output directory.
2. Add a Neon Postgres integration in Vercel. Run `database/schema.sql` in the
   Neon SQL editor to create the order and rate-limit tables. The script also
   adds order-item and delivery-address columns and updates the subtotal
   constraint, so rerun it when applying schema updates.
3. In Shiprocket, create an API user with a unique email under **Settings → API**
   and configure the Uppal, Hyderabad pickup address. Use the exact pickup-location name
   Shiprocket shows in the `SHIPROCKET_PICKUP_LOCATION` setting.
4. Add these server-only settings in Vercel. Never place their values in
   frontend code or commit them:

   | Variable | Purpose |
   | --- | --- |
   | `DATABASE_URL` (or `POSTGRES_URL`) | Neon connection string |
   | `SHIPROCKET_EMAIL` | Shiprocket API user email |
   | `SHIPROCKET_PASSWORD` | Shiprocket API user password |
   | `SHIPROCKET_PICKUP_LOCATION` | Exact Shiprocket pickup-location name |
   | `RAZORPAY_KEY_ID` | Razorpay API key ID |
   | `RAZORPAY_KEY_SECRET` | Razorpay API secret |
   | `RAZORPAY_WEBHOOK_SECRET` | Secret generated for the Razorpay webhook |
   | `ALLOWED_ORIGINS` | `https://nithin2k4.github.io` and any development origin |
   | `CHECKOUT_MODE` | `test` for test keys; `live` for live keys |
   | `CHECKOUT_ENABLED` | Set to `true` only for an environment being tested or used |

5. In Razorpay, create a webhook pointing to
   `https://<your-vercel-project>.vercel.app/api/razorpay-webhook` and subscribe
   to `payment.captured`. Put its webhook secret in Vercel.
   Configure Razorpay to capture payments automatically.
6. For the GitHub Pages storefront build, set the public Vercel API URL
   locally and rebuild:

   ```powershell
   $env:VITE_API_BASE_URL = 'https://<your-vercel-project>.vercel.app'
   npm.cmd run build
   ```

   The Razorpay public key ID is returned by the checkout-status API; the key
   secret remains server-side. Vercel-hosted storefronts on a `.vercel.app`
   domain use the same origin automatically; configure `VITE_API_BASE_URL`
   explicitly if using a custom domain.

   In Vercel's Preview environment, use Razorpay test credentials,
   `CHECKOUT_MODE=test`, and `CHECKOUT_ENABLED=true` to test. Keep production
   `CHECKOUT_ENABLED=false` during this phase. Test-mode payments never create
   live Shiprocket orders. After verifying a test payment and its order record,
   switch the Production environment to live Razorpay keys and
   `CHECKOUT_MODE=live`; enable production checkout only when you are ready to
   accept real payments.

`.env.example` lists the variable names. `.env` files other than that example
are ignored by Git. Checkout will remain unavailable until the Vercel project,
database schema, provider credentials, webhook, and storefront build variables
are all set.
