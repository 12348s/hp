# Harry Potter Character Management API

A REST API with **JWT authentication**, full **CRUD**, and **image upload**.
Stack: Node.js · Express · MongoDB (Mongoose) · Multer · JWT.

> Use your own original artwork/photos for character images. Don't upload copyrighted
> images you don't have the rights to.

## What's inside

```
harry-potter-api/
├── server.js                 # app entry point: wires everything together
├── config/db.js              # MongoDB connection
├── models/                   # data shapes (Mongoose schemas)
│   ├── User.js
│   └── Character.js
├── middleware/
│   ├── auth.js               # verifies the JWT, protects routes
│   └── upload.js             # handles image files (Multer)
├── controllers/              # the actual logic for each endpoint
│   ├── authController.js
│   └── characterController.js
├── routes/                   # maps URLs -> controllers
│   ├── authRoutes.js
│   └── characterRoutes.js
└── uploads/                  # saved images live here
```

## Setup

1. Install [Node.js](https://nodejs.org) (v18+) and [MongoDB](https://www.mongodb.com/try/download/community)
   (or use a free MongoDB Atlas cluster).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create your env file:
   ```bash
   cp .env.example .env
   ```
   Then edit `.env` — set `MONGO_URI` and a long random `JWT_SECRET`.
4. Run it:
   ```bash
   npm run dev      # auto-restarts on changes
   # or
   npm start
   ```
   Server starts at `http://localhost:5000`.

## API reference

### Auth

| Method | Endpoint             | Auth | Body                              |
|--------|----------------------|------|-----------------------------------|
| POST   | `/api/auth/register` | No   | `username`, `email`, `password`   |
| POST   | `/api/auth/login`    | No   | `email`, `password`               |
| GET    | `/api/auth/me`       | Yes  | —                                 |

Register/login return a `token`. Send it on protected routes as a header:
```
Authorization: Bearer <token>
```

### Characters

| Method | Endpoint              | Auth | Notes                                   |
|--------|-----------------------|------|-----------------------------------------|
| GET    | `/api/characters`     | No   | Supports `?house=` and `?search=`       |
| GET    | `/api/characters/:id` | No   | Single character                        |
| POST   | `/api/characters`     | Yes  | `multipart/form-data`, file field `image` |
| PUT    | `/api/characters/:id` | Yes  | Only the creator can edit               |
| DELETE | `/api/characters/:id` | Yes  | Only the creator can delete             |

## Quick test (curl)

```bash
# 1. Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","email":"a@b.com","password":"secret123"}'

# 2. Create a character (note the token from step 1)
curl -X POST http://localhost:5000/api/characters \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "name=Hermione Granger" \
  -F "house=Gryffindor" \
  -F "role=Student" \
  -F "image=@/path/to/photo.png"

# 3. List everyone
curl http://localhost:5000/api/characters
```

## Connecting a frontend

Point your React/Vue/plain-JS app at `http://localhost:5000`. For the create form,
send `FormData` (so the image goes through), and store the token in memory or
`localStorage`, then attach it as the `Authorization` header on protected calls.
