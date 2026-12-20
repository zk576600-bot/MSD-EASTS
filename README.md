# MSD EATS — Restaurant App (React Native + Node.js + Express + MongoDB) — Fall 2026, Assignment 2

Full-stack restaurant ordering and table reservation mobile app (**MSD EATS**): Express + MongoDB REST API, JWT authentication with bcryptjs password hashing, server-side pricing & reservation conflict validation, and the black-and-gold React Native (Expo) mobile & web app.

## Prerequisites
- **Node.js 18+ (LTS)** and **npm**
- **MongoDB** (local MongoDB Community Server on `mongodb://127.0.0.1:27017/restaurant_app`, or a free **MongoDB Atlas** cluster)
- **Postman** (optional, import `A2/restaurant-api.postman_collection.json`)

## 1. Running the Backend Server (`server/`)
1. Open a terminal in `server/` and install dependencies:
   ```bash
   cd server
   npm install
   ```
2. Create `server/.env` from `server/.env.example` and fill in your MongoDB connection string and JWT secret (never commit `.env`):
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/restaurant_app
   JWT_SECRET=your_random_jwt_secret_here
   ```
3. Seed the MongoDB database (`users`, 16 `menuitems`, 8 `tables`, 2 `reservations`):
   ```bash
   npm run seed
   ```
4. Start the Express server in development mode:
   ```bash
   npm run dev
   ```
   Verify the health check at `http://localhost:5000/api/health`.

## 2. Running the React Native / Expo App
1. Install frontend dependencies in the repository root:
   ```bash
   npm install
   ```
2. **Where to change `BASE_URL`:** open [`src/api/client.js`](src/api/client.js) and update `BASE_URL`:
   - Web browser on the same machine: `http://localhost:5000` (already handled automatically for `Platform.OS === 'web'`)
   - Android emulator: `http://10.0.2.2:5000` (default for native)
   - Physical phone via Expo Go: replace with your laptop's Wi-Fi IP, e.g. `http://192.168.1.15:5000` (both devices must be on the same Wi-Fi, with firewall allowing TCP port `5000`).
3. Start Expo:
   ```bash
   npx expo start
   ```
4. Run unit tests:
   ```bash
   npm test
   ```

## 3. Seeded Login Credentials
| Role | Email | Password |
|---|---|---|
| Customer | `customer@test.com` | `Customer1` |
| Manager | `manager@test.com` | `Manager123` |
| Customer 2 | `sara@test.com` | `Customer1` |

You can also register a new Customer or Manager in the app (passwords require 8+ characters and at least one digit).

## 4. Folder Structure
```text
A1/                         Assignment 1 SRS & UML diagrams
A2/
  SRS_v2.pdf                Updated SRS with DB design, API table, A1->A2 fixes & diagrams
  UML/                      Sequence & Deployment diagrams
  restaurant-api.postman_collection.json
  screenshots/              Verification screenshots (Postman, Compass/API, App devices)
server/
  config/db.js              Mongoose connection helper
  models/                   User, MenuItem, Table, Reservation, Order schemas
  controllers/              authController, menuController, orderController, reservationController
  routes/                   authRoutes, menuRoutes, orderRoutes, reservationRoutes
  middleware/auth.js        JWT protect() & managerOnly()
  seed.js                   Seeds 3 users (bcrypt hashed), 16 menu items, 8 tables, 2 reservations
  server.js                 Express entry point, CORS, 404 & error handlers
  .env.example              Template environment variables
src/
  api/client.js             Single BASE_URL + fetch wrapper with Bearer token & error extraction
  hooks/useApi.js           Reusable GET hook returning { data, loading, error, refetch }
  components/               BrandLogo, DishImage, MountainHeroBanner, MenuItemCard
  context/                  AuthContext (AsyncStorage JWT), MenuContext, OrdersContext, ReservationsContext, CartContext, ThemeContext
  screens/                  Login, Home, Menu, Cart, OrderSummary, OrderTracking (10s polling), Reservation, Dashboard, Profile
```

## 5. API Endpoints
| Method | Endpoint | Access | Request Body / Query | Response |
|---|---|---|---|---|
| `GET` | `/api/health` | Public | None | `{ status: "ok", time }` (`200`) |
| `POST` | `/api/auth/register` | Public | `fullName, email, password, role?` | `{ token, user }` (`201`) / `400`, `409` |
| `POST` | `/api/auth/login` | Public | `email, password` | `{ token, user }` (`200`) / `400`, `401` |
| `GET` | `/api/menu` | Public | `?category=&search=` | List of menu items (`200`) |
| `GET` | `/api/menu/:id` | Public | `:id` ObjectId | Single menu item (`200`) / `400`, `404` |
| `POST` | `/api/menu` | Manager (JWT) | `name, description, price, category` | Created item (`201`) / `400`, `401`, `403` |
| `PUT` | `/api/menu/:id` | Manager (JWT) | `price, isAvailable, ...` | Updated item (`200`) / `400`, `403`, `404` |
| `DELETE` | `/api/menu/:id` | Manager (JWT) | `:id` ObjectId | `{ message, id }` (`200`) / `400`, `403`, `404` |
| `GET` | `/api/tables` | Public | None | List of 8 tables (`200`) |
| `GET` | `/api/reservations/slots` | Public | `?date=YYYY-MM-DD` | Active booked slots (`200`) |
| `POST` | `/api/reservations` | Auth (JWT) | `customerName, phone, date, timeSlot, partySize, tableId` | Created reservation (`201`) / `400`, `409` |
| `GET` | `/api/reservations/my` | Auth (JWT) | None | User's reservations (`200`) |
| `GET` | `/api/reservations` | Manager (JWT) | None | All reservations (`200`) / `403` |
| `PATCH` | `/api/reservations/:id` | Auth / Manager | `{ status }` | Updated reservation (`200`) / `400`, `403`, `404` |
| `POST` | `/api/orders` | Auth (JWT) | `items[], type, tableId/pickupTime, promoCode?` | Server-calculated order (`201`) / `400` |
| `GET` | `/api/orders/my` | Auth (JWT) | None | User's orders (`200`) |
| `GET` | `/api/orders` | Manager (JWT) | None | All orders (`200`) / `403` |
| `PATCH` | `/api/orders/:id/status` | Auth / Manager | `{ status }` | Updated order (`200`) / `400`, `403`, `404` |



https://github.com/user-attachments/assets/3da5638e-7077-42bf-a527-6829c2c56107



https://github.com/user-attachments/assets/aca40490-99aa-416c-afa1-d9e0d11f7615

<img width="529" height="863" alt="WhatsApp Image 2026-12-20 at 2 59 36 AM" src="https://github.com/user-attachments/assets/149ac149-f71d-4906-a1c2-2232ae669122" />
<img width="527" height="869" alt="WhatsApp Image 2026-12-20 at 2 59 04 AM" src="https://github.com/user-attachments/assets/351a4119-e1ae-4238-95c8-dd76264d8406" />
<img width="532" height="866" alt="WhatsApp Image 2026-12-20 at 2 58 35 AM" src="https://github.com/user-attachments/assets/41dd3e1c-caea-4dc9-a41e-d8c54734e711" />
<img width="519" height="845" alt="WhatsApp Image 2026-12-20 at 2 58 14 AM" src="https://github.com/user-attachments/assets/2e18fa0a-90e9-43d1-a4ec-0263c6f52365" />
<img width="533" height="869" alt="WhatsApp Image 2026-12-20 at 2 57 44 AM" src="https://github.com/user-attachments/assets/e6fa0a9c-18af-4b6e-aa5a-49f5abb17ddc" />



https://github.com/user-attachments/assets/bdd1fac1-1893-4ccb-ac17-ad8b6f034e33

