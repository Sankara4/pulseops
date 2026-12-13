# PulseOps – Infrastructure & Service Uptime Monitoring Platform

## 1. Project Description
**PulseOps** is a full-stack **Infrastructure & Service Uptime Monitoring** application built with the **MERN stack** (MongoDB, Express.js, React, and Node.js).

Modern web applications rely on multiple APIs and microservices. When an endpoint goes down or suffers high latency, teams need immediate visibility to minimize downtime. PulseOps solves this problem by automatically pinging registered services on a configurable schedule, recording HTTP status codes and response latency, visualizing performance trends, and providing an incident management workflow to track and resolve outages.

---

## 2. Features & Functionality
- **Service Registry (CRUD):** Register, edit, activate/deactivate, search, and delete monitored services across `Production`, `Staging`, and `Development` environments with cascade cleanup of related logs and incidents.
- **Automated & Manual Health Monitoring:**
  - Background scheduler runs periodic HTTP/HTTPS health checks based on configurable intervals.
  - Manual **"Run Monitoring"** trigger checks all active services on demand.
  - Captures `Up` / `Down` status, HTTP status codes, response latency (`ms`), and error details.
- **Incident Management Workflow:** Report incidents linked to specific services, assign severity levels (`Low`, `Medium`, `High`, `Critical`), and transition statuses (`Open` → `Investigating` → `Resolved`) with automatic resolution timestamps.
- **Live Dashboard & Analytics:**
  - Real-time KPI cards (Total Services, Operational Count, Active Incidents, Average Response Time, Overall Uptime %).
  - Interactive Recharts visualizations for 24-hour hourly response time trends and incidents grouped by severity.
- **System Settings & Maintenance Mode:** Configure monitoring intervals, request timeouts, default environment, and toggle **Maintenance Mode** to pause scheduled health checks during deployments.

---

## 3. Technologies Used
- **Frontend:** React 19, Vite, React Router DOM, Axios, Recharts, Lucide React Icons, Custom Dark-Mode CSS
- **Backend:** Node.js, Express.js (v5), Native `fetch` with `AbortSignal.timeout`
- **Database:** MongoDB, Mongoose ODM (with Compound Indexes & Aggregation Pipelines)
- **AI Development Tool:** CodeZero AI IDE (`frigga.code0`) in VS Code

---

## 4. Application Architecture

```text
PulseOps/
├── client/                     # React + Vite Frontend
│   ├── src/
│   │   ├── api/                # Axios API service modules (services, monitoring, incidents, analytics, settings)
│   │   ├── components/         # Reusable UI components (Navbar, Sidebar, StatCard, ServiceModal)
│   │   ├── layouts/            # MainLayout wrapper
│   │   ├── pages/              # Dashboard, Service, monitoring, incidents, analytics, Settings
│   │   └── App.jsx             # Client-side routing
├── server/                     # Node.js + Express Backend
│   ├── config/db.js            # MongoDB connection setup
│   ├── controllers/            # Business logic & MongoDB aggregations
│   ├── Models/                 # Mongoose schemas (Service, Monitoring, Incident, Settings)
│   ├── routes/                 # RESTful Express API routes
│   ├── services/               # Background monitoring scheduler
│   └── server.js               # Entry point & middleware
└── screenshots/                # Application UI screenshots
