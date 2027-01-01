<h1 align="center">Hotel Booking App</h1>

<p align="center">
  Search hotels, book rooms and pay online, with a dashboard for hotel managers.<br />
  A full-stack TypeScript project with React, GraphQL, MongoDB and Stripe.
</p>

<p align="center">
  <a href="https://booking-application-ochre.vercel.app"><strong>Live demo</strong></a> ·
  <a href="https://booking-application-api.vercel.app/graphql"><strong>GraphQL API</strong></a> ·
  <a href="#getting-started"><strong>Run it locally</strong></a>
</p>

<p align="center">
  <a href="https://github.com/osamaayub/BookingApplication/actions/workflows/client-cd.yml"><img alt="Client CD" src="https://github.com/osamaayub/BookingApplication/actions/workflows/client-cd.yml/badge.svg" /></a>
  <a href="https://github.com/osamaayub/BookingApplication/actions/workflows/server-cd.yml"><img alt="Server CD" src="https://github.com/osamaayub/BookingApplication/actions/workflows/server-cd.yml/badge.svg" /></a>
  <br />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" />
  <img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" />
  <img alt="GraphQL" src="https://img.shields.io/badge/GraphQL-API-E10098?logo=graphql&logoColor=white" />
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-20+-5FA04E?logo=nodedotjs&logoColor=white" />
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-Mongoose_6-47A248?logo=mongodb&logoColor=white" />
  <img alt="Stripe" src="https://img.shields.io/badge/Stripe-payments-635BFF?logo=stripe&logoColor=white" />
</p>

![Home page with a wall of room keys and the hotel search](docs/screenshots/home.png)

| Log in | Create an account |
| --- | --- |
| ![Login page beside a hotel at night with a few lit windows](docs/screenshots/login.png) | ![Filled in sign-up page, with the hotel lit up and its door open](docs/screenshots/register.png) |

| Search results | Picking rooms by their keys |
| --- | --- |
| ![Hotels found in Islamabad](docs/screenshots/search.png) | ![Rooms of a hotel with free, picked and taken keys](docs/screenshots/hotel.png) |

| Checkout | Your bookings |
| --- | --- |
| ![Checkout with the booking and its total](docs/screenshots/checkout.png) | ![Coming bookings with their keys and payment status](docs/screenshots/bookings.png) |

![Manager dashboard with today's keys, earnings and rooms](docs/screenshots/dashboard.png)

<sub>Screenshots use demo data.</sub>

## Features

**For guests**
- Search hotels by location, dates and number of guests
- Change dates on the hotel page, and pick the exact rooms by their keys
- Book in three steps, and pay by card or later
- View and cancel bookings, and edit the profile

**For hotel managers**
- Dashboard that shows which room keys are out today, with earnings and bookings
- Add a hotel, and add, edit and delete its rooms
- Upload and crop photos
- See every booking of the hotel

**Security**
- Everything needs an account, and the server checks who is calling: users reach only their own data, and managers change only their own hotel.
- Short-lived access tokens that the website renews by itself
- Hashed passwords that never leave the server
- Forgotten passwords are replaced with an emailed link that works once, for 30 minutes, and signs out every older session
- Two guests can never book the same room for overlapping dates, even at the same moment
- Prices are calculated on the server, and repeating a payment request cannot charge a card twice

## How it works

```mermaid
flowchart LR
    A["React client<br/>Apollo Client"] -- "GraphQL" --> B["Express server<br/>/graphql"]
    A -- "card details" --> E["Stripe Checkout"]
    E -- "card token" --> A
    B --> C[("MongoDB")]
    B -- "charge" --> D["Stripe API"]
    A -- "photos" --> F["Firebase Storage"]
```

Card details go straight to Stripe and never reach this server. The client only gets a token, which the server uses to charge the amount it saved with the booking.

## Tech stack

| Part | Tools |
| --- | --- |
| Client | TypeScript, React 18, Vite, Tailwind CSS 4, Apollo Client 3, React Router 6 |
| Server | TypeScript, Node.js, Express, GraphQL, Mongoose 6, JSON Web Tokens, bcrypt |
| Services | MongoDB Atlas, Stripe, Firebase Storage |
| Delivery | GitHub Actions, Vercel |

## Getting started

You need **Node.js 20.19 or newer**, a **MongoDB** database and a **Stripe** account in test mode.

### 1. Get the code

```bash
git clone https://github.com/osamaayub/BookingApplication.git
cd BookingApplication
```

### 2. Start the server

Create `server/.env`:

```env
MONGO_URL=mongodb+srv://<user>:<password>@<cluster>/booking
STRIPE_SK=sk_test_...
JWT_SECRET=<at least 32 random characters>
```

To make a `JWT_SECRET`, run:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

```bash
cd server
npm install
npm run seed   # optional: adds demo hotels and prints demo logins
npm run dev    # http://localhost:8080/graphql
```

### 3. Start the client

In a second terminal, create `client/.env`:

```env
REACT_APP_API_URL=http://localhost:8080/graphql
REACT_APP_STRIPE_PK=pk_test_...
```

```bash
cd client
npm install
npm run dev    # http://localhost:3000
```

To try a payment, use Stripe's test card `4242 4242 4242 4242` with any future date and any CVC.

### Environment variables

| Variable | Part | What it is |
| --- | --- | --- |
| `MONGO_URL` | Server | MongoDB connection string. `MONGODB_URL` also works. |
| `STRIPE_SK` | Server | Stripe secret key |
| `JWT_SECRET` | Server | Signs the login tokens. Changing it signs everyone out. |
| `PORT` | Server | Optional, `8080` by default |
| `EMAIL_USER` | Server | Address that sends the password reset emails |
| `EMAIL_PASSWORD` | Server | For Gmail, an [app password](https://myaccount.google.com/apppasswords), which needs 2-Step Verification |
| `EMAIL_HOST` | Server | Optional mail server with TLS on port 465, `smtp.gmail.com` by default |
| `EMAIL_FROM` | Server | Optional sender address, when it is not `EMAIL_USER` |
| `CLIENT_URL` | Server | Optional address of the website for links in emails. The live website by default; use `http://localhost:3000` locally. |
| `SEED_PASSWORD` | Server | Optional password for the demo accounts. Random by default. |
| `REACT_APP_API_URL` | Client | Address of the API, ending in `/graphql` |
| `REACT_APP_STRIPE_PK` | Client | Stripe publishable key, from the same account as `STRIPE_SK` |

### Commands

| Command | Client | Server |
| --- | --- | --- |
| `npm run dev` | Starts Vite | Starts the server and restarts it after changes |
| `npm run build` | Type-checks and builds to `dist/` | Compiles to `dist/` |
| `npm run typecheck` | Type-checks | Type-checks |
| `npm test` | | Runs the tests, without a database or Stripe account |
| `npm run seed` | | Adds demo data. Never changes existing data. |
| `npm run seed:deploy` | | Runs on Vercel: adds the demo data to the live database if it has no hotels. |

## Project structure

The code is organised by feature, and every folder's `index.ts` exports what the rest of the code may use.

```
client/src/
├── app/             # App, routes and route guards
├── features/        # auth, bookings, dashboard, hotels, payment, profile, search
│   └── hotels/
│       ├── api/         # Typed GraphQL operations
│       ├── components/
│       ├── pages/
│       ├── utils/
│       └── index.ts
├── components/      # Shared components: ui/ and layout/
├── lib/             # Apollo client, session, notifications
├── config/          # Settings from environment variables
├── types/
└── utils/

server/src/
├── server.ts        # Starts the server
├── app.ts           # Express app
├── schema.ts        # Puts the modules together
├── modules/         # auth, bookings, hotels, payments, rooms, users
│   └── hotels/
│       ├── hotel.resolvers.ts   # Arguments and permissions
│       ├── hotel.service.ts     # The work itself
│       └── index.ts
├── graphql/         # GraphQL types
├── security/        # Tokens and permission checks
├── middlewares/
├── models/          # Mongoose models
├── email/           # Sending emails, and their texts
├── database/
├── config/          # Environment variables
└── seed/            # Demo data
```

<details>
<summary><strong>Import rules</strong></summary>

- Import from the folder, not from a file inside it: `import { HotelModal } from '@/features/hotels'`. Files in the same feature import each other directly.
- On the client, `@/` means `client/src/`. Features may use `components`, `lib`, `config`, `types` and `utils`, never the other way around.
- On the server, a folder may only use the ones after it: `modules` → `graphql` → `security` → `models`. Anything may use `config`.

</details>

<details>
<summary><strong>GraphQL operations</strong></summary>

| Area | Queries | Mutations |
| --- | --- | --- |
| Accounts | `login`, `getUser`, `getAllUsers` | `createUser`, `generateToken`, `updateProfile`, `deleteAccount`, `makeManager`, `blockUser` |
| Hotels | `searchHotels`, `getAllHotels`, `getHotel`, `getHotelByID` | `addHotel`, `updateHotel`, `deleteHotel` |
| Rooms | `getRoom`, `getAllRooms`, `getAvailableRooms` | `addRoom`, `updateRoom`, `deleteRoom` |
| Bookings | `getBooking`, `getAllBookings`, `getUserBookings`, `getHotelBookings`, `getRoomBookings` | `addBooking`, `cancelBooking`, `payAmount` |

Open `/graphql` in a browser to explore them with GraphiQL.

</details>

## Deployment

Both parts run on Vercel, as two projects from this repository:

| Project | Root directory | Variables |
| --- | --- | --- |
| [Website](https://booking-application-ochre.vercel.app) | `client` | `REACT_APP_API_URL`, `REACT_APP_STRIPE_PK` |
| [API](https://booking-application-api.vercel.app) | `server` | `MONGO_URL`, `STRIPE_SK`, `JWT_SECRET`, `EMAIL_USER`, `EMAIL_PASSWORD` |

Redeploy a project after changing its variables. MongoDB Atlas must allow `0.0.0.0/0`, because Vercel does not use fixed IP addresses.

**What happens to a change**

1. A pull request runs the checks for the part it changes (`client-ci.yml`, `server-ci.yml`) and gets a preview on Vercel.
2. Merging to `Master` deploys it. Vercel's build runs the type checks and the server tests, so failing code does not go live.
3. `client-cd.yml` and `server-cd.yml` wait for the deployment, then check that the live website, or the API and its database, answer.

## Known limits

- Cancelling a paid booking does not refund it
- Payments use Stripe's older Charges API, which does not support 3D Secure. Payment Intents would.
- Login attempts are not limited
- The browser flows have no automated tests in this repository

## Author

**Osama Ayub**, Full-Stack Software Engineer

[Portfolio](https://osamaayubdev.vercel.app) · [GitHub](https://github.com/osamaayub)
