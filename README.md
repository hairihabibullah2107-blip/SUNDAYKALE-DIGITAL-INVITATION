# SUNDAYKALE — Digital Invitation Studio

**Moments, Made Personal.** A premium digital invitation platform concept for weddings, birthdays, aqiqah, khitan, graduation and family celebrations.

## Included in this repository

- Editorial-style responsive landing page
- Template collection with category filters and search
- Invitation Creator Studio with live mobile preview
- Shareable invitation pages at `/i/:slug`
- Invitation cover, event details, RSVP and wishes form
- Admin Command Center with invitation status management
- Guest RSVP overview
- Browser-based demo persistence using localStorage

## Technology

- React 18
- Vite 6
- React Router
- Lucide icons
- DM Sans + Playfair Display typography

## Run locally

```bash
npm install
npm run dev
```

Create a production build:

```bash
npm run build
npm run preview
```

## Routes

| Route | Purpose |
|---|---|
| `/` | Marketing homepage |
| `/templates` | Template collection |
| `/studio` | Invitation Creator Studio |
| `/i/:slug` | Guest invitation experience |
| `/admin` | Admin Command Center |

## Deployment to Hostinger (static frontend prototype)

1. Run `npm install` and `npm run build` on a computer with Node.js.
2. Upload the contents of the generated `dist` folder to the website's `public_html` directory.
3. Keep the `.htaccess` file from `public/` in the root of `public_html` so direct links to React routes resolve correctly.

## Prototype boundary — read before publishing

This repository currently contains a **frontend prototype**, not a production-ready SaaS. Demo invitation and RSVP data is stored in the current browser only. It is not shared across devices or users.

Not yet implemented: secure admin login and role permissions, server-side database, permanent media uploads, real payment processing, email/WhatsApp delivery, persistent guest lists, QR scanning and production analytics. The admin screen is a visual/functional prototype and must not be treated as a secure admin system.

## Recommended production architecture

For Hostinger shared hosting, the next phase should add a Laravel + MySQL backend (or a compatible PHP API), secure sessions, role-based access, server-side validation, file storage and payment-provider integration. The React frontend can continue to be deployed as static assets. Never expose database passwords, payment secrets or privileged API keys in browser code.

## Product direction

SUNDAYKALE is designed to feel like a creative invitation studio: one place to design, publish and manage meaningful celebrations.
