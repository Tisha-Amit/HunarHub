# HunarHub – Digital Marketplace for Local Micro-Entrepreneurs

A full-stack web application empowering local micro-entrepreneurs (cobblers, potters, tailors, artisans, vendors) to showcase skills, sell products, and accept service requests online.

## 🚀 Quick Start

### Prerequisites
- Node.js v16+ (v18+ recommended)
- MongoDB (local or Atlas)
- npm

---

## ⚙️ Backend Setup

```bash
cd server
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm install
npm run seed       # Load sample data
npm start          # Start server on http://localhost:5000
```

### Development (with auto-restart)
```bash
npm install -g nodemon
npm run dev
```

---

## 💻 Frontend Setup

```bash
cd client
npm install
npm run dev        # Start on http://localhost:5173
```

---

## 🗄️ Database Seed

After seeding, you can log in with:

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@hunarhub.com | admin123 |
| **Customer** | ayesha@example.com | password123 |
| **Entrepreneur** | ramzan@hunarhub.com | password123 |

The seed script creates:
- 5 categories (Cobbler, Potter, Tailor, Artisan, Small Vendor)
- 1 admin, 5 customers, 10 entrepreneurs
- 15 products across all categories
- 5 service requests, 2 orders, 7 reviews

---

## 📁 Project Structure

```
HunarHub/
├── server/                 # Node.js + Express backend
│   ├── config/db.js
│   ├── controllers/        # Business logic
│   ├── middleware/auth.js  # JWT + RBAC
│   ├── models/             # Mongoose schemas
│   ├── routes/             # Express routers
│   ├── seed/seedData.js    # Sample data
│   └── server.js
│
└── client/                 # React frontend (Vite)
    └── src/
        ├── api/index.js    # Axios API layer
        ├── components/     # Shared components
        ├── context/        # Auth + Cart context
        └── pages/          # Route components
            ├── admin/
            ├── auth/
            ├── customer/
            └── entrepreneur/
```

---

## 🔑 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | — | Register user |
| POST | /api/auth/login | — | Login |
| GET | /api/entrepreneurs | — | Browse artisans |
| GET | /api/products | — | Browse products |
| POST | /api/services | Customer | Service request |
| POST | /api/orders | Customer | Place order |
| PUT | /api/services/:id/status | Entrepreneur | Accept/reject |
| GET | /api/admin/analytics | Admin | Platform stats |
| PUT | /api/admin/entrepreneurs/:id/approve | Admin | Approve artisan |

---

## 🚀 Deployment

### Backend (Render/Railway)
1. Set env vars: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `NODE_ENV=production`
2. Build command: `npm install`
3. Start command: `node server.js`

### Frontend (Vercel/Netlify)
1. Build command: `npm run build`
2. Output directory: `dist`
3. Set env var: `VITE_API_URL=https://your-backend-url.com/api`

---

## 🛡️ Role-Based Access Control

| Feature | Customer | Entrepreneur | Admin |
|---------|----------|-------------|-------|
| Browse & Search | ✅ | ✅ | ✅ |
| Place Orders | ✅ | ❌ | ❌ |
| Service Requests | ✅ | ❌ | ❌ |
| Manage Products | ❌ | ✅ | ❌ |
| Accept Requests | ❌ | ✅ | ❌ |
| Approve Artisans | ❌ | ❌ | ✅ |
| Platform Analytics | ❌ | ❌ | ✅ |
