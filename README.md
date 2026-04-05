# 🏨 Hotel Booking API

A RESTful backend API for a hotel booking platform built with **Node.js**, **Express.js**, and **MongoDB (Atlas)**. Features JWT authentication, room listings management, search & filter, and booking functionality.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| Node.js | Runtime environment |
| Express.js | Web framework |
| MongoDB Atlas | Cloud database |
| Mongoose | MongoDB ODM |
| JSON Web Tokens (JWT) | Authentication |
| bcryptjs | Password hashing |
| Zod | Input validation |
| dotenv | Environment variables |
| Nodemon | Dev auto-restart |

---

## 📁 Project Structure

```
hotel-booking-api/
├── src/
│   ├── controllers/
│   │   ├── auth.controller.js       # Register & Login logic
│   │   ├── room.controller.js       # Room CRUD & search logic
│   │   └── booking.controller.js   # Booking logic
│   ├── routes/
│   │   ├── auth.routes.js           # Auth endpoints
│   │   ├── room.routes.js           # Room endpoints
│   │   └── booking.routes.js       # Booking endpoints
│   ├── middlewares/
│   │   ├── auth.middleware.js       # JWT protect middleware
│   │   ├── error.middleware.js      # Global error handler
│   │   └── notFound.middleware.js  # 404 handler
│   ├── models/
│   │   ├── User.js                  # User schema
│   │   ├── Room.js                  # Room schema
│   │   └── Booking.js              # Booking schema
│   ├── validations/
│   │   ├── auth.validation.js       # Auth input schemas
│   │   ├── room.validation.js       # Room input schemas
│   │   └── booking.validation.js   # Booking input schemas
│   └── app.js                       # Express app setup
├── .env                             # Environment variables
├── package.json
└── server.js                        # Entry point
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (free tier works)

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd hotel-booking-api
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the root directory:

```env
PORT=3000
MONGO_URI="mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/hotel_booking?retryWrites=true&w=majority"
JWT_SECRET="your_super_secret_key_here"
```

> Replace `<username>`, `<password>`, and the cluster URL with your actual MongoDB Atlas credentials.

### 4. Start the server

```bash
# Development (with auto-restart)
npm run dev

# Production
npm start
```

Server runs on `http://localhost:3000`

---

## 🔐 Authentication

This API uses **JWT (JSON Web Token)** based authentication.

- Register or login to receive a token
- Include the token in the `Authorization` header for protected routes:

```
Authorization: Bearer <your_token_here>
```

Tokens expire after **7 days**.

---

## 📡 API Endpoints

### Auth Routes

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register a new user | ❌ |
| POST | `/api/auth/login` | Login and get JWT token | ❌ |

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "123456"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "123456"
}
```

---

### Room Routes

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/rooms` | Create a new room listing | ✅ |
| PUT | `/api/rooms/:id` | Update your room | ✅ |
| DELETE | `/api/rooms/:id` | Delete your room | ✅ |
| GET | `/api/rooms/my-rooms` | Get all your room listings | ✅ |
| GET | `/api/rooms/search` | Search & filter available rooms | ❌ |

#### Create a Room
```http
POST /api/rooms
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Luxury King Suite",
  "description": "A spacious suite with ocean view and premium amenities",
  "price": 4999,
  "location": "Goa, India",
  "capacity": 2,
  "amenities": ["WiFi", "AC", "Pool Access", "Breakfast"]
}
```

#### Update a Room
```http
PUT /api/rooms/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "price": 3999,
  "title": "Deluxe King Suite"
}
```

#### Search & Filter Rooms
```http
GET /api/rooms/search?location=Goa&minPrice=1000&maxPrice=5000&capacity=2&checkIn=2025-06-01&checkOut=2025-06-05
```

**Available query parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `location` | string | Filter by location (case-insensitive) |
| `minPrice` | number | Minimum price per night |
| `maxPrice` | number | Maximum price per night |
| `capacity` | number | Minimum capacity required |
| `checkIn` | date (YYYY-MM-DD) | Check-in date |
| `checkOut` | date (YYYY-MM-DD) | Check-out date |

> All query parameters are optional and can be combined.

---

### Booking Routes

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/bookings` | Book a room | ✅ |
| GET | `/api/bookings/my-bookings` | Get all your bookings | ✅ |
| PUT | `/api/bookings/:id/cancel` | Cancel a booking | ✅ |
| GET | `/api/bookings/room/:roomId` | Get bookings for your room (owner only) | ✅ |

#### Book a Room
```http
POST /api/bookings
Authorization: Bearer <token>
Content-Type: application/json

{
  "roomId": "<room_id>",
  "checkIn": "2025-06-01",
  "checkOut": "2025-06-05"
}
```

#### Cancel a Booking
```http
PUT /api/bookings/:id/cancel
Authorization: Bearer <token>
```

---

## 🛡️ Validation & Error Handling

### Input Validation
All endpoints validate input using **Zod**. Invalid inputs return a `400` status with detailed error messages.

### Error Responses

| Status Code | Meaning |
|-------------|---------|
| 400 | Bad request / Validation error |
| 401 | Unauthorized / Invalid or expired token |
| 403 | Forbidden / Not the owner |
| 404 | Resource not found |
| 500 | Internal server error |

### Error Response Format
```json
{
  "message": "Error description here"
}
```

---

## 🔒 Business Rules

- Users can only **edit or delete their own rooms**
- Users **cannot book their own rooms**
- **Overlapping bookings** on the same room are prevented
- Bookings with **past check-in dates** are not allowed
- Bookings **cannot be cancelled** after check-in date has passed
- Only the **room owner** can view bookings for their room

---

## 📦 Dependencies

```json
{
  "dependencies": {
    "express": "^4.x",
    "mongoose": "^8.x",
    "bcryptjs": "^2.x",
    "jsonwebtoken": "^9.x",
    "dotenv": "^16.x",
    "zod": "^3.x"
  },
  "devDependencies": {
    "nodemon": "^3.x"
  }
}
```

Author
Built during **Codecraft Infotech Internship**
