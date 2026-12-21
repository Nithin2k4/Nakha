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
src/ShippingPage.tsx       Shipping information page
src/shipping.html          Shipping page entry point
src/index.css              Global styles and lilac theme colors
src/main.tsx               React application entry point
src/shipping.tsx           Shipping page entry point
public/images/brand/       Nakha logo and "What's in the box" image
public/images/products/    Product and hero photography
```

## Storefront notes

- Twelve designs are displayed at ₹999 each. Product names are draft names
  and can be edited in `src/App.tsx`.
- The shopping bag supports adding products and changing quantities in the
  browser. It is a preview only; orders and payment are not processed.
- The shipping page lists India and international delivery coverage, 5–7
  business-day estimates, destination-based quotes, and the no-COD policy.
- Checkout, online payment, returns, and full brand-story content are not
  configured.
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
backend services are required for this storefront preview.
