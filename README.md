# VIBORA — Connect. Share. Inspire.

VIBORA is a full-stack visual social media web application built with **React**, **TypeScript**, **Tailwind CSS**, **Node.js**, **Express.js**, and **MongoDB Atlas** (via Mongoose).

It features a warm-white (`#FDF4DC`), deep royal purple (`#533A71`), and soft lavender (`#A799B7`) editorial visual identity with real authentication, photo uploads, likes, comments, follows, search, explore gallery, notifications, and editable user profiles.

---

## Folder Structure

```text
.
├── server.ts                  # Express + Vite server entry point (API, uploads, SPA)
├── server/
│   ├── config.ts              # Environment configuration & URL/path validation
│   ├── db.ts                  # MongoDB Atlas (Mongoose) connector + local JSON fallback
│   ├── seed.ts                # Initial sample community profiles, posts & notifications
│   ├── store.ts               # Unified data repository (Mongoose + local store)
│   ├── middleware/
│   │   ├── auth.ts            # JWT authentication, HttpOnly cookies, CSRF check, rate limit
│   │   └── upload.ts          # Multer image upload validation (JPG/PNG/WebP/GIF, max 5MB)
│   ├── models/
│   │   ├── User.ts            # Mongoose User model
│   │   ├── Post.ts            # Mongoose Post & Comment model
│   │   └── Notification.ts    # Mongoose Notification model
│   └── routes/
│       ├── auth.ts            # /api/auth (register, login, logout, me)
│       ├── users.ts           # /api/users (profile, search, suggestions, follow, stats)
│       ├── posts.ts           # /api/posts (feed, CRUD, likes, comments)
│       ├── notifications.ts   # /api/notifications (list, mark read)
│       └── uploads.ts         # /api/uploads (authenticated image upload)
├── src/
│   ├── App.tsx                # Hash-based SPA router for all 9 pages
│   ├── index.css              # Tailwind v4 theme palette & typography
│   ├── api.ts                 # Typed REST API client
│   ├── types.ts               # Shared frontend TypeScript types
│   ├── context/               # AuthContext & ToastContext
│   ├── components/            # Navbar, PostCard, Avatar, PostMedia, LightboxModal, etc.
│   └── pages/                 # Landing, Login, Register, Feed, Explore, Create, Profile, Edit, Notifications
├── .env.example               # Required environment variable template
└── package.json
```

---

## 1. Run the Project Locally

1. **Install Node.js** (v20 or newer recommended).
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Create your `.env` file** by copying `.env.example`:
   ```bash
   cp .env.example .env
   ```
   - To use **MongoDB Atlas**, paste your connection string into `MONGODB_URI`.
   - If you leave `MONGODB_URI` blank for quick local testing, VIBORA automatically stores all data persistently in `./data/vibora-db.json` and seeds sample creators & posts!
4. **Start the app**:
   ```bash
   npm run dev
   ```
5. Open **`http://localhost:3000`** in your browser.

---

## 2. Create a Free MongoDB Atlas Database

1. Go to [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas) and sign up for a free account.
2. Click **Create** -> select the free **M0 Sandbox** tier -> choose a region near you -> click **Create Deployment**.
3. Under **Database Access**, add a database user (save the username and password).
4. Under **Network Access**, click **Add IP Address** -> select **Allow Access from Anywhere** (`0.0.0.0/0`) so Render can connect -> click **Confirm**.
5. Click **Connect** on your cluster -> choose **Drivers (Node.js)** -> copy the connection string:
   ```text
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/vibora?retryWrites=true&w=majority
   ```
6. Replace `<username>` and `<password>` with your database user's credentials and save it as `MONGODB_URI` in your `.env` (and later in Render).

---

## 3. Upload the Project to GitHub

1. Create a new empty repository on [https://github.com](https://github.com) named `vibora`.
2. In your project terminal, run:
   ```bash
   git init
   git add .
   git commit -m "Initial VIBORA full-stack app"
   git branch -M main
   git remote add origin https://github.com/<your-username>/vibora.git
   git push -u origin main
   ```
   *(Double-check that `.env` is ignored by `.gitignore` and never committed.)*

---

## 4. Deploy to Render & Get a Public HTTPS URL

1. Go to [https://render.com](https://render.com) and sign in with GitHub.
2. Click **New +** -> **Web Service**.
3. Connect your `vibora` GitHub repository.
4. Configure the service settings:
   - **Runtime**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm run start`
   - **Instance Type**: `Free`
5. Open the **Environment** section and add these environment variables:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = your MongoDB Atlas connection string from Step 2
   - `JWT_SECRET` = a long random secret string (32+ characters)
   - `APP_URL` = your Render service URL once assigned (e.g. `https://vibora.onrender.com`)
6. Click **Create Web Service**.
7. Wait 2–3 minutes for Render to build and start the server. You'll receive a live **public HTTPS URL** (for example `https://vibora-xxxx.onrender.com`) that works for both the frontend and backend!

> **Note on Render free-tier file uploads:** Uploaded files stored in `/uploads` live on Render's ephemeral disk on the free tier. For long-term permanent user media storage in production, you can connect an S3-compatible bucket or Cloudinary and return that URL from `server/routes/uploads.ts`.

---

## REST API Overview

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new account (bcrypt password hashing) |
| `POST` | `/api/auth/login` | Sign in with email or username |
| `POST` | `/api/auth/logout` | Clear session cookie |
| `GET` | `/api/auth/me` | Fetch currently authenticated user |
| `GET` | `/api/posts` | List feed posts (`feed`, `category`, `q`, `sort`) |
| `POST` | `/api/posts` | Create a new post (auth required) |
| `PUT` | `/api/posts/:id` | Edit own post (auth required) |
| `DELETE` | `/api/posts/:id` | Delete own post (auth required) |
| `POST` | `/api/posts/:id/like` | Toggle like/unlike (auth required, prevents duplicates) |
| `POST` | `/api/posts/:id/comments` | Add a comment (auth required) |
| `DELETE` | `/api/posts/:id/comments/:commentId` | Delete own comment or comment on own post |
| `GET` | `/api/users/:username` | Fetch profile, authored posts, and liked posts |
| `PUT` | `/api/users/me` | Update own profile details & photos |
| `POST` | `/api/users/:id/follow` | Toggle follow/unfollow (auth required, prevents duplicates) |
| `GET` | `/api/users/suggestions` | Popular / suggested creators |
| `GET` | `/api/users/search` | Search creators by name, username, bio, or location |
| `GET` | `/api/notifications` | List notifications for signed-in user |
| `POST` | `/api/uploads` | Upload an image file (JPG/PNG/WebP/GIF, max 5 MB) |
| `GET` | `/api/health` | Health check returning active database mode |
