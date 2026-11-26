# Flowbell – Licensed Electric Solutions

Modern, mobile-first e-commerce storefront for **Flowbell**, built with Vite, React, React Router, and Tailwind CSS.

> *"Powering Homes, Securing Properties, Inspiring Innovation!"*  
> **Modern Technology · Innovation · Excellence**

## Install

```bash
npm install
```

## Run Locally

Start the development server on port 3000:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Build

Create a production bundle in `dist/`:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Customising Store Content & Assets

- **Business Details & Hero Facts**: Edit `src/config/siteConfig.js` (`phone1`, `phone2`, `whatsappNumber`, `address`, `directionsUrl`, `email`, `openingHours`, `delivery`, `heroFacts`, `socials.instagram`, `socials.tiktok`). Empty email or social links are hidden automatically.
- **Logo & Favicon**: Stored in `/public/logo.jpeg` and referenced in `src/config/siteConfig.js` and `index.html`.
- **Product & Category Images**: Stored in `/public/products/` (`.webp` with `.png` fallback) and `/public/categories/`. Update `image` paths and `callouts` (`[{ label, x, y }]`) in `src/data/products.js`.

## Deploy to Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the project in [Vercel](https://vercel.com/new).
3. Keep the default Vite settings:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. `vercel.json` is included so client-side routes rewrite cleanly to `/index.html`.
5. Click **Deploy**.
