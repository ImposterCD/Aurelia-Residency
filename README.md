# THE AURELIA — Interactive 3D Luxury Residential Experience

An interactive pre-construction 3D web platform for **The Aurelia Residences** (`740 Promenade Way, Marina Heights`), built with **Next.js + React Three Fiber (Three.js)** on the frontend and **Bun + Elysia** on the backend with real SMTP email delivery.
Live: https://aurelia-residency.vercel.app/

---

## Features

- **Interactive 3D Architectural Hero**: Two sculpted glass-and-champagne-bronze towers (**Solis Tower · 24 levels** and **Vespera Tower · 18 levels**) connected by a cantilevered **Level 12 Sky-Bridge**, set on a landscaped travertine podium with an infinity reflecting pool, marina waterfront, and cypress promenade. Visitors can orbit, zoom, and switch between **Day / Sunset / Night** lighting modes.
- **Interactive Floor Picker & 3D Highlighting**: Hover or click any level on the right-side floor rail—or directly on the 3D towers—to illuminate that floorplate and preview available residences.
- **3D Floor Cutaway View**: Smoothly transitions the camera into an interactive 3D cutaway of the selected floorplate showing each residence volume, private terraces, and availability status (**Available**, **Reserved**, **Sold**). Hovering or tapping any apartment opens its specification card (type, total area, bedrooms, bathrooms, balconies, price guide).
- **Precision Apartment Floor Plans**: Detailed architectural 2D SVG blueprint modal featuring labeled rooms, room dimensions, furnishings, scale bar, north arrow, architectural notes, and direct actions to launch the 360° tour or book a viewing.
- **360° Room Tour**: Interactive Three.js equirectangular panorama viewer with smooth drag-to-look controls, FOV zoom, and room switcher tabs (**Living + Kitchen** and **Primary Bedroom**).
- **Private Viewing Booking (SMTP)**: Full-stack booking form (`name`, `email`, `phone`, `preferredDate`, optional `residence`, `message`) validated by Elysia and delivered via SMTP (e.g. Gmail App Password), including an optional automatic confirmation email to the visitor.

---

## Tech Stack

- **Frontend**: Next.js 15 (App Router, TypeScript), React 18, Tailwind CSS v4, Three.js, `@react-three/fiber`, `@react-three/drei`, `lucide-react`
- **Backend**: Bun, Elysia (`@elysiajs/cors`), Nodemailer (SMTP)

---

## Project Structure

```text
aurelia-residences/
├── backend/
│   ├── Dockerfile
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── index.ts        # Elysia server, CORS, rate limiting, /health & /api/contact
│       ├── email.ts        # Nodemailer SMTP transport & HTML email templates
│       ├── validation.ts   # Request validation & HTML escaping
│       └── index.test.ts   # Bun unit & route tests
├── frontend/
│   ├── .env.example
│   ├── next.config.ts
│   ├── package.json
│   ├── public/panoramas/
│   │   ├── living-kitchen.png
│   │   └── primary-bedroom.png
│   └── src/
│       ├── app/            # Next.js layout, global styles, main page
│       ├── components/     # 3D scene, towers, floor cutaway, blueprint, 360 tour, modals
│       └── data/           # Towers, floor levels, apartment templates, room tour scenes
└── README.md
```

---

## Local Setup

### 1. Backend (Bun + Elysia)

```bash
cd backend
cp .env.example .env
bun install
bun run dev
```

The backend listens on `http://localhost:3001` (`GET /health`, `POST /api/contact`).

Run backend tests:

```bash
bun test
```

### 2. Frontend (Next.js)

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`.

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Port for Elysia HTTP server | `3001` |
| `CORS_ORIGIN` | Allowed frontend origin(s), comma-separated | `http://localhost:3000,https://your-site.vercel.app` |
| `SMTP_HOST` | Outgoing SMTP server hostname | `smtp.gmail.com` |
| `SMTP_PORT` | SMTP port (`465` for SSL, `587` for STARTTLS) | `465` |
| `SMTP_SECURE` | `"true"` for port 465, `"false"` for 587 | `true` |
| `SMTP_USER` | SMTP account username / Gmail address | `your-gallery@gmail.com` |
| `SMTP_PASS` | Gmail 16-character **App Password** (never commit!) | `abcd efgh ijkl mnop` |
| `SMTP_FROM_NAME` | Sender display name | `The Aurelia Private Gallery` |
| `CONTACT_RECIPIENT_EMAIL` | Destination email for viewing inquiries | `sales@aurelia-residences.example` |
| `SEND_VISITOR_CONFIRMATION` | Send confirmation receipt to visitor (`true`/`false`) | `true` |

> **Security note**: Never commit `.env` or `.env.local` files or real app passwords. `.gitignore` excludes all `.env*` files except `.env.example`.

### Frontend (`frontend/.env.local`)

| Variable | Description | Example |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL of the deployed Elysia backend | `http://localhost:3001` |

---

## Deployment Guide

### Frontend → Vercel
1. Import this repository in **Vercel** and set the **Root Directory** to `frontend`.
2. Add environment variable `NEXT_PUBLIC_API_URL` pointing to your deployed backend URL (e.g. `https://aurelia-api.onrender.com`).
3. Deploy.

### Backend → Render / Railway / Fly.io
A production `backend/Dockerfile` (`oven/bun:1.2-alpine`) is included.
1. Create a new Web Service from the `backend` directory (Docker runtime, port `3001`).
2. Configure all SMTP and `CORS_ORIGIN` environment variables in your host's Secrets/Environment panel (setting `CORS_ORIGIN` to your live Vercel domain).
3. Verify health at `GET https://<your-backend-domain>/health`.

---

## Assets & Attribution

- **3D Architecture & Landscaping**: Custom procedural Three.js / React Three Fiber geometry (`TowersModel.tsx` and `FloorCutaway3D.tsx`) designed specifically for The Aurelia Residences, with procedural `<Lightformer>` environment reflections (no external HDRI network dependencies).
- **2D Floor Plans**: Precision architectural vector drawings generated inline via React SVG (`ApartmentPlanModal.tsx`).
- **360° Interior Panoramas**: AI-generated bespoke equirectangular architectural renders (`frontend/public/panoramas/living-kitchen.png` and `primary-bedroom.png`), resampled and seam-blended to `2048×1024` 2:1 equirectangular format for Three.js spherical mapping.
- **Typography & Icons**: Google Fonts (`Cormorant Garamond` and `Plus Jakarta Sans`) via `next/font/google`, and icons from `lucide-react` (ISC License).
