# Store Rating Application

A full-stack web application for rating stores with role-based access control.

## Tech Stack

- **Backend**: NestJS + TypeORM + PostgreSQL
- **Frontend**: Next.js 16 + React 19 + Tailwind CSS + shadcn/ui

## Project Structure

```
authentication-pages/
├── backend/          # NestJS API
│   ├── src/
│   │   ├── auth/     # Authentication module
│   │   ├── users/    # User management
│   │   ├── stores/   # Store management
│   │   ├── ratings/  # Rating system
│   │   ├── dashboard/# Dashboard stats
│   │   └── entities/ # Database entities
│   └── .env          # Environment variables
│
└── frontend/         # Next.js App
    ├── app/          # Pages
    ├── components/   # React components
    └── lib/          # API client & context
```

## Prerequisites

- Node.js 18+
- PostgreSQL 14+

## Setup

### 1. Database Setup

Create a PostgreSQL database:

```sql
CREATE DATABASE store_rating;
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment
# Edit .env file with your database credentials:
# DB_HOST=localhost
# DB_PORT=5432
# DB_USERNAME=postgres
# DB_PASSWORD=your_password
# DB_NAME=store_rating
# JWT_SECRET=your-secret-key
# JWT_EXPIRES_IN=7d
# PORT=3001

# Start development server
npm run start:dev

# Seed admin user (optional)
npm run seed
```

Default admin credentials after seeding:
- **Email**: admin@storerating.com
- **Password**: Admin123!

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend runs on http://localhost:3000
Backend API runs on http://localhost:3001/api

## User Roles

### System Administrator
- Add new stores, users, and admin users
- View dashboard with total users, stores, and ratings
- View and filter user/store lists
- View user details (including store owner ratings)

### Normal User
- Sign up and login
- Update password
- View all stores with search
- Submit and modify ratings (1-5 stars)

### Store Owner
- Login and update password
- View list of users who rated their store
- See average rating of their store

## API Endpoints

### Auth
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login

### Users
- `GET /api/users` - List all users (admin only)
- `GET /api/users/me` - Get current user
- `GET /api/users/:id` - Get user details (admin only)
- `POST /api/users` - Create user (admin only)
- `PUT /api/users/password` - Update password

### Stores
- `GET /api/stores` - List all stores
- `GET /api/stores/my-stores` - Get owner's stores
- `GET /api/stores/:id` - Get store details
- `POST /api/stores` - Create store (admin only)

### Ratings
- `POST /api/ratings` - Submit/update rating
- `PUT /api/ratings/:id` - Update rating
- `GET /api/ratings/my-ratings` - Get user's ratings
- `GET /api/ratings/store/:id` - Get store ratings

### Dashboard
- `GET /api/dashboard/admin` - Get admin stats

## Form Validations

- **Name**: 20-60 characters
- **Address**: Max 400 characters
- **Password**: 8-16 characters, 1 uppercase, 1 special character
- **Email**: Valid email format
