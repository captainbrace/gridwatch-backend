
[gridwatch_gh_readme.md](https://github.com/user-attachments/files/36632037/gridwatch_gh_readme.md)
# GridWatch GH

**CS3139 Web Technologies Final Project — README, AI Accountability & Attribution Log, and Personal Reflections**  
**Author:** Ethan Kweku Andoh (`10012400017`)  
**Institution:** Academic City University  

---

## 1. Project Overview

**GridWatch GH** is a full-stack community power-outage reporting, tracking, and backup-power planning web application built for Ghana (CS3139 Web Technologies Final Project). It enables residents to report, filter, verify, and discuss electricity outages and low-voltage issues across major Ghanaian cities, estimate required battery/inverter capacity, and manage household backup setups—backed by a secure Node.js/Express REST API and a hosted Render PostgreSQL database.

### Architecture & Key Modules

* **Two-Repository Architecture — Frontend:** Static HTML, CSS, and Vanilla JavaScript consuming the REST API via a centralized `apiFetch` helper (`js/api.js`) configured by `js/config.js`.
* **Two-Repository Architecture — Backend:** Node.js + Express API (`server.js` / `server_2.js`) using `helmet`, `cors`, `bcrypt`, `jsonwebtoken` (JWT), and `pg` connection pooling (`db.js`) with SSL enabled for Render PostgreSQL.
* **Outage Feed (`index.html`, `js/feed.js`):** Displays community outage reports with city, suburb, and status filters (*Active Outage*, *Low Voltage*, *Restored*), confirmation toggles, threaded comments, and owner/admin actions (*Mark Restored*, *Delete*).
* **Authentication (`login.html`, `js/auth.js`):** Centered Sign In / Create Account card with a password visibility toggle, `bcrypt` (12 salt rounds) hashing on registration, and 24-hour JWT tokens stored in `localStorage`.
* **Profile & Regional History (`profile.html`):** Side-by-side layout displaying the user’s avatar, profile/backup power setup form, and previous outage history fetched dynamically for their saved default suburb.
* **Backup Power Planner & Guides (`guides.html`):** Interactive wattage/outage-hours calculator estimating total load (W), required capacity (Wh), and 12V battery size (Ah), paired with safety and energy guides loaded from PostgreSQL.
* **Admin Dashboard (`admin.html`):** Role-protected (`requireAdmin`) moderation panel displaying live SQL metrics (total reports, active outages, low voltage, verified reports, average restore hours), most affected suburbs, and verify/delete controls.

---

## 2. Deployment Links

| Service | Platform | URL |
| :--- | :--- | :--- |
| **Frontend (Live App)** | GitHub Pages | https://captainbrace.github.io/gridwatch-frontend/ |
| **Backend (REST API)** | Render | https://gridwatch-backend-el72.onrender.com *(Dashboard: `https://dashboard.render.com/web/srv-dck7mg3tqb8s7384jf30`)* |

> **Note:** Replace the dashboard link above with your public Render API URL if different before final submission.

---

## 3. Login Details (Demo Accounts)

Sign in with these accounts via the Login form to test the performance of the website. These are 2 of the demo users (along with their demo reports) entered both directly through PostgreSQL and via the Create Account form:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Standard User** | `kwame@example.com` | `password123` |
| **Admin** | `testuser2@gridwatchgh.com` | `password123` |

---

## 4. Feature Checklist

| Requirement | Status |
| :--- | :---: |
| User Registration & Login with JWT authentication | ✅ |
| Password hashing with `bcrypt` (12 salt rounds) | ✅ |
| Password visibility toggle icon on Sign In / Register | ✅ |
| Role-based access control (`user` / `admin` middleware) | ✅ |
| Parameterized SQL queries across all routes (SQL injection prevention) | ✅ |
| Community Outage Feed with City, Suburb & Status filtering | ✅ |
| Full CRUD for outage reports (`POST`, `GET`, `PATCH /resolve`, `DELETE`) | ✅ |
| Toggleable outage confirmations & threaded comments | ✅ |
| User Profile page with avatar, backup setup & regional outage history | ✅ |
| Interactive Backup Power Planner (wattage & 12V battery estimator) | ✅ |
| Safety & Energy Guides loaded from PostgreSQL (Admin can publish new guides) | ✅ |
| Admin Moderation & Metrics Dashboard (verify/delete outages, top suburbs) | ✅ |
| Database Health Check endpoint (`GET /api/health`) verifying live PostgreSQL connection | ✅ |
| Security headers (`helmet`) & strict CORS origin allowlist | ✅ |
| 5-table PostgreSQL schema seeded with 20+ outages across 10 Ghanaian cities | ✅ |
| Hosted on Render PostgreSQL with SSL/TLS enabled | ✅ |
| Frontend & Backend deployed to GitHub Pages / Render | ✅ |
| Automated unit/integration test suite | ✅ |

---

## 5. Installation Instructions (Run Locally)

### Prerequisites

* **Node.js** (v18+ recommended, tested on v22)
* A **PostgreSQL** database (local or Render PostgreSQL)
* **pgAdmin** (optional, for running SQL scripts visually)
* **VS Code** with the **Live Server** extension (for the frontend)

### Backend Setup (`GRIDwatch-backend`)

1. Navigate into `GRIDwatch-backend` and install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file inside `GRIDwatch-backend/` with:
   ```env
   PORT=5000
   NODE_ENV=production
   DATABASE_URL=postgresql://<user>:<password>@<host>/<database>
   JWT_SECRET=random_secret_key_for_you
   FRONTEND_ORIGIN=http://127.0.0.1:5500,http://localhost:5500
   ```
3. Start the server:
   ```bash
   node server.js
   ```
4. Verify the database connection at:
   ```text
   http://localhost:5000/api/health
   ```

### Database Setup (pgAdmin)

1. Connect pgAdmin to your Render PostgreSQL server and open **Query Tool**.
2. Run the `CREATE TABLE IF NOT EXISTS` statements for `users`, `outages`, `outage_confirmations`, `comments`, and `guides`.
3. Run the seed `INSERT` scripts to populate the 5 guides and 20+ outage reports across 10 cities in Ghana.

### Frontend Setup (`GRIDwatch-frontend`)

1. Open `GRIDwatch-frontend` in VS Code.
2. Verify `js/config.js` points to `http://localhost:5000/api` when running locally and your Render URL in production.
3. Ensure every HTML page loads scripts in order:
   1. `js/config.js`
   2. `js/api.js`
   3. `js/auth.js`
   4. Page-specific script
4. Right-click `index.html` and choose **Open with Live Server** (`http://127.0.0.1:5500`).

---

## 6. AI Accountability & Attribution Log

| AI Tool Used | Tasks Assisted With | What I Modified / Verified Myself |
| :--- | :--- | :--- |
| **Gemini** | Designing the 5-table PostgreSQL schema and seeding sample outages across 10 Ghanaian cities | Created the Render PostgreSQL server, executed and verified the tables/data in pgAdmin |
| **Gemini** | Debugging Node.js/PostgreSQL connection issues (`dotenv` path, `ECONNRESET` SSL handling) and CORS port mismatch | Configured `.env` credentials, tested `/api/health` and `/api/outages` locally in the browser and terminal |
| **Gemini** | UI layout suggestions (centered auth card, password visibility toggle, side-by-side profile page with regional outage history) | Integrated the HTML/CSS/JS into the frontend repository and verified rendering with Live Server |
| **Gemini** | Drafting the structure and documentation for `README.md` | Verified all file paths, endpoints, feature statuses, and replaced placeholders with my real deployment URLs and credentials |

---

## 7. Personal Reflection

One of the trickiest bugs I resolved while wiring the frontend and backend together was getting `"Failed to fetch"` and `ECONNRESET` errors even though the Express server reported running on port `5000`. By checking the browser console, `.env` configuration, and `server.js`, I realized two separate things were blocking requests: `dotenv` loaded zero variables when `server.js` was launched from outside the backend folder (preventing SSL from enabling for Render PostgreSQL), and the CORS allowlist defaulted to port `5501` while Live Server ran on port `5500`.

Fixing the working directory, setting `NODE_ENV=production` for SSL, and aligning `FRONTEND_ORIGIN` to port `5500` resolved the connection end-to-end. I have also made changes to improve the availability of the code on GitHub Pages—specifically, I stopped modeling my `server.js` around overly restrictive allowed origins, which had been another major bottleneck.
