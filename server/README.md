# Airfare Travel API

Versioned Node.js, Express 5, TypeScript, and MongoDB REST API for the Airfare
Travel website and future mobile clients. All endpoints are under `/api/v1`.

## Important scope

Flight, hotel, bus, cab, cruise, and holiday search reads offers maintained in
this API's MongoDB catalogs. These are not live supplier inventories. Booking
submissions are contact/booking requests only: no payment, supplier reservation,
ticket, or confirmed booking is created. Connect a travel provider only after
its API contract and credentials are available.

## Run locally

1. Install Node.js 20 or newer and start MongoDB locally, or prepare a MongoDB
   Atlas connection string.
2. Create `server/.env` from `.env.example`. Set `MONGODB_URI`, a unique
   `JWT_SECRET` (at least 32 characters), and a private `ADMIN_SETUP_KEY` (at
   least 32 characters). Configure SMTP to enable password reset emails.
3. From `server`, run `npm install` and `npm run dev`.
4. In another terminal, copy `client/.env.example` to `client/.env.local`, set
   the API endpoint as needed, then run `npm install` and `npm run dev` from
   `client`.

The API listens on port 5000 by default. `GET /api/v1/health` reports whether
MongoDB is connected. For production, set the frontend API endpoint to the
deployed API URL and add the deployed frontend origin to `CORS_ORIGINS`.
Never commit `.env` files or production secrets.

## Structure

```text
server/
  src/
    config/       Environment and MongoDB connection
    controllers/  Authentication, enquiry, and booking request handling
    middleware/   Authentication, rate limits, validation errors, and 404 handling
    models/       Users, enquiries, offers, and booking requests
    routes/       Versioned REST endpoints and service catalogs
    services/     Email delivery
    utils/        Shared API error type
    validators/   Request schemas and tests
    app.ts        Express middleware and route setup
    server.ts     Database startup and graceful shutdown
```

## Authentication

Register and login return a short-lived access token and set an HttpOnly
`accessToken` cookie. Mobile clients should send the returned token as
`Authorization: Bearer <accessToken>`. Customer registration always creates a
customer role; it cannot assign admin privileges.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/auth/register` | Create a customer account |
| `POST` | `/auth/login` | Sign in |
| `POST` | `/auth/logout` | Clear the auth cookie |
| `GET` | `/auth/me` | Get the signed-in user |
| `POST` | `/auth/password/forgot` | Request a reset email |
| `POST` | `/auth/password/reset` | Set a new password with the emailed token |
| `POST` | `/auth/bootstrap-admin` | Create the first admin account |

Example registration/login body:

```json
{
  "name": "Example traveller",
  "email": "traveller@example.com",
  "phone": "+1 555 0100",
  "password": "choose-a-strong-password"
}
```

The same user fields are used for registration; login requires only `email` and
`password`. Forgot-password takes `{ "email": "traveller@example.com" }`;
password reset takes `{ "token": "...", "password": "a-new-strong-password" }`.
Password reset requires valid SMTP settings and `PASSWORD_RESET_URL`.

Create the first admin by posting the registration fields to
`/auth/bootstrap-admin` with the `x-admin-setup-key` header set to the
server-side `ADMIN_SETUP_KEY`. This endpoint is disabled when the key is unset
and refuses creation after an admin already exists.

## Enquiries

### `POST /enquiries`

Persists a quote/contact enquiry. Example:

```json
{
  "type": "flight-search",
  "subject": "Flight search request",
  "sourcePage": "/flights",
  "fields": {
    "name": "Example traveller",
    "email": "traveller@example.com",
    "phone": "+1 555 0100",
    "origin": "Delhi",
    "destination": "London"
  }
}
```

Returns `201` with the saved enquiry ID and timestamp. Validation errors return
`400`; the per-IP rate limit returns `429`; unavailable MongoDB returns `503`.
The hidden `company_website` honeypot is accepted without persisting the
request. Customer enquiries are not exposed through a public read endpoint.

## Travel catalogs

Public search endpoints return active, admin-maintained offers. Each supports
`q`, `page`, and `limit` (maximum 100), as well as service filters:

| Service | Search endpoint | Main filters |
| --- | --- | --- |
| Flights | `GET /flights/search` | `from`, `to`, `date`, `returnDate`, `tripType`, `cabin` |
| Hotels | `GET /hotels/search` | `destination`, `guests`, `propertyType` |
| Buses | `GET /buses/search` | `from`, `to`, `date` |
| Cabs | `GET /cabs/search` | `service`, `pickup`, `drop`, `vehicle` |
| Cruises | `GET /cruises/search` | `destination`, `departure`, `cruiseLine` |
| Holidays | `GET /holidays/search` | `destination`, `region`, `category` |

Each public catalog also supports `GET /<service>` with the same filters and
`GET /<service>/:slug` for an active offer. Search results include `items` and
pagination metadata.

### Admin catalog management

All admin endpoints require an authenticated admin (cookie or bearer token).
For each service (`flights`, `hotels`, `buses`, `cabs`, `cruises`, `holidays`):

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/admin/catalog/:service` | List offers, including inactive ones |
| `POST` | `/admin/catalog/:service` | Create an offer |
| `PATCH` | `/admin/catalog/:service/:id` | Update an offer |
| `DELETE` | `/admin/catalog/:service/:id` | Deactivate an offer (soft delete) |

Offer bodies are validated per service and include `slug`, `name`, `summary`,
`price`, `currency`, `priceUnit`, `active`, and service-specific `attributes`.
For example, a flight offer uses `priceUnit: "per_person"` and attributes such
as `origin`, `destination`, `tripType`, `departureDate`, `cabin`, and
`seatsAvailable`. The category schemas are defined in
`src/validators/catalog.validators.ts`.

## Booking requests

### `POST /booking-requests`

Accepts guest requests or associates a signed-in customer when an auth token is
provided. Required fields: `service`, `customerName`, `email`, `phone`, and
`travelDetails`; `offerId` and `message` are optional. `service` must be one of
`flights`, `hotels`, `buses`, `cabs`, `cruises`, or `holidays`. If `offerId` is
provided, it must identify an active offer for that service. The API snapshots
the current catalog price and returns `202`; it does not confirm availability,
charge a payment, or issue a ticket.

Admin booking-request endpoints:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/admin/booking-requests?page=1&limit=50&status=pending` | List requests |
| `PATCH` | `/admin/booking-requests/:id` | Set status to `contacted`, `accepted`, `declined`, or `cancelled` |

## Configuration and operations

See `.env.example` for supported settings. `CORS_ORIGINS` is a comma-separated
allowlist of exact browser origins. Native mobile apps generally do not send a
browser `Origin` header. When deployed behind a reverse proxy, set `TRUST_PROXY`
only to the number of trusted proxies in front of this API.

The in-memory rate limiter is intended for a single API process. Use a shared
store (for example Redis) before running multiple API instances. Do not collect
passport numbers, payment card information, or document scans in general
purpose enquiry forms.
