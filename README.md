# Sarkari Job Scope

A full-stack government job eligibility and exam discovery platform built with **React**, **Tailwind CSS**, **Node.js**, **Express**, and **MongoDB (Mongoose)**.

Students enter their personal, reservation category, and academic profile once, and the backend Eligibility Engine automatically evaluates every government recruitment drive—calculating exact age, applying category-wise age relaxations, checking educational qualifications/streams/certifications, and presenting expandable cards with selection timelines, medical criteria, and downloadable syllabus PDFs.

---

## Tech Stack

- **Frontend:** React 18, React Router v6, Axios, Tailwind CSS, Lucide Icons (bundled with Vite)
- **Backend:** Node.js, Express.js, JWT Authentication (`jsonwebtoken`, `bcryptjs`), PDF Generation (`pdfkit`)
- **Database:** MongoDB with Mongoose ODM (includes an optional automatic `mongodb-memory-server` fallback if a local MongoDB daemon is not running)

---

## Folder Structure

```text
sarkari-job-scope/
├── README.md
├── backend/
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   ├── src/
│   │   ├── app.js
│   │   ├── server.js
│   │   ├── config/db.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── eligibilityController.js
│   │   │   ├── jobController.js
│   │   │   └── studentController.js
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js
│   │   │   └── errorHandler.js
│   │   ├── models/
│   │   │   ├── Job.js
│   │   │   ├── Student.js
│   │   │   └── User.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── eligibilityRoutes.js
│   │   │   ├── jobRoutes.js
│   │   │   └── studentRoutes.js
│   │   ├── seed/
│   │   │   ├── jobsData.js
│   │   │   └── seedDatabase.js
│   │   └── services/
│   │       ├── eligibilityEngine.js
│   │       └── syllabusPdfService.js
│   └── tests/
│       └── eligibility.test.js
└── frontend/
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── api/client.js
        ├── components/
        │   ├── EligibilityBadge.jsx
        │   ├── Footer.jsx
        │   ├── JobCardExpandable.jsx
        │   ├── MedicalRequirementsCard.jsx
        │   ├── Navbar.jsx
        │   ├── StagesTimeline.jsx
        │   └── SyllabusAccordion.jsx
        ├── constants/formOptions.js
        ├── context/AuthContext.jsx
        └── pages/
            ├── AdminPage.jsx
            ├── DashboardPage.jsx
            ├── HomePage.jsx
            ├── JobDetailPage.jsx
            ├── LoginPage.jsx
            ├── ProfilePage.jsx
            └── SearchJobsPage.jsx
```

---

## Sample Seed Data (5 Government Job Postings)

On startup (when `AUTO_SEED=true` and the `jobs` collection is empty) or via `npm run seed`, the database is populated with 5 realistic recruitment drives:

1. **SSC CGL** — Staff Selection Commission (Graduate, Any stream, Age 18–30, Tier-I & II CBT + DEST + DV)
2. **RRB Group D** — Railway Recruitment Board (10th / ITI, Age 18–33, CBT + PET + DV + Railway Medical A2/B1/C1)
3. **IBPS PO** — Public Sector Banks (Graduate, Age 20–30, Prelims + Mains + Interview — Upcoming window)
4. **State Police Constable** — State Police Board (12th, Age 18–25, Written + PST + PET + Medical Height/Chest/6-6 Vision)
5. **KVS TGT / PRT Teacher** — Kendriya Vidyalaya Sangathan (Graduate + 50% + B.Ed + CTET, Age 21–35)

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a student user (returns JWT) |
| `POST` | `/api/auth/login` | Login as student or admin (returns JWT) |
| `GET` | `/api/auth/me` | Get authenticated user profile |
| `POST` | `/api/students` | Create a student eligibility profile |
| `GET` | `/api/students/:id` | Fetch a student profile with calculated age |
| `PUT` | `/api/students/:id` | Update a student profile |
| `GET` | `/api/jobs` | List/filter jobs (`search`, `department`, `qualification`, `state`, `status`) |
| `GET` | `/api/jobs/:id` | Get full details of a single job |
| `GET` | `/api/jobs/:id/syllabus-pdf` | Download generated PDF syllabus & exam guide |
| `POST` | `/api/jobs` | Admin only: create a new job posting |
| `PUT` | `/api/jobs/:id` | Admin only: update a job posting |
| `DELETE` | `/api/jobs/:id` | Admin only: delete a job posting |
| `GET` | `/api/eligibility/:studentId` | Run eligibility matching algorithm for a student |

---

## Setup & Run Instructions

### 1. Prerequisites
- **Node.js** v18+ (tested with v26)
- **MongoDB** running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas URI in `backend/.env`).
  > If no local MongoDB instance is running and `USE_MEMORY_DB_FALLBACK=true` is set in `backend/.env`, the server automatically starts an in-memory MongoDB instance for development/testing.

### 2. Backend Setup

```bash
cd backend
npm install
# Configure backend/.env if using a custom MONGO_URI
npm run seed   # Optional: manually seed jobs & demo admin
npm run dev    # Starts API server on http://localhost:5000
```

Run backend unit tests:
```bash
cd backend
npm test
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev    # Starts React app on http://localhost:5173
```

Open **http://localhost:5173** in your browser.

### 4. Demo Admin Access
To test the **Admin Panel** (`/admin`):
- **Email:** `admin@sarkarijobscope.in`
- **Password:** `Admin@123`
(Or click **"Fill Demo Admin Credentials"** on the Admin Login page.)
