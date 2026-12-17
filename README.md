# AstroVerse — Mini Astrology Report Generator

AstroVerse is a full-stack web application that generates, stores, and presents personalized astronomical birth chart reports using real planetary ephemeris calculations from the **Free Astrology API** (`https://json.freeastrologyapi.com/planets`), global location geocoding via **OpenStreetMap Nominatim**, and secure JWT HTTP-only cookie authentication backed by **MongoDB Atlas**.

---

## 1. Project Overview

AstroVerse enables registered users to:
- Create an account and authenticate securely using **bcrypt-hashed passwords** and **HTTP-only JWT cookies**.
- Enter birth details (Full Name, Date of Birth, 24-hour Time of Birth) and look up any birthplace worldwide via **OpenStreetMap Nominatim**.
- Confirm resolved geographical coordinates (latitude & longitude) and automatically detect the historical UTC timezone offset for that birth location and date (with manual override capability).
- Generate real planetary position reports (Ascendant, Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu, Ketu, outer planets, sign degrees, full longitudes, retrograde statuses, and Ayanamsha details) via the backend Free Astrology API integration.
- Persist reports in MongoDB Atlas under strict user ownership and view or print structured chart reports from a private dashboard.

---

## 2. Technology Stack

### Frontend
- **React 18** + **Vite**
- **JavaScript (ES6+)**
- **Tailwind CSS**
- **React Router DOM**
- **Framer Motion**
- **Lucide React**
- **Axios** (`withCredentials: true`)
- **React Context API**

### Backend
- **Node.js** & **Express.js**
- **MongoDB Atlas** & **Mongoose**
- **JSON Web Tokens (`jsonwebtoken`)** via HTTP-only cookies
- **Password Hashing (`bcryptjs`)**
- **Validation (`express-validator`)**
- **Security & Rate Limiting (`helmet`, `cors`, `express-rate-limit`, `cookie-parser`)**
- **Geocoding & Timezone Resolution (`axios` + OpenStreetMap Nominatim + `tz-lookup`)**

### External APIs
- **Free Astrology API**: `POST https://json.freeastrologyapi.com/planets`
- **OpenStreetMap Nominatim**: `GET https://nominatim.openstreetmap.org/search`

---

## 3. Folder Structure

```text
assign/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection setup
│   ├── controllers/
│   │   ├── authController.js      # Register, login, me, logout handlers
│   │   └── reportController.js    # Geocode, generate, list, get, delete reports
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT cookie verification middleware
│   │   └── errorMiddleware.js     # 404 and centralized error handler
│   ├── models/
│   │   ├── User.js                # User schema with bcrypt pre-save hook
│   │   └── Report.js              # Report schema storing real API responses
│   ├── routes/
│   │   ├── authRoutes.js          # /api/auth/* routes + rate limiter
│   │   └── reportRoutes.js        # /api/reports/* protected routes
│   ├── services/
│   │   ├── astrologyService.js    # Free Astrology API client & response validator
│   │   └── geocodingService.js    # OpenStreetMap Nominatim + tz-lookup offset lookup
│   ├── utils/
│   │   └── generateToken.js       # JWT creation and HTTP-only cookie helpers
│   ├── .env.example               # Backend environment variable template
│   ├── package.json
│   └── server.js                  # Express server entry point
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CosmicBackground.jsx
│   │   │   ├── ErrorMessage.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── PlanetCard.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── ReportCard.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── hooks/
│   │   │   └── useAuth.js
│   │   ├── pages/
│   │   │   ├── BirthDetails.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── NotFound.jsx
│   │   │   ├── Register.jsx
│   │   │   └── Report.jsx
│   │   ├── services/
│   │   │   ├── api.js             # Centralized Axios client with credentials
│   │   │   ├── astrologyService.js
│   │   │   └── authService.js
│   │   ├── utils/
│   │   │   ├── astrologyParser.js # Parses real Free Astrology API output
│   │   │   └── validation.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

---

## 4. Installation Instructions

### Prerequisites
- **Node.js** v18+ (tested with Node v26 / npm v11)
- **MongoDB Atlas** cluster (or local MongoDB instance)
- **Free Astrology API** key

### Install Dependencies

Install backend dependencies:
```bash
cd backend
npm install
```

Install frontend dependencies:
```bash
cd ../frontend
npm install
```

---

## 5. Environment Variable Setup

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/astroverse
JWT_SECRET=your_long_random_secret
FREE_ASTRO_API_KEY=your_api_key
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

- **Local MongoDB:** Works out of the box with `MONGO_URI=mongodb://127.0.0.1:27017/astroverse` (or if `MONGO_URI` is left blank/placeholder, [db.js](file:///c:/Users/dhira/Downloads/assign/backend/config/db.js) falls back to local MongoDB automatically).
- **MongoDB Atlas Cluster:** Simply replace `MONGO_URI` with your `mongodb+srv://...` cluster link and restart the backend—no code changes needed.

> **Security Note:** Never commit `backend/.env` to source control. `FREE_ASTRO_API_KEY` and `JWT_SECRET` must remain strictly on the server.

### Frontend (`frontend/.env`)
Optional for local development (Vite proxies `/api` to `http://localhost:5000` by default). To point to a custom backend URL, copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 6. MongoDB Atlas Setup

1. Sign in to [MongoDB Atlas](https://www.mongodb.com/atlas) and create a free shared cluster.
2. Under **Database Access**, create a database user with read/write permissions and a strong password.
3. Under **Network Access**, add your current IP address (or `0.0.0.0/0` for development/cloud deployments).
4. Click **Connect -> Drivers**, copy the connection string, replace `<password>` with your database user password, and include a database name (e.g., `/astroverse`):
   ```text
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/astroverse?retryWrites=true&w=majority
   ```
5. Paste this URI as `MONGO_URI` in `backend/.env`.

---

## 7. Astrology API Key Setup

1. Visit [FreeAstrologyAPI.com](https://freeastrologyapi.com/) and create an account.
2. Generate an API key from your developer dashboard.
3. Review the endpoint reference at [https://freeastrologyapi.com/api-reference](https://freeastrologyapi.com/api-reference).
4. Set `FREE_ASTRO_API_KEY=<your_api_key>` in `backend/.env`.

AstroVerse sends authenticated `POST` requests to `https://json.freeastrologyapi.com/planets` with the `x-api-key` header exclusively from `backend/services/astrologyService.js`.

---

## 8. Frontend Startup Commands

From the `frontend/` directory:

```bash
# Start development server (http://localhost:5173)
npm run dev

# Build production bundle
npm run build

# Preview production build
npm run preview
```

---

## 9. Backend Startup Commands

From the `backend/` directory:

```bash
# Start with nodemon auto-reload (development)
npm run dev

# Start production server
npm start
```

Verify the server is running by visiting `http://localhost:5000/api/health`.

---

## 10. API Endpoints

### Health
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server health status |

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user, hash password, set JWT cookie |
| `POST` | `/api/auth/login` | Public (Rate-limited) | Authenticate user and set JWT HTTP-only cookie |
| `GET` | `/api/auth/me` | Protected | Return currently authenticated user profile |
| `POST` | `/api/auth/logout` | Public | Clear the JWT authentication cookie |

### Reports & Geocoding (`/api/reports`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/reports/geocode?q=...&date=...&time=...` | Protected | Search birth locations via Nominatim + detect timezone offset |
| `GET` | `/api/reports/timezone-offset?zone=...&date=...&time=...` | Protected | Compute historical UTC offset for an IANA timezone |
| `POST` | `/api/reports/generate` | Protected (Rate-limited) | Validate birth data, call Free Astrology API, save report |
| `GET` | `/api/reports` | Protected | List all reports owned by the logged-in user |
| `GET` | `/api/reports/:id` | Protected (Owner only) | Retrieve a single report by ID |
| `DELETE` | `/api/reports/:id` | Protected (Owner only) | Delete a report owned by the logged-in user |

---

## 11. Authentication Flow

1. **Registration / Login:** The frontend submits credentials over Axios (`withCredentials: true`) to `/api/auth/register` or `/api/auth/login`.
2. **Password Hashing:** `User.js` hashes passwords using `bcryptjs` (`genSalt(12)`) before saving; plaintext passwords are never stored or returned.
3. **JWT Cookie Issuance:** `generateToken.js` signs a 7-day JWT containing `{ userId }` and attaches it to the response as an `httpOnly` cookie named `token` (`sameSite: 'lax'` in development, `sameSite: 'none'; secure: true` in production).
4. **Session Hydration:** On application load, `AuthContext.jsx` calls `GET /api/auth/me` to restore the active user session without touching `localStorage`.
5. **Authorization & Ownership:** `authMiddleware.js` verifies the JWT cookie on every protected route and derives `req.user` directly from the verified token. `reportController.js` enforces `report.userId === req.user._id` on all report reads and deletions.

---

## 12. Troubleshooting Instructions

- **CORS or Cookie Not Being Saved Locally:**
  - Ensure `CLIENT_URL` in `backend/.env` matches your frontend origin (`http://localhost:5173`).
  - Keep `NODE_ENV=development` locally over `http://` so `secure: true` does not block cookies on non-HTTPS `localhost`.
- **MongoDB Connection Error (`MongooseServerSelectionError`):**
  - Confirm `MONGO_URI` is valid and your IP address is allowlisted in MongoDB Atlas Network Access.
- **Astrology API Returns 401 / 403 / 503:**
  - Verify `FREE_ASTRO_API_KEY` is set in `backend/.env` without quotes or extra whitespace, and that your Free Astrology API plan has remaining quota.
- **Nominatim Geocoding Fails or Returns No Results:**
  - Include both city and country (e.g., `"Austin, USA"` or `"Mumbai, India"`). Ensure outbound HTTPS requests from the backend are allowed.
- **Windows PowerShell `npm` Execution Policy Error:**
  - If `npm` is blocked by PowerShell script policy, run `npm.cmd run dev` instead of `npm run dev`.
