# SAHULAT — Pakistan's Everyday Services Super App

**Tagline:** Everything You Need. One Simple Platform.  
**Built for:** FemHack 2026

SAHULAT is a full-stack MERN marketplace connecting Pakistani households in Lahore, Karachi, Islamabad, and Rawalpindi with verified everyday service providers across Home Cleaning, Electrician, Plumbing, AC Repair, Healthcare, Beauty & Wellness, Tutoring, and Home Maintenance.

---

## Project Structure

```text
SAHULAT/
├── client/                 # React + Vite + Tailwind CSS + React Router + Axios + Socket.IO client
│   ├── src/
│   │   ├── api/            # Centralized Axios instance (VITE_API_URL) and API endpoints
│   │   ├── components/     # Reusable UI & layout components (Navbar, Footer, Button, ServiceCard, ProviderCard, etc.)
│   │   ├── context/        # AuthContext (JWT session) and LanguageContext (English / اردو)
│   │   ├── hooks/          # Socket.IO real-time hook
│   │   ├── pages/          # Customer pages & Provider Dashboard
│   │   └── utils/          # PKR formatting, status badge styles, i18n dictionary
│   └── .env.example
├── server/                 # Node.js + Express + Mongoose + Socket.IO + JWT + Multer + Cloudinary
│   ├── src/
│   │   ├── config/         # MongoDB Atlas connection and Multer/Cloudinary upload pipeline
│   │   ├── controllers/    # Auth, Services, Providers, Bookings, Wallet, Users
│   │   ├── middleware/     # JWT protection, role authorization, error handling
│   │   ├── models/         # Mongoose schemas (User, ProviderProfile, Service, Booking, Review, WalletTransaction, Notification)
│   │   ├── routes/         # REST API route modules
│   │   ├── seed/           # Seed script with Pakistani providers, services, and demo accounts
│   │   └── utils/          # Socket.IO room manager and event emitters
│   ├── tests/              # Node test runner API tests
│   └── .env.example
├── .gitignore
└── README.md
```

---

## Environment Setup

### 1. Backend (`server/.env`)
Copy `server/.env.example` to `server/.env` and fill in your credentials:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/sahulat?retryWrites=true&w=majority
JWT_SECRET=your_long_random_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

# Optional: if omitted, Multer falls back to local disk under server/uploads/
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

### 2. Frontend (`client/.env`)
Copy `client/.env.example` to `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

---

## Running Locally

### Install Dependencies
```bash
cd server && npm install
cd ../client && npm install
```

### Seed Sample Pakistani Marketplace Data (requires `MONGODB_URI` in `server/.env`)
```bash
cd server
npm run seed
```

Demo accounts created by the seed script:
- **Customer:** `customer@sahulat.pk` / `Password123!`
- **Provider (Home Cleaning):** `ayesha.cleaning@sahulat.pk` / `Password123!`
- **Provider (Electrician):** `bilal.electric@sahulat.pk` / `Password123!`

### Start Backend & Frontend
```bash
# Terminal 1 (Backend)
cd server
npm run dev

# Terminal 2 (Frontend)
cd client
npm run dev
```

### Run Backend Verification Tests & Frontend Production Build
```bash
cd server && npm test
cd ../client && npm run build
```

---

## Key Architecture Highlights

- **JWT & Role-Based Access:** Stateless Bearer JWT tokens protect customer and provider routes with `protect` and `authorizeRoles` middleware.
- **Real-Time Booking Lifecycle (Socket.IO):** Bookings transition through `Requested` → `Accepted` → `On the way` → `In Progress` → `Completed` (or `Cancelled`). Status changes broadcast to `booking:<id>`, `user:<id>`, and `provider:<id>` rooms.
- **Idempotent Sahulat Wallet:** `POST /api/wallet/pay` and `POST /api/wallet/topup` enforce per-user unique `idempotencyKey` indexes and atomic `$gte` balance checks so duplicate clicks or concurrent requests cannot double-charge or overdraft.
- **CNIC & Document Onboarding:** Providers upload CNIC front/back and trade certificates via `Multer` (`multipart/form-data`) with `Cloudinary` streaming (falling back cleanly to local disk storage when Cloudinary keys are absent).
