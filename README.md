# Smart Society Residency — Smart Society Governance Platform

> **"Smart Society Governance, Simplified for Every Resident."**  
> *Transparent, Accountable, and Connected Community Living.*

A full-stack residential society governance platform built for the **Unified Mentor** internship project (inspired by MyGate and ApartmentAdda), connecting residents, maintenance staff, and the Managing Committee in one unified portal.

---

## Demo Credentials (One-Click Login Also Included)

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Resident Demo** | `flat102@smartsociety.com` | `resident123` | Aarav Sharma — Flat `B-102` (Block B) |
| **Admin Demo** | `admin@smartsociety.com` | `admin123` | Dr. Arvind Deshmukh — Society President |

---

## Core Modules & 8 Interconnected Pages

1. **Home / Landing Page (`/`)**: Full-bleed residential complex hero banner, live governance stats ticker (`240+` Residents, `98%` Resolved Issues, Active Polls, Late Dues), core module cards, resident testimonials, and Managing Committee directory.
2. **Role-Based Login & Registration (`/login`)**: Unified tabs for Resident Login, Admin Login, and Register New Resident (flat number, block, phone, ownership type), plus One-Click Quick Demo Login buttons.
3. **Resident Dashboard (`/resident`)**: Personalized flat welcome banner, urgent alert bar, quick action cards, maintenance due summary, active complaint timeline, and open polls widget.
4. **Complaint Management System (`/complaints`)**: Photographic category cards (Plumbing, Electrical, Security, Cleaning, Maintenance), ticket submission with photo upload preview, status filter tabs (`All`, `Open`, `In Progress`, `Resolved`), interactive 4-step ticket timelines, and 5-star resolution quality ratings.
5. **Online Voting Module (`/voting`)**: Active community polls with live countdown timers, strict **1 vote per household (flat)** enforcement, live horizontal bar & SVG donut chart visualizations, and past society resolution history logs.
6. **Finance & Maintenance Billing (`/billing`)**: Itemized monthly maintenance bills, simulated Razorpay/Stripe checkout modal (UPI, Card, NetBanking), downloadable & printable **Smart Society Residency** official stamped receipts, and Income vs. Expense transparency charts.
7. **Notice Board System (`/notices`)**: Search & category filter tabs (`All`, `Emergency`, `General Meetings`, `Events`, `Maintenance`), priority badges, contextual event/alert banners, and interactive PDF circular previews.
8. **Admin Panel / Management Dashboard (`/admin`)**: Key metrics grid, Manage Residents (approve pending registrations & inspect per-flat ledgers), Assign Complaints to verified staff, Launch & Close Community Polls, Post & Manage Official Notices, and Export Monthly Financial CSV Reports.

---

## Tech Stack

- **Frontend**: React 18, React Router v6, Vite, Tailwind CSS, Lucide React
- **Backend**: Node.js, Express.js REST API, JWT Authentication (`jsonwebtoken`), persistent JSON datastore (`server/data/db.json`) auto-seeded on startup

---

## Local Setup & Run Instructions

### 1. Install Dependencies
```bash
npm install
npm run install:all
```

### 2. Start Development Servers (Frontend + Backend)
```bash
npm run dev
```
- **Frontend**: `http://localhost:5173`
- **Backend API**: `http://localhost:5000` (proxied automatically via `/api`)

### 3. Production Build & Single-Server Start
```bash
npm run build
npm start
```
The Express server will serve the compiled React frontend and `/api/*` endpoints together on `http://localhost:5000`.
