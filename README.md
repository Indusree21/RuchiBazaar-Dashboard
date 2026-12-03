# RuchiBazaar

RuchiBazaar is a web marketplace that connects street-food vendors with suppliers of vegetables and other ingredients. Suppliers list products and manage incoming orders; vendors browse listings, build a cart, and place or withdraw orders.

**Live app:** [https://ruchibazaar.onrender.com](https://ruchibazaar.onrender.com)

## Contents

- [Features](#features)
- [How the marketplace works](#how-the-marketplace-works)
- [Technology and architecture](#technology-and-architecture)
- [Project structure](#project-structure)
- [Data model](#data-model)
- [API reference](#api-reference)
- [Run locally](#run-locally)
- [Deploy to Render and MongoDB Atlas](#deploy-to-render-and-mongodb-atlas)
- [Security and current limitations](#security-and-current-limitations)
- [Validation checklist](#validation-checklist)

## Features

### Vendor

- Browse the marketplace and filter products by category: Vegetables, Fruits, Grains, Spices, Dairy, and Beverages.
- Add products to a browser-local cart, change quantities, remove items, and place the cart as orders. The cart is saved per vendor in `localStorage`.
- Place an individual order immediately with **Buy Now**.
- View supplier contact information, order history, quantities, totals, dates, and order status.
- Withdraw an order while it is pending.
- View dashboard totals, recent orders, monthly delivered spend, average delivered-order value, most ordered product, cancelled orders, and status breakdown.
- View and update vendor profile details.

### Supplier

- Add a product listing with category, quantity, unit, price, description, and image.
- View listed products and remaining inventory.
- View incoming orders and vendor contact details; mark a pending order delivered or cancelled.
- View dashboard earnings, pending order value, listed inventory value, out-of-stock products, recent orders, monthly sales, and order-status breakdown.
- View sales report totals and update supplier profile details.

### Shared

- Sign up as a vendor or supplier and log in with a phone number and password.
- Use a role-aware FAQ chatbot for common vendor and supplier questions.
- Use the same Node/Express server for the frontend, API, health endpoint, and uploaded product images in a deployed environment.

Payments are not processed by the application. Vendors and suppliers arrange payment and pickup directly.

## How the marketplace works

1. A supplier creates a listing. The image is uploaded to the backend and the product record is saved in MongoDB.
2. The vendor browses active listings. Cart data is stored in that vendor's browser; it is not a server-side reservation.
3. When an order is submitted, the API atomically checks and reduces the available product quantity. A second order exceeding the remaining stock is rejected.
4. Orders start as `pending`. A supplier can mark a pending order `delivered` or `cancelled`; a vendor can withdraw their own pending order.
5. Cancelling a new order restores its reserved quantity. Delivered orders cannot be withdrawn. Older orders without a `productId` do not affect stock when cancelled.

## Technology and architecture

| Area | Technology |
| --- | --- |
| Frontend | HTML, CSS, vanilla JavaScript, Tailwind CSS via CDN |
| Backend | Node.js, Express 5 |
| Database | MongoDB with Mongoose |
| Password hashing | bcryptjs |
| Product image upload | Multer; files served from `/uploads` |
| Local API routing | `vendor-app-frontend/api-config.js` |
| Deployment configuration | Render Blueprint (`render.yaml`) |

The Express server mounts API routes under `/api`, exposes `/api/health`, serves the frontend files, and serves uploaded images. The frontend API helper uses `http://localhost:5000` for local development and the current origin when the app is served by the backend in production.

## Project structure

```text
RuchiBazaar-Dashboard/
├── README.md
├── render.yaml
├── vendor-app-backend/
│   ├── .env.example
│   ├── models/
│   │   ├── Order.js
│   │   ├── Product.js
│   │   └── User.js
│   ├── routes/
│   │   └── auth.js
│   ├── uploads/              # Existing image files used to seed persistent storage
│   ├── package.json
│   └── server.js
└── vendor-app-frontend/
    ├── api-config.js
    ├── chatbot.js
    ├── index.html
    ├── login.html
    ├── signup.html
    ├── marketplace.html
    ├── vendor-dashboard.html
    ├── vendor-orders.html
    ├── vendor-profile.html
    ├── supplier-dashboard.html
    ├── supplier-orders.html
    ├── supplier-info.html
    ├── vendor-info.html
    ├── add-product.html
    └── forgot-password.html
```

The project also includes small backend helper scripts for local database checks and creating test users.

## Data model

### User

Stores a name, unique phone number, bcrypt-hashed password, and role (`vendor` or `supplier`). Shared profile fields include address and onboarding state. Vendor-specific fields include vendor type and stall name. Supplier-specific fields include business name/type, material category, experience, and pickup slot.

### Product

Belongs to a supplier and contains a name, category, available quantity and unit (`kg`, `gram`, or `litres`), price per unit, optional description, and image URL. Supported categories are Vegetables, Fruits, Grains, Spices, Dairy, and Beverages.

### Order

Stores vendor phone, supplier reference, product name and reference, quantity and unit, unit price, total amount, date, and status (`pending`, `delivered`, or `cancelled`). `productId` is optional so older order records remain readable.

## API reference

All routes below are prefixed with `/api`. JSON request bodies should use `Content-Type: application/json`, except product upload, which uses `multipart/form-data`.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Readiness check; returns 200 when MongoDB is connected. |
| `POST` | `/signup` | Create a vendor or supplier account. Body: `name`, `phone`, `password`, `role`. |
| `POST` | `/login` | Verify phone/password; returns the user's ID and role (no token). |
| `POST` | `/forgot-password` | Reset a password by phone number and new password. See the security limitations below. |
| `POST` | `/onboarding` | Complete onboarding details for an existing account. |
| `GET` | `/vendor/:phone` | Legacy vendor summary by phone. |
| `GET` | `/vendor/profile/:id` | Get a vendor profile. |
| `PUT` | `/vendor/profile/:id` | Update vendor name, phone, vendor type, stall name, and address. |
| `GET` | `/supplier/:id` | Get a supplier profile. |
| `PUT` | `/supplier/:id` | Update supplier profile and address fields. |
| `GET` | `/supplier/dashboard/:supplierId` | Get supplier product/order totals and delivered earnings. |
| `GET` | `/products` | List marketplace products with supplier details. |
| `GET` | `/products/supplier/:supplierId` | List one supplier's products. |
| `POST` | `/products/add` | Add a product. Form fields: `supplierId`, `name`, `category`, `price`, `quantity`, `quantityType`, optional `description`, and required `image`. |
| `POST` | `/orders/place` | Place an order. JSON body: `vendorId`, `productId`, `quantity`. Reserves inventory; returns 409 if stock is insufficient. |
| `GET` | `/orders/vendor/:vendorId` | List a vendor's orders. |
| `GET` | `/orders/supplier/:supplierId` | List orders received by a supplier. |
| `PUT` | `/orders/:orderId/cancel` | Withdraw a vendor's own pending order. JSON body: `vendorId`. |
| `PUT` | `/orders/:orderId/status` | Mark a pending order `delivered` or `cancelled`. JSON body: `status`. Supplier cancellation restores stock. |

Uploaded images are served at `/uploads/<filename>`.

## Run locally

### Requirements

- Node.js and npm.
- A running local MongoDB instance, or a MongoDB Atlas connection string.

### Start the app

From the repository root, in PowerShell:

```powershell
Set-Location .\vendor-app-backend
npm ci
Copy-Item .env.example .env
```

Edit `vendor-app-backend/.env` and set `MONGO_URI` to your local MongoDB URI, for example:

```env
MONGO_URI=mongodb://127.0.0.1:27017/ruchibazaar
PORT=5000
UPLOADS_DIR=
```

Then start the backend:

```powershell
npm start
```

Open [http://localhost:5000](http://localhost:5000). The Express server serves the frontend as well as the API. Check [http://localhost:5000/api/health](http://localhost:5000/api/health) to confirm the API and MongoDB connection are ready.

To serve only the frontend on a separate local port, start the backend as above, then in another terminal run:

```powershell
Set-Location .\vendor-app-frontend
py -m http.server 8090
```

Open [http://localhost:8090](http://localhost:8090). `api-config.js` directs local frontend requests to the API on port 5000.

### Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `MONGO_URI` | Yes | MongoDB connection string. |
| `PORT` | No | HTTP port; defaults to `5000` locally. Render supplies its own port. |
| `UPLOADS_DIR` | No | Image storage directory. Defaults to `vendor-app-backend/uploads/` locally. |

Never commit `.env`. Use `.env.example` as the local template and set production values in the hosting provider's environment settings.

## Deploy to Render and MongoDB Atlas

`render.yaml` defines one Render Free web service that serves both the frontend and API. Use a MongoDB Atlas M0 free cluster if your account and region are eligible. Review both providers' current limits; free services may sleep after inactivity and are intended for demos, not production uptime.

1. Push the repository to GitHub and create a new Render Blueprint from it.
2. Create or select a MongoDB Atlas M0 cluster and database user. Configure Atlas Network Access for Render's outbound IP ranges.
3. When Render prompts for `MONGO_URI`, add the Atlas connection string directly as a secret environment value in Render. Never commit it or share it in chat.
4. Wait for `/api/health` to report `{"status":"ok"}`. Render serves the frontend at `/`, API routes under `/api`, and images under `/uploads`.
5. Free services do not have a persistent disk. Existing files in `vendor-app-backend/uploads/` are copied into the service's local filesystem on startup, but images uploaded through the app can be lost when Render restarts or redeploys the service. MongoDB data remains in Atlas.
6. To migrate existing MongoDB data, use MongoDB Database Tools (`mongodump` and `mongorestore`) and keep the dump outside this repository. For example, set `SOURCE_MONGO_URI` and `ATLAS_MONGO_URI` in a private PowerShell session, then run:

   ```powershell
   mongodump --uri $env:SOURCE_MONGO_URI --out "$env:TEMP\ruchibazaar-dump"
   mongorestore --uri $env:ATLAS_MONGO_URI "$env:TEMP\ruchibazaar-dump\ruchibazaar"
   ```

7. Test account creation/login, product listing and images, stock deduction, order cancellation/restoration, and supplier order updates after deployment.

## Security and current limitations

This codebase is a functional project/demo, not yet hardened for a public production marketplace:

- Login returns an ID and role; the frontend stores these in `localStorage`. There is no signed session/JWT middleware protecting most API routes.
- Several write routes trust IDs supplied by the browser. The vendor order-withdrawal route checks vendor ownership, but supplier status updates and profile writes are not protected by complete authenticated authorization.
- The forgot-password page currently updates a local `localStorage` user list; it is not wired to the backend reset endpoint. The backend reset endpoint itself verifies only a phone number and should not be exposed as-is.
- CORS is currently permissive. Add an explicit origin allowlist, server-side input validation, rate limiting, and authenticated authorization before using real customer data.
- Payments, refunds, delivery logistics, and supplier-product editing are not implemented. Payment arrangements are direct between the vendor and supplier.
- The chatbot is a built-in FAQ/context helper; it is not backed by a hosted AI service.
- The repository previously tracked `vendor-app-backend/.env`. The file is removed from the current revision and ignored locally, but prior Git history may still contain values from it. Rotate any credentials it held and clean the history before treating the repository as public.

## Validation checklist

There is no automated test suite configured yet (`npm test` is a placeholder). Before a release, manually verify:

- `GET /api/health` returns 200 after MongoDB connects.
- Vendor and supplier signup/login work and lead to the right dashboard.
- Supplier product upload saves an image that loads from `/uploads`.
- A vendor order reduces available product quantity; trying to order more than remaining stock is rejected.
- Withdrawing/cancelling a pending order restores its reserved stock; delivered orders cannot be withdrawn.
- Supplier dashboards, order status updates, profiles, and report values reflect current data.
