# SaultRide Backend API

Backend REST API for the SaultRide ride-sharing platform built with Node.js and Express.

## Features

- 🔐 JWT-based authentication
- 🚗 Ride management (CRUD operations)
- 📅 Booking system
- 👤 User profile management
- 💾 File-based database (JSON files)
- 🔒 Secure password hashing with bcrypt

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/verify` - Verify JWT token

### Rides
- `GET /api/rides` - Get all rides (with optional filters)
- `GET /api/rides/:id` - Get ride by ID
- `GET /api/rides/driver/my-rides` - Get current user's rides (authenticated)
- `POST /api/rides` - Create new ride (authenticated)
- `PUT /api/rides/:id` - Update ride (authenticated, driver only)
- `DELETE /api/rides/:id` - Delete ride (authenticated, driver only)

### Bookings
- `GET /api/bookings` - Get user's bookings (authenticated)
- `GET /api/bookings/:id` - Get booking by ID (authenticated)
- `POST /api/bookings` - Create booking (authenticated)
- `PUT /api/bookings/:id/cancel` - Cancel booking (authenticated)
- `DELETE /api/bookings/:id` - Delete booking (authenticated)

### Users
- `GET /api/users/me` - Get current user profile (authenticated)
- `PUT /api/users/me` - Update user profile (authenticated)
- `GET /api/users/me/stats` - Get user statistics (authenticated)

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm

### Installation

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (or copy from `.env.example`):
```bash
PORT=3001
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
```

### Running the Server

**Development mode** (with auto-reload):
```bash
npm run dev
```

**Production mode**:
```bash
npm start
```

The server will start on `http://localhost:3001` (or the port specified in `.env`).

## User Accounts

Users must register through the frontend to create accounts. No default accounts are provided for security.

## Data Storage

Currently, the backend uses JSON files stored in the `data/` directory:
- `users.json` - User accounts
- `rides.json` - Ride listings
- `bookings.json` - Booking records

The `data/` directory is automatically created on first run.

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

Tokens expire after 7 days. The frontend automatically stores and includes tokens in requests.

## Environment Variables

- `PORT` - Server port (default: 3001)
- `JWT_SECRET` - Secret key for JWT signing (change in production!)
- `NODE_ENV` - Environment (development/production)
- `FRONTEND_URL` - Frontend URL for CORS (default: http://localhost:5173)

## API Response Format

### Success Response
```json
{
  "user": { ... },
  "token": "jwt-token-here"
}
```

### Error Response
```json
{
  "error": "Error message here"
}
```

## CORS

CORS is configured to allow requests from the frontend. Update the `FRONTEND_URL` in your `.env` file if your frontend runs on a different port.

## Future Enhancements

- Database integration (PostgreSQL, MongoDB, etc.)
- Real-time notifications (WebSockets)
- Email verification
- Password reset functionality
- File uploads for user avatars
- Rate limiting
- API documentation (Swagger/OpenAPI)
- Unit and integration tests

## License

ISC

