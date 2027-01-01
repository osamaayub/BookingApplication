<h1 align="center">Hotel Booking App</h1>

<p align="center">
  A full-stack hotel booking platform built with React, GraphQL, Node.js, MongoDB and Stripe.
  Guests search, book and pay for rooms. Managers list hotels and rooms and track their bookings.
</p>

<p align="center">
  <a href="https://hotel-booking-application-final-task.netlify.app/"><strong>Live demo</strong></a>
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white" />
  <img alt="GraphQL" src="https://img.shields.io/badge/GraphQL-16-E10098?logo=graphql&logoColor=white" />
  <img alt="Apollo Client" src="https://img.shields.io/badge/Apollo_Client-3-311C87?logo=apollographql&logoColor=white" />
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-Mongoose_6-47A248?logo=mongodb&logoColor=white" />
  <img alt="Stripe" src="https://img.shields.io/badge/Stripe-payments-635BFF?logo=stripe&logoColor=white" />
</p>

> The live demo's API runs on a free Render instance, so the first request after a quiet period can take up to a minute while the server wakes up.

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
- Accounts can be promoted to manager or blocked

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
| Client | React 18 (Create React App), Apollo Client 3, React Router 6, MUI, styled-components, react-datepicker, react-image-crop, react-stripe-checkout, React Toastify |
| Server | Node.js, Express, express-graphql, GraphQL 15, Mongoose 6, jsonwebtoken, bcryptjs, Stripe |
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
BookingApplication/
├── client/
│   └── src/
│       ├── graphql/       # Queries and mutations used by Apollo
│       ├── pages/         # Home, Explore, HotelPage, Payment, Bookings, Dashboard, Auth
│       └── components/    # Header, SearchBox, Modals, Stripe form, ImageUpload, Loaders
└── server/
    ├── server.js          # Express app, auth middleware, /graphql endpoint
    ├── middlewares/       # Token parsing and refresh token check
    ├── models/            # User, Hotel, Room, Booking
    └── schemas/           # Types, queries, mutations
```

## Getting started

**Requirements:** Node.js 16 or newer, a MongoDB database and a Stripe account in test mode.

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
PORT=8080
```

```bash
npm start   # runs with nodemon
npm test    # payment and booking tests, no database or Stripe account needed
```

### Client

```bash
cd client
npm install
npm start
```

The client uses the API at `REACT_APP_API_URL`. Set it to `http://localhost:8080/graphql` in `client/.env` to use your local server. The Stripe publishable key can be set with `REACT_APP_STRIPE_PK` in `client/.env`. It must come from the same Stripe account as the server's `STRIPE_SK`.

> Create React App 4 needs `NODE_OPTIONS=--openssl-legacy-provider` on Node 17 and newer.

### Deploying to Vercel

Import the repository twice, as two projects:

| Project | Root Directory | Environment variables |
| --- | --- | --- |
| Server | `server` | `MONGO_URL`, `STRIPE_SK` |
| Client | `client` | `REACT_APP_API_URL` (the server's address ending in `/graphql`), `REACT_APP_STRIPE_PK` |

The client's build settings are in `client/vercel.json`. Redeploy a project after changing its variables. MongoDB Atlas must allow connections from any IP address (`0.0.0.0/0`), because Vercel does not use fixed ones.

## Known issues and next steps

This was built as a learning project. Before it could handle real bookings it would need:

- **Secrets out of the code.** The JWT signing secrets are hardcoded and should move to environment variables. A Stripe test secret key is still in the git history, so it should be rolled in the Stripe dashboard.
- **Authorization on mutations.** The server parses the token on every request, but most resolvers do not check it, so actions like `makeManager`, `deleteHotel` and `blockUser` are open to any caller. Each mutation should check the caller's role.
- **Stripe Payment Intents.** The Charges API with card tokens is legacy. Payment Intents with Stripe Elements supports 3D Secure and is Stripe's current recommendation.
- **Config through environment variables** on the client too, instead of hardcoded URLs and keys.
- Upgrade from Create React App to Vite, and add tests for the booking and payment flow.

## Author

**Osama Ayub**, Full-Stack Developer. [Portfolio](https://osamaayubdev.vercel.app) · [GitHub](https://github.com/osamaayub)
