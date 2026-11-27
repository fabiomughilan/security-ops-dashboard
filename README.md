# SOC L1 Security Operations Dashboard

A full-stack **Security Operations Center (SOC) Management Dashboard** built with Node.js, Express, and SQLite — simulating the core workflows of a **Security Managed Services Engineer (L1)** role.

Designed with ITIL best practices in mind: incident lifecycle, change management, knowledge-base curation, and shift handover documentation.

---

## Features

| Module | Capabilities |
|---|---|
| **Incident Management** | Create, filter, update incidents; priority-based SLA tracking; breach alerts |
| **Change Management** | Firewall change requests; RFC lifecycle (Draft → Approved → Completed); rollback plans |
| **Knowledge Base** | Author and search SOPs, troubleshooting guides, tagged articles |
| **Shift Handover** | Document shift summaries, pending actions, open incident hand-offs |
| **Dashboard** | Live KPIs, priority/status charts, critical incident alerts, SLA compliance rate |

---

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: SQLite via `better-sqlite3`
- **Templates**: EJS + `express-ejs-layouts`
- **UI**: Bootstrap 5, Bootstrap Icons
- **Charts**: Chart.js

---

## Getting Started

### Prerequisites
- Node.js 18+

### Installation

```bash
git clone https://github.com/fabiomughilan/security-ops-dashboard.git
cd security-ops-dashboard
npm install
```

### Seed sample data (optional)

```bash
npm run seed
```

### Run the app

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000)

For development with auto-reload:

```bash
npm run dev
```

---

## Project Structure

```
security-ops-dashboard/
├── src/
│   ├── app.js              # Express app entry point
│   ├── database.js         # SQLite setup & schema
│   ├── seed.js             # Sample data seeder
│   └── routes/
│       ├── dashboard.js
│       ├── incidents.js
│       ├── changes.js
│       ├── knowledge.js
│       └── handover.js
├── views/                  # EJS templates
│   ├── layout.ejs
│   ├── dashboard.ejs
│   ├── incidents/
│   ├── changes/
│   ├── knowledge/
│   └── handover/
├── public/                 # Static assets
│   ├── css/style.css
│   └── js/app.js
└── package.json
```

---

## SOC Concepts Demonstrated

- **ITIL-based incident lifecycle**: New → In Progress → Pending → Resolved → Closed
- **Priority-based SLA targets**: Critical (4h), High (8h), Medium (24h), Low (72h)
- **Change Management**: RFC types, risk assessment, rollback planning
- **Knowledge Management**: SOPs, KB articles, search, view tracking
- **Shift Continuity**: Structured handover documentation

---

## Screenshots

> Dashboard → Incidents → Changes → Knowledge Base → Shift Handover

---

## Relevance to Security Managed Services (L1)

This project simulates the day-to-day tooling used by an L1 SOC engineer:
- Monitoring and triaging alerts via the incident queue
- Following SLA targets and escalation paths
- Submitting firewall change requests
- Documenting resolutions as KB articles
- Handing over open incidents to the next shift

---

*Built as a portfolio project for Security Managed Services Engineering roles.*
