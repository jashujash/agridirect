# AgriDirect — Farmer to Consumer Agri Marketplace

A full-stack MERN marketplace that connects farmers directly with consumers, removing middlemen. Farmers list produce, consumers browse and order, and an admin oversees the platform.

## Tech Stack

- **MongoDB** + Mongoose — data store
- **Express** — REST API
- **React** (Vite) + React Router — single-page frontend
- **Node.js** — runtime
- **JWT** + bcrypt — role-based authentication (farmer / consumer / admin)

## Features

| Role | Capabilities |
|------|--------------|
| **Consumer** | Browse & search produce, filter by category, cart, checkout, order history |
| **Farmer** | List/edit/delete own produce (with image upload), view & fulfil incoming orders |
| **Admin** | Dashboard stats, manage users (block/delete), moderate products (approve/reject), view all orders |

Products are created as `pending` and only appear in the public marketplace once an admin approves them.

## Project Structure

```
agridirect/
├── server/          Express API
│   ├── config/db.js
│   ├── models/      User, Product, Order
│   ├── middleware/  auth (JWT + role guard), upload (multer)
│   ├── controllers/ auth, product, order, admin
│   ├── routes/
│   ├── seed.js
│   └── index.js
└── client/          React (Vite)
    └── src/
        ├── api/client.js        axios instance (auto-attaches token)
        ├── context/             AuthContext, CartContext
        ├── components/          Navbar, ProtectedRoute
        └── pages/               auth, consumer, farmer, admin
```

## Prerequisites

- Node.js 18+
- MongoDB running locally, **or** a MongoDB Atlas connection string

## Setup

### 1. Backend

```bash
cd server
npm install
cp .env.example .env        # then edit MONGO_URI / JWT_SECRET if needed
npm run seed                # creates demo users + products
npm run dev                 # starts API on http://localhost:5001
```

If you use Atlas, set `MONGO_URI` in `.env` to your cluster connection string.

### 2. Frontend

```bash
cd client
npm install
npm run dev                 # Vite dev server on http://localhost:5173
```

The Vite dev server proxies `/api` and `/uploads` to the backend, so no extra config is needed.

## Demo Accounts (after `npm run seed`)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@agridirect.local | admin123 |
| Farmer | ravi@farm.local | farmer123 |
| Consumer | anita@buyer.local | buyer123 |

## API Overview

```
POST   /api/auth/register            POST /api/auth/login          GET /api/auth/me
GET    /api/products                 GET  /api/products/:id
GET    /api/products/mine            POST /api/products            PUT /api/products/:id   DELETE /api/products/:id
POST   /api/orders                   GET  /api/orders/mine
GET    /api/orders/farmer            PUT  /api/orders/:id/status
GET    /api/admin/stats              GET  /api/admin/users         PUT /api/admin/users/:id/block   DELETE /api/admin/users/:id
GET    /api/admin/products           PUT  /api/admin/products/:id/status
GET    /api/admin/orders
```

## Demo Flow (for submission)

1. Log in as **admin** → dashboard shows platform stats.
2. Log in as **farmer** → add a product (uploads an image). It starts as `pending`.
3. Back as **admin** → approve the product under *Manage Products*.
4. Log in as **consumer** → the approved product now shows in Browse → add to cart → checkout.
5. As **farmer** → see the incoming order and mark it *fulfilled*.

## Notes

- Payment is Cash-on-Delivery (mock) — no payment gateway integration.
- Product images are stored on the server's local `uploads/` folder.
