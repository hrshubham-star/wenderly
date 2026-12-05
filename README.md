# 🌍 Wanderly – Travel Planning & Booking Platform

A full-stack **MERN** application where travellers discover destinations, plan day-wise itineraries and book travel packages, travel partners (providers) list and manage packages, and admins manage the whole platform.

> Capstone Project – Domain 07: **Travel Planning & Booking Platform**

**Live demo:** _add your Vercel link here_ · **API:** _add your Render link here_

---

## ✨ Features

| Area | What it does |
|---|---|
| **Authentication** | Register / login / logout, JWT tokens, bcrypt password hashing, forgot & reset password, change password, protected routes |
| **Roles (3)** | **Traveller**, **Travel Partner (provider)**, **Admin** – enforced on the backend with `authorize()` middleware and ownership checks |
| **Destination discovery** | Catalogue with images, category, best time to visit, highlights; search, category filter, pagination; save/unsave destinations |
| **Packages** | Tours, hotels and activities with price, inclusions/exclusions, capacity, availability window and images; search, filter by destination/type/price, sort, pagination |
| **Trip planner** | Create trips (destination, dates, travellers, budget, notes); day-wise itinerary with time, location and notes; add / edit / delete / reorder activities |
| **Booking workflow** | Select date & travellers → live seat availability → booking request with unique reference (`WND-XXXXXX`) → mock payment → provider confirms → trip completed |
| **Mock payment** | Clearly labelled TEST MODE (card / UPI / net banking) with a "simulate failure" option. No card data is collected or stored |
| **Booking management** | Traveller cancels eligible bookings (auto-refund flag); provider confirms / rejects / completes; admin manages all bookings |
| **Reviews** | Travellers review **completed** bookings once; package rating auto-recalculated; admin can moderate |
| **Notifications** | In-app notifications for new bookings, payments, status changes and reviews; mark read / delete |
| **Dashboards** | Role-specific dashboards with stats, recent bookings, bookings-by-status chart, top packages and revenue |
| **Admin panel** | Manage users (change role, deactivate, delete), destinations CRUD, all packages, all bookings, reviews |
| **UX** | Responsive (mobile → desktop), loading & empty states, toast notifications, confirmation dialogs, client + server validation, 404 page |

## 🧰 Tech stack

- **Frontend:** React 19, Vite, React Router, Tailwind CSS v4, Axios, react-hot-toast, lucide-react icons
- **Backend:** Node.js, Express 5, Mongoose, JSON Web Tokens, bcryptjs, helmet, CORS, express-rate-limit, morgan
- **Database:** MongoDB (MongoDB Atlas in production)
- **Deployment:** Vercel/Netlify (client), Render (server), MongoDB Atlas (database)
- **Tools:** Git & GitHub, Postman, VS Code

## 📁 Folder structure

```
wanderly/
├── client/                  # React frontend (Vite)
│   └── src/
│       ├── components/      # Navbar, layouts, cards, reusable UI (Modal, Badge, Pagination…)
│       ├── context/         # AuthContext – logged-in user, login/logout
│       ├── pages/           # Public pages, auth, dashboard, traveller/, provider/, admin/
│       ├── services/api.js  # Axios instance with JWT interceptor
│       └── utils/           # Formatting helpers
├── server/                  # Express REST API
│   └── src/
│       ├── config/db.js     # MongoDB connection
│       ├── controllers/     # Business logic for each resource
│       ├── middleware/      # protect / authorize (JWT + roles), error handler
│       ├── models/          # Mongoose schemas
│       ├── routes/          # Express routers
│       ├── utils/           # ApiError, asyncHandler, availability, notifications
│       ├── app.js           # Express app (middleware + routes)
│       ├── server.js        # Entry point
│       └── seed.js          # Demo data
└── docs/                    # Documentation, API list, viva guide, demo script
```

## 🚀 Run locally

**Requirements:** Node.js 18+, MongoDB (local or a free MongoDB Atlas cluster)

```bash
# 1. Backend
cd server
cp .env.example .env          # then edit MONGO_URI and JWT_SECRET
npm install
npm run seed                  # loads demo users, destinations, packages, bookings
npm run dev                   # API on http://localhost:5000

# 2. Frontend (new terminal)
cd client
npm install
npm run dev                   # app on http://localhost:5173
```

In development the Vite dev server forwards `/api` requests to `localhost:5000`, so no client `.env` is needed.

## 🔐 Environment variables

**server/.env**

| Name | Description |
|---|---|
| `PORT` | API port (default 5000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random string used to sign tokens |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d` |
| `CLIENT_URL` | Allowed frontend origin(s) for CORS, comma-separated |

**client/.env** (production only)

| Name | Description |
|---|---|
| `VITE_API_URL` | Deployed API base URL, e.g. `https://wanderly-api.onrender.com/api` |

> `.env` files are git-ignored. Never commit real secrets.

## 👤 Demo accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@wanderly.com | Admin@123 |
| Travel partner | provider@wanderly.com | Provider@123 |
| Travel partner 2 | provider2@wanderly.com | Provider@123 |
| Traveller | traveller@wanderly.com | Traveller@123 |
| Traveller 2 | traveller2@wanderly.com | Traveller@123 |

The login page has one-click buttons to fill these in.

## 🗃️ Database models

| Model | Key fields | Relationships |
|---|---|---|
| **User** | name, email (unique), password (bcrypt), role, phone, avatar, bio, companyName, preferences, savedDestinations, isActive | savedDestinations → Destination |
| **Destination** | name, slug, country, state, description, category, bestSeason, images, highlights, isFeatured | createdBy → User |
| **Package** | title, type, description, durationDays, price, capacity, inclusions, exclusions, images, availableFrom/To, status, ratingAvg, ratingCount | provider → User, destination → Destination |
| **Trip** | title, startDate, endDate, travellers, budget, notes | user → User, destination → Destination, booking → Booking |
| **ItineraryItem** | dayNumber, title, location, time, notes, order | trip → Trip |
| **Booking** | bookingRef, travelDate, travellers, contact info, unitPrice, total, status, paymentStatus, paymentRef | user → User, package → Package, provider → User |
| **Review** | rating (1-5), comment | user → User, package → Package, booking → Booking (unique) |
| **Notification** | message, link, readAt | user → User |

## 🔌 API endpoints

Base URL: `/api` · 🔓 public · 🔒 logged in · roles shown in brackets

**Auth** – `/api/auth`
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/register` | 🔓 | Register as traveller or provider |
| POST | `/login` | 🔓 | Log in, returns JWT |
| POST | `/logout` | 🔒 | Log out |
| GET | `/me` | 🔒 | Current user |
| POST | `/forgot-password` | 🔓 | Generate reset token (shown on screen in demo mode) |
| POST | `/reset-password/:token` | 🔓 | Set new password |
| PUT | `/change-password` | 🔒 | Change password |

**Users** – `/api/users`
| Method | Endpoint | Access | Description |
|---|---|---|---|
| PUT | `/me` | 🔒 | Update own profile |
| GET | `/me/saved` | 🔒 traveller | Saved destinations |
| POST | `/me/saved/:destinationId` | 🔒 traveller | Save / unsave destination |
| GET | `/` | 🔒 admin | List users (search, role filter, pagination) |
| PATCH | `/:id` | 🔒 admin | Change role / activate / deactivate |
| DELETE | `/:id` | 🔒 admin | Delete user |

**Destinations** – `/api/destinations`
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/` | 🔓 | List (search, category, featured, pagination) |
| GET | `/:idOrSlug` | 🔓 | Details + active packages |
| POST | `/` | 🔒 admin | Create |
| PUT | `/:id` | 🔒 admin | Update |
| DELETE | `/:id` | 🔒 admin | Delete (blocked if packages exist) |

**Packages** – `/api/packages`
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/` | 🔓 | Active packages (search, destination, type, price range, sort, pagination) |
| GET | `/manage` | 🔒 provider, admin | Own packages (admin: all) |
| GET | `/:id` | 🔓 | Package details |
| GET | `/:id/availability?date=` | 🔓 | Seats left on a date |
| POST | `/` | 🔒 provider, admin | Create |
| PUT | `/:id` | 🔒 owner / admin | Update |
| DELETE | `/:id` | 🔒 owner / admin | Delete (blocked if open bookings) |

**Trips** – `/api/trips` (🔒 traveller, own trips only)
| Method | Endpoint | Description |
|---|---|---|
| GET / POST | `/` | List / create trips |
| GET / PUT / DELETE | `/:id` | Trip with itinerary / update / delete |
| POST | `/:id/items` | Add itinerary activity |
| PUT / DELETE | `/:id/items/:itemId` | Edit / remove activity |
| PUT | `/:id/reorder` | Reorder activities in a day |

**Bookings** – `/api/bookings`
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/` | 🔒 traveller | Create booking request (validates date, capacity, duplicates) |
| GET | `/mine` | 🔒 traveller | My bookings |
| GET | `/manage` | 🔒 provider, admin | Bookings for own packages (admin: all) |
| GET | `/:id` | 🔒 owner / provider / admin | Booking details |
| POST | `/:id/pay` | 🔒 traveller (owner) | Mock payment |
| PATCH | `/:id/cancel` | 🔒 traveller (owner) | Cancel before travel date |
| PATCH | `/:id/status` | 🔒 provider (owner) / admin | Confirm / reject / complete / cancel |

**Reviews** – `/api/reviews`
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/package/:packageId` | 🔓 | Reviews of a package |
| GET | `/mine` | 🔒 traveller | My reviews |
| GET | `/` | 🔒 admin | All reviews |
| POST | `/` | 🔒 traveller | Review a completed booking (once) |
| DELETE | `/:id` | 🔒 author / admin | Delete review |

**Notifications** – `/api/notifications` (🔒) · `GET /` · `PATCH /read-all` · `PATCH /:id/read` · `DELETE /:id`

**Dashboard** – `GET /api/dashboard` (🔒) – role-specific statistics

All responses are JSON: `{ "success": true, ... }` or `{ "success": false, "message": "..." }` with proper HTTP status codes (200, 201, 400, 401, 403, 404, 409, 500).

## 🔄 End-to-end workflow

1. Admin adds destinations; provider adds packages
2. Traveller registers, explores destinations and packages
3. Traveller creates a trip and builds a day-wise itinerary
4. Traveller selects a package, date and travellers → booking request + mock payment
5. Provider receives a notification and confirms the booking
6. Traveller is notified and views the booking & itinerary
7. Provider marks the trip completed → traveller submits a review → package rating updates

## ☁️ Deployment

See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for step-by-step MongoDB Atlas + Render + Vercel instructions.

## 📚 Credits

- Destination photos: [Unsplash](https://unsplash.com) (free licence)
- Icons: [Lucide](https://lucide.dev)
- Font: Plus Jakarta Sans (Google Fonts)
