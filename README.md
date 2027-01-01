<h1 align="center">Hotel Booking App</h1>

<p align="center">
  A full-stack hotel booking platform built with TypeScript, React, Tailwind CSS, GraphQL, Node.js, MongoDB and Stripe.
  Guests search, book and pay for rooms. Managers list hotels and rooms and track their bookings.
</p>

<p align="center">
  <a href="https://booking-application-ochre.vercel.app"><strong>Live demo</strong></a>
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" />
  <img alt="GraphQL" src="https://img.shields.io/badge/GraphQL-16-E10098?logo=graphql&logoColor=white" />
  <img alt="Apollo Client" src="https://img.shields.io/badge/Apollo_Client-3-311C87?logo=apollographql&logoColor=white" />
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-Mongoose_6-47A248?logo=mongodb&logoColor=white" />
  <img alt="Stripe" src="https://img.shields.io/badge/Stripe-payments-635BFF?logo=stripe&logoColor=white" />
</p>

---

## Features

**Guests**
- Search hotels by location, check-in and check-out dates and number of guests
- Browse results, open a hotel, and see room details and availability for the chosen dates
- Book a room through a three-step checkout: guest details, payment, confirmation
- Pay by card with Stripe Checkout
- View and cancel their bookings, and manage their profile

**Managers**
- Dashboard with quick stats for their hotels
- Add, edit and delete hotels and rooms, with image upload and cropping
- See all bookings for a hotel or a single room

**Platform**
- One GraphQL endpoint for every read and write
- JWT access token (4 hours) and refresh token (7 days)
- Passwords hashed with bcryptjs
- Users manage only their own account, bookings and hotel; admins can manage everything and block accounts

## Architecture

```mermaid
flowchart LR
    A[React client<br/>Apollo Client] -- "GraphQL over HTTP" --> B[Express + express-graphql<br/>/graphql]
    B --> C[(MongoDB<br/>Users, Hotels, Rooms, Bookings)]
    B --> D[Stripe API<br/>customers and charges]
    A -- "card token" --> E[Stripe Checkout]
```

The client gets a card token from Stripe Checkout and sends it to the `payAmount` mutation. The server creates a Stripe customer, charges the booking amount, and marks the booking as paid.

## Tech stack

| Layer | Tools |
| --- | --- |
| Client | TypeScript, React 18, Vite, Tailwind CSS 4, Apollo Client 3, React Router 6, Lucide icons, react-datepicker, react-image-crop, react-stripe-checkout, React Toastify |
| Server | TypeScript, Node.js, Express, express-graphql, GraphQL 15, Mongoose 6, jsonwebtoken, bcryptjs, Stripe |
| Database | MongoDB |

## GraphQL schema at a glance

| Queries | Mutations |
| --- | --- |
| `login`, `getUser`, `getAllUsers` | `createUser`, `generateToken`, `updateProfile`, `deleteAccount`, `makeManager`, `blockUser` |
| `getHotel`, `getHotelByID`, `searchHotels`, `getAllHotels` | `addHotel`, `updateHotel`, `deleteHotel` |
| `getRoom`, `getAvailableRooms`, `getAllRooms` | `addRoom`, `updateRoom`, `deleteRoom` |
| `getBooking`, `getAllBookings`, `getUserBookings`, `getHotelBookings`, `getRoomBookings` | `addBooking`, `cancelBooking`, `payAmount` |

GraphiQL is enabled, so you can explore the full schema at `http://localhost:8080/graphql` when the server is running.

## Project structure

```
client/src/
├── app/             # App, routes and route guards
├── features/        # One folder per feature: auth, bookings, dashboard, hotels, payment, profile, search
│   └── hotels/
│       ├── api/         # Typed GraphQL operations
│       ├── components/
│       ├── pages/
│       ├── utils/
│       └── index.ts     # What other features may use
├── components/      # Shared components, with basic elements in ui/ and the header in layout/
├── lib/             # Apollo client, session, notifications
├── config/          # Settings from environment variables
├── types/
└── utils/

server/src/
├── server.ts        # Starts the server
├── app.ts           # Express app
├── schema.ts        # Puts the modules' operations together
├── modules/         # One folder per feature: auth, bookings, hotels, payments, rooms, users
│   └── hotels/
│       ├── hotel.resolvers.ts   # Arguments and who may call it
│       ├── hotel.service.ts     # The work itself
│       └── index.ts
├── graphql/         # GraphQL types
├── security/        # Tokens and permission checks
├── middlewares/
├── models/          # Mongoose models
├── database/
├── config/          # Environment variables
└── seed/            # Demo data
```

Each folder has an `index.ts` that exports what the rest of the code may use:

- Import from the folder, not from a file inside it: `import { HotelModal } from '@/features/hotels'`. Files in the same feature import each other directly.
- On the client, `@/` means `client/src/`. Features may use `components`, `lib`, `config`, `types` and `utils`, never the other way around.
- On the server, a folder may only use the ones below it: `modules` → `graphql` → `security` → `models`, and anything may use `config`.

## Getting started

**Requirements:** Node.js 20.19 or newer, a MongoDB database and a Stripe account in test mode.

```bash
git clone https://github.com/osamaayub/BookingApplication.git
cd BookingApplication
```

### Server

```bash
cd server
npm install
```

Create `server/.env`:

```env
MONGO_URL=mongodb+srv://<user>:<password>@<cluster>/<db>
STRIPE_SK=sk_test_...
JWT_SECRET=<at least 32 random characters>
PORT=8080
```

`JWT_SECRET` signs the login tokens. Make one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Changing it signs everyone out.

`MONGODB_URL` also works in place of `MONGO_URL`.

To add demo hotels, rooms and accounts to that database, run `npm run seed`. It prints the login details, never changes existing data, and can be run again safely. Set `SEED_PASSWORD` to choose the password yourself.

```bash
npm run dev         # restarts when a file changes
npm test            # no database or Stripe account needed
npm run typecheck
npm run build && npm start
```

### Client

```bash
cd client
npm install
npm run dev         # http://localhost:3000
npm run build       # type-checks, then builds to dist/
```

The client uses the API at `REACT_APP_API_URL`. Set it to `http://localhost:8080/graphql` in `client/.env` to use your local server. The Stripe publishable key can be set with `REACT_APP_STRIPE_PK` in `client/.env`. It must come from the same Stripe account as the server's `STRIPE_SK`.

### Deploying to Vercel

Import the repository twice, as two projects:

| Project | Root Directory | Environment variables |
| --- | --- | --- |
| Server | `server` | `MONGO_URL`, `STRIPE_SK`, `JWT_SECRET` |
| Client | `client` | `REACT_APP_API_URL` (the server's address ending in `/graphql`), `REACT_APP_STRIPE_PK` |

The client's build settings are in `client/vercel.json`. Redeploy a project after changing its variables. MongoDB Atlas must allow connections from any IP address (`0.0.0.0/0`), because Vercel does not use fixed ones.

### CI and CD

GitHub Actions has separate workflows for each part, and they only run when that part changes:

| Workflow | Runs on | What it does |
| --- | --- | --- |
| `client-ci.yml` | Pull requests | Type-checks and builds the client |
| `server-ci.yml` | Pull requests | Type-checks, tests and builds the server |
| `client-cd.yml`, `server-cd.yml` | Merges to `Master` | Runs the same checks, waits for the Vercel deployment, then checks that the live site or API answers |

Vercel does the deploying: it makes a preview for each pull request and updates the live site after each merge to `Master`. Its build runs the type checks and the server tests as well, so code that fails them does not go live. No secrets are needed on GitHub.

## Known issues and next steps

This was built as a learning project. Before it could handle real bookings it would need:

- **A new Stripe test key.** An old one is still in the git history, so it should be rolled in the Stripe dashboard.
- **Limits on login attempts**, to slow down password guessing.
- **Stripe Payment Intents.** The Charges API with card tokens is legacy. Payment Intents with Stripe Elements supports 3D Secure and is Stripe's current recommendation.
- **Automated browser tests** for the booking and payment flow.

## Author

**Osama Ayub**, Full-Stack Developer. [Portfolio](https://osamaayubdev.vercel.app) · [GitHub](https://github.com/osamaayub)
