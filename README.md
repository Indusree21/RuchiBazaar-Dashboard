# RuchiBazaar Dashboard

A complete marketplace platform connecting street food vendors with vegetable suppliers (frontend + backend).

## Project Overview

- `vendor-app-backend/`: Node.js + Express API, MongoDB models (`User`, `Product`, `Order`), auth and order endpoints.
- `vendor-app-frontend/`: static client pages for vendor/supplier login, dashboard, product catalog, orders and profiles.
- `.vscode/`: optional editor settings/workspace launch config (non-essential).

## Features

### For Vendors
- Browse product catalog from multiple suppliers
- Create and track orders
- Manage profile and order history
- Chat with AI assistant for product recommendations and support

### For Suppliers
- Add/update products
- View received orders
- Manage supplier profile

## Tech Stack

- Backend: Node.js, Express, Mongoose, MongoDB
- Frontend: HTML, CSS, JavaScript

## Setup Instructions

### Backend Setup

1. Open terminal:
   ```bash
   cd "C:\Users\ullii\OneDrive\Desktop\My Vendor App\vendor-app-backend"
   npm install
   ```

2. Create `.env` in backend folder:
   ```env
   MONGO_URI=mongodb://localhost:27017/ruchibazaar
   PORT=5000
   JWT_SECRET=your_secret_key
   ```

3. Run backend:
   ```bash
   npm start
   ```

### Frontend Setup

1. Open `vendor-app-frontend/index.html` directly in browser, or run local server:
   ```bash
   cd "C:\Users\ullii\OneDrive\Desktop\My Vendor App\vendor-app-frontend"
   npx http-server -p 8080
   ```
2. Visit: `http://localhost:8080`

## Deploy to Render and MongoDB Atlas

The `render.yaml` Blueprint deploys the frontend and API as one Render web service. Product images are stored on a persistent Render disk, so the service uses a paid Render instance.

1. Push this repository to a Git provider connected to Render. Do not commit `.env`, database dumps, or credentials.
2. Create a MongoDB Atlas cluster and a database user with access to the application database. Allow the Render service's outbound IP ranges in Atlas Network Access.
3. In Render, create a new Blueprint from this repository and provide `MONGO_URI` when prompted. Keep the connection string in Render's environment settings, not in source files.
4. Render deploys the app and reports a URL such as `https://ruchibazaar.onrender.com`. The frontend and `/api` endpoints share this origin; `/api/health` is the readiness check.
5. To carry over existing accounts, products, and orders, export the local MongoDB database with `mongodump` and import it into Atlas with `mongorestore`. Keep the dump outside the repository. Existing files in `vendor-app-backend/uploads/` are copied to the persistent disk on first startup; include any images referenced by the imported product records.
6. After deployment, verify `/api/health`, then test signup/login, product images, ordering, and order cancellation.

The Render service reads `MONGO_URI` and `UPLOADS_DIR` from its environment. A local `.env.example` is provided; copy it to `.env` for development and never commit `.env`.

Security note: an earlier version of this repository tracked `vendor-app-backend/.env`. It is now excluded from the current Git index, but earlier commits may still contain values from that file. Rotate any credentials it held before deploying or sharing the repository.

## Usage

1. Signup as vendor or supplier
2. Login
3. Vendor flow:
   - Browse marketplace
   - Add products to cart
   - Place orders
4. Supplier flow:
   - Add products
   - View/manage orders
   - Update status

## Git Commands

```bash
git add .
git commit -m "Update README for GitHub rendering"
git push origin main
```

## Notes

- Make sure MongoDB is running before starting backend.
- Use browser console for frontend errors, and terminal logs for backend.

## Project Structure

```
├── vendor-app-backend/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── server.js
│   └── package.json
└── vendor-app-frontend/
    ├── index.html
    ├── login.html
    ├── signup.html
    └── ...
```
