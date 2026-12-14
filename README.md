# TuteDude Task 36 – Authentication with JWT

A full-stack Express.js and React application (**Keystone**) implementing user authentication with JSON Web Tokens (JWT), password hashing using `bcryptjs`, and MongoDB Atlas with Mongoose.

## Main Features

- User registration with `bcryptjs` password hashing and real-time password strength checklist
- User login with JWT generation (`1h` expiration) and **Remember Me** (`localStorage` vs `sessionStorage`)
- Protected backend route (`GET /api/protected`) guarded by JWT verification middleware (`requireAuth`)
- Protected React routes (`ProtectedRoute`), automatic session restoration on refresh, and logout confirmation
- Responsive UI with toast notifications and accessible form validation

## Technologies Used

- **Backend:** Node.js, Express.js, Mongoose, `jsonwebtoken`, `bcryptjs`, `cors`, `dotenv`
- **Frontend:** React, Vite, `react-router-dom`
- **Database:** MongoDB Atlas

## Prerequisites

- Node.js (LTS version recommended)
- npm
- A MongoDB Atlas account and cluster

## Project Structure

```text
Task 36/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── controllers/
│   │   │   └── authController.js
│   │   ├── middleware/
│   │   │   └── requireAuth.js
│   │   ├── models/
│   │   │   └── User.js
│   │   ├── routes/
│   │   │   └── authRoutes.js
│   │   ├── utils/
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── PasswordInput.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── ToastContainer.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   ├── ToastContext.jsx
│   │   │   ├── authContextObject.js
│   │   │   └── toastContextObject.js
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   ├── useLogin.js
│   │   │   ├── useLogout.js
│   │   │   ├── useSignup.js
│   │   │   └── useToast.js
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Signup.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   └── package.json
├── .gitignore
└── README.md
```

## MongoDB Atlas Setup Instructions

1. Sign in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and create a new project and cluster (the free M0 tier works).
2. Under **Database Access**, create a database user with a username and password.
3. Under **Network Access**, add your current IP address (or `0.0.0.0/0` for development).
4. Click **Connect** on your cluster, choose **Drivers**, and copy the connection string.
5. Replace `<username>` and `<password>` with your database user's credentials and include your database name in the URI.

## Environment Variable Configuration

1. Navigate to the `backend` folder.
2. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Configure your local `backend/.env` file (never commit `.env` or real credentials):
   - `PORT`: Port for the Express server (default: `5000`)
   - `MONGO_URI`: Your MongoDB Atlas connection string
   - `JWT_SECRET`: Secret key used to sign and verify JWT tokens
   - `CLIENT_URL`: Frontend origin allowed by CORS (default: `http://localhost:5173`)
4. For the frontend, `frontend/.env.example` defines `VITE_API_BASE_URL=http://localhost:5000` (for production on Vercel, set `VITE_API_BASE_URL` to your Render backend URL).

## Installation

### Backend Setup

```bash
cd backend
npm install
```

### Frontend Setup

```bash
cd frontend
npm install
```

## Running the Project

Open two separate terminals:

1. **Start the Backend Server:**
   ```bash
   cd backend
   npm run dev
   ```
   The backend will connect to MongoDB Atlas and listen at `http://localhost:5000`.

2. **Start the Frontend Server:**
   ```bash
   cd frontend
   npm run dev
   ```
   The frontend will run at `http://localhost:5173`.

## API Documentation

### Register a New User

- **Endpoint:** `POST /api/auth/register`
- **Password Security:** Passwords are never stored in plaintext. Before saving a user to MongoDB, the backend hashes the password using `bcryptjs` with 10 salt rounds.

#### Request Body

```json
{
  "username": "sam",
  "password": "password123"
}
```

#### Success Response (`201 Created`)

```json
{
  "message": "User registered successfully",
  "user": {
    "id": "USER_ID",
    "username": "sam"
  }
}
```

#### Validation and Error Responses

- `400 Bad Request` – Missing `username` or `password`, `username` shorter than 3 characters, `password` shorter than 6 characters, or Mongoose validation error.
- `409 Conflict` – A user with the given `username` already exists.
- `500 Internal Server Error` – Unexpected server error.

### Login User

- **Endpoint:** `POST /api/auth/login`
- **JWT Generation & Expiration:** After verifying the user's password against the stored bcrypt hash with `bcryptjs`, the backend signs a JSON Web Token using `jsonwebtoken` and `JWT_SECRET` from `backend/.env`. The token payload contains `userId` and expires in `1h` (1 hour).

#### Request Body

```json
{
  "username": "sam",
  "password": "password123"
}
```

#### Success Response (`200 OK`)

```json
{
  "message": "Login successful",
  "token": "GENERATED_JWT_TOKEN",
  "user": {
    "id": "USER_ID",
    "username": "sam"
  }
}
```

#### Authentication Error Responses

- `400 Bad Request` – Missing `username` or `password`.
- `401 Unauthorized` – Invalid username or incorrect password.
- `500 Internal Server Error` – Missing `JWT_SECRET` configuration or unexpected server error.

#### Using the JWT for Protected Requests

For future protected endpoints, the client sends the token in the HTTP `Authorization` header using the `Bearer` scheme:

```text
Authorization: Bearer <GENERATED_JWT_TOKEN>
```

### Protected Route

- **Endpoint:** `GET /api/protected`
- **Middleware:** `requireAuth` (`backend/src/middleware/requireAuth.js`)

#### How the Middleware Works

1. Reads the `Authorization` header from the incoming request and checks that it starts with `Bearer <token>`.
2. Verifies the token signature and expiration using `jwt.verify(token, process.env.JWT_SECRET)`.
3. If valid, extracts `userId` from the decoded JWT payload and attaches it to `req.userId`, then calls `next()` to allow access to the route handler.
4. If the header is missing, malformed, invalid, or expired, it rejects the request with `401 Unauthorized`.

#### Required Header

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

#### Success Response (`200 OK`)

```json
{
  "message": "Access granted to protected route",
  "userId": "AUTHENTICATED_USER_ID",
  "username": "sam",
  "expiresAt": "2026-12-14T09:30:00.000Z"
}
```

#### Error Responses

- `401 Unauthorized` – Missing `Authorization` header, invalid `Bearer` format, invalid token, or expired token.
- `500 Internal Server Error` – Missing `JWT_SECRET` configuration.
