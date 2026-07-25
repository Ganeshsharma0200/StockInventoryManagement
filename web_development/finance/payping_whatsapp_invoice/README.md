# PayPing MVP

PayPing is a WhatsApp-first invoice and payment reminder app for freelancers, tutors, agencies, and small businesses.

## Stack

- React + Vite client
- Express API
- MongoDB + Mongoose
- JWT auth + bcrypt password hashing
- PDFKit invoice PDFs
- WhatsApp reminder links

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create `server/.env` from `server/.env.example` and set `MONGODB_URI`, `JWT_SECRET`, and optionally `ADMIN_EMAIL`.

3. Run both apps:

```bash
npm run dev
```

Client: `http://localhost:5173`

API: `http://localhost:5000`

## Admin Access

Set `ADMIN_EMAIL` in `server/.env`. When that email registers, the account is created with the admin role.

## MVP Coverage

- Register/login/logout and protected routes
- Business profile with UPI/payment link
- Customer CRUD with plan limits
- Invoice CRUD with monthly plan limits
- PDF invoice download
- WhatsApp payment reminder links
- Dashboard stats and usage meters
- Monthly report and CSV export gates
- Admin user list, plan updates, and disable user
