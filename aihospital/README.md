# AIHospital – AI-Powered Healthcare Assistance & Patient Information Management Platform

A fully interactive front-end prototype (MVP) for demonstrating how **patients, doctors and hospital administrators** use one connected platform.

**Stack:** React 18 · Vite · Tailwind CSS · Lucide React · Recharts · localStorage (no backend needed)

> Prototype only. All data is fictional. It demonstrates role-based access control but is **not** a production-certified healthcare system.

## 1. Run it locally

Requires [Node.js](https://nodejs.org) 18 or newer.

```bash
cd aihospital
npm install
npm run dev
```

Open http://localhost:5173 (the browser opens automatically).

Other commands: `npm run build` (production build) and `npm run preview`.

## 2. Demo accounts

| Role | Email | Password |
|---|---|---|
| Patient | sara.khan@aihospital.demo | patient123 |
| Doctor | dr.ahmed@aihospital.demo | doctor123 |
| Administrator | admin@aihospital.demo | admin123 |

Shortcuts: the landing page and login page have one-click demo buttons, and the **Demo: switch role** menu in the top bar jumps between roles. **Reset demo data** restores the original sample data.
Other sample logins follow the same pattern (`ali.raza@…`, `dr.nadia@…`, `dr.imran@…`, password `patient123` / `doctor123`).

## 3. Suggested presentation flow (5–7 minutes)

1. **Landing page** – hero, features, how it works, contact form validation.
2. **Patient (Sara Khan)** – Overview → *My Queue* (#04, ~15 min wait) → *Health Passport* (all tabs) → *Appointments* (book a slot for today) → *AI Assistant* (try “What is HbA1c?” and “Can you diagnose me?”).
3. **Privacy demo** – on the patient Overview, use *Privacy check* to try opening `AIH-P-1002`. Access is denied and logged.
4. **Doctor (Dr. Ahmed)** – *Patient Queue*: press **Call next** or change statuses. Switch back to the patient and watch the queue update. Open a Health Passport, add a diagnosis and a prescription, upload a report, update the record.
5. **Doctor restriction** – *My Patients → All hospital*: open a patient assigned to another doctor. Access is denied.
6. **Administrator** – charts, add/approve/deactivate doctors, manage patients (note that clinical data is hidden), *Activity & Security* shows the blocked attempts.
7. Register a **new doctor** on the login page. It stays *pending* until the administrator approves it.

## 4. Feature map

| Requirement | Where |
|---|---|
| Landing page | `src/pages/Landing.jsx` |
| Login, registration, roles | `src/pages/Login.jsx`, `src/store.jsx` |
| Patient dashboard | `src/pages/Patient.jsx` |
| Digital Health Passport | `src/pages/Passport.jsx` |
| Doctor dashboard & queue control | `src/pages/Doctor.jsx` |
| AI assistant (simulated) | `src/pages/Assistant.jsx` |
| Admin dashboard & charts | `src/pages/Admin.jsx` |
| Sample data | `src/data.js` |
| Access control (`canAccess`, `requestRecord`) | `src/store.jsx` |

## 5. How the data works

All data lives in your browser’s localStorage (`aihospital_db_v1`). Clearing site data or using **Reset demo data** restores the seed data.

## 6. Security notes

Demonstrated: role-based dashboards, patient-only access to own record, doctor access limited to assigned patients, administrators without clinical access, audit log of blocked attempts, validated forms.
Not production-ready: passwords are stored in plain text in the browser and checks run client-side. A real system needs a Node/Express + MongoDB backend with hashed passwords, JWT sessions, server-side authorization, encryption, audit storage and regulatory compliance (e.g. HIPAA/GDPR equivalents).

## 7. Next steps toward a real MVP

Replace `src/store.jsx` with API calls to an Express backend and MongoDB (collections: users, patients, doctors, appointments, queue, reports, prescriptions, audit), add JWT auth, file storage for reports, and connect the assistant to a real LLM API with safety guardrails.
