# RuchiBazaar

A marketplace connecting street-food vendors with suppliers of vegetables and other ingredients.

**Live app:** [https://ruchibazaar.onrender.com](https://ruchibazaar.onrender.com)

## Features

- **Vendors:** Browse products, use a shopping cart, place orders, track order status, and cancel pending orders.
- **Suppliers:** List products with photos, manage inventory, and update incoming orders.
- **Dashboards:** View sales, inventory, order summaries, and recent activity.
- **Shared:** Vendor/supplier profiles and a built-in FAQ chatbot.

## Technology

- Frontend: HTML, CSS, vanilla JavaScript
- Backend: Node.js and Express
- Database: MongoDB with Mongoose
- Product images: Multer uploads served from `/uploads`

## Run locally

Requirements: Node.js/npm and a running MongoDB instance.

In PowerShell:

```powershell
Set-Location .\vendor-app-backend
npm ci
Copy-Item .env.example .env
```

Set `MONGO_URI` in `.env`, for example:

```env
MONGO_URI=mongodb://127.0.0.1:27017/ruchibazaar
PORT=5000
```

Start the app:

```powershell
npm start
```

Open [http://localhost:5000](http://localhost:5000). Check [http://localhost:5000/api/health](http://localhost:5000/api/health) for database connectivity. Never commit `.env` or share database credentials.

## Main API routes

All routes use the `/api` prefix.

| Purpose | Routes |
| --- | --- |
| Health | `GET /health` |
| Accounts | `POST /signup`, `POST /login` |
| Products | `GET /products`, `POST /products/add` |
| Orders | `POST /orders/place`, `GET /orders/vendor/:id`, `GET /orders/supplier/:id` |
| Order updates | `PUT /orders/:id/cancel`, `PUT /orders/:id/status` |

## Deployment

The Render Blueprint in `render.yaml` runs the frontend and API together on Render's Free plan; MongoDB is hosted separately on Atlas. Set `MONGO_URI` as a secret environment variable in Render.

Free services may sleep when idle, and uploaded images can disappear after restarts. The current Atlas access rule allows connections from any IP (`0.0.0.0/0`) for this free setup. Use a strong, app-specific database user with access only to the `ruchibazaar` database; narrow the IP access rule if a suitable Render IP range is available.

## Important limitations

- This is a demo, not hardened for production. Most API routes do not have complete authentication/authorization; login state is stored in browser `localStorage`.
- The forgot-password page is not securely connected to a password-reset flow.
- Payments and delivery tracking are not implemented.
- `npm test` is currently a placeholder; no automated test suite is configured.
