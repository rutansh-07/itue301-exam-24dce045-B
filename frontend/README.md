# SwiftParcel Courier Booking & Tracking System

## Requirements

- Node.js and npm
- MongoDB running locally or a MongoDB Atlas connection string

## Backend setup

1. Copy `backend/.env.example` to `backend/.env`.
2. Set `MONGO_URI`, a private `JWT_SECRET`, and `PORT` in `backend/.env`.
3. Install dependencies, seed the database, and start the API:

   ```bash
   cd backend
   npm install
   npm run seed
   npm start
   ```

The seed command creates three hubs (one non-operational) and the delivery agent
`agent@swiftparcel.in` with password `agent123`. The API listens on port `5000`
by default and allows the React frontend at `http://localhost:5173`.

## Frontend setup

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend uses `http://localhost:5000` by default. Set `VITE_API_URL` in
`frontend/.env` to override the API base URL.

## API routes

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/hubs`
- `PATCH /api/v1/hubs/:id` (agent)
- `POST /api/v1/parcels` (customer)
- `GET /api/v1/parcels/my` (customer)
- `PATCH /api/v1/parcels/:id/cancel` (owner)
- `PATCH /api/v1/parcels/:id/status` (agent)
