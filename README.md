# Natours POC

Backend + SSR project for learning and demoing a tours API with Express, MongoDB, and Pug.

## Features Implemented
- JWT auth (signup/login) + password reset email flow
- SSR login/signup/dashboard/tours/admin pages (sessions)
- Tours CRUD + image upload (cover + gallery)
- Reviews API with nested routes
- Mock payments + Mailtrap email
- Advanced API filtering/sorting/fields/pagination
- Global error handling + security middlewares
- Swagger docs

## Requirements
- Node.js 18+
- MongoDB 4.2+

## Setup
```bash
npm install
```

Create `.env`:
```
PORT=5000
DATABASE_URL=mongodb://localhost:27017/natours
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=90d

EMAIL_HOST=sandbox.smtp.mailtrap.io
EMAIL_PORT=2525
EMAIL_USER=your_user
EMAIL_PASS=your_pass
EMAIL_FROM=Natours <no-reply@natours.io>
```

Run:
```bash
PORT=5000 node server.js
```

## Swagger
Open:
```
http://localhost:5000/api-docs
```

## API Endpoints (Quick List)

### Auth
- `POST /api/v1/auth/signup`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/forgotPassword`
- `PATCH /api/v1/auth/resetPassword/:token`

### Tours
- `GET /api/v1/tours`
- `GET /api/v1/tours/:id`
- `POST /api/v1/tours` (auth)
- `PATCH /api/v1/tours/:id` (auth)
- `DELETE /api/v1/tours/:id` (auth)
- `PATCH /api/v1/tours/:id/images` (auth)

### Reviews
- `GET /api/v1/reviews`
- `POST /api/v1/reviews` (auth)
- `PATCH /api/v1/reviews/:id` (auth)
- `DELETE /api/v1/reviews/:id` (auth)
- `GET /api/v1/tours/:tourId/reviews`
- `POST /api/v1/tours/:tourId/reviews` (auth)

### Users
- `PATCH /api/v1/users/me` (auth, multipart)

### Payments (Mock)
- `POST /api/v1/payments/mock` (auth)

## SSR Pages
- `/`
- `/login`
- `/signup`
- `/dashboard`
- `/tours`
- `/tours/new`
- `/tours/:id`
- `/tours/:id/edit`
- `/admin` (admin only)
- `/contact`

## Notes
- For SSR pages, use the browser and session-based login.
- For API routes, use JWT `Authorization: Bearer <token>`.

