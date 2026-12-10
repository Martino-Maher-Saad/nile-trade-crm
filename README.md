<div align="center">
  <img src="src/core/assests/images/logo2.png" alt="Nile Trade CRM Logo" width="120" />
  <h1>Nile Trade CRM</h1>
  <p>
    <strong>Internal CRM &amp; Operations Management System</strong> for <em>Nile For Trade &amp; Technology</em> (Agricultural &amp; Grain Processing Machinery).<br />
    Built with <strong>React 19, Vite, Material UI (RTL), TanStack Query, and Supabase</strong>.
  </p>

  <h2>
    🚀 <a href="https://nile-trade-crm.vercel.app/">Try Live Demo Now</a>
  </h2>
</div>

> [!IMPORTANT]
> ### 🔐 Quick Demo Account
> * **Live URL:** https://nile-trade-crm.vercel.app/
> * **Email:** `test@gmail.com`
> * **Password:** `mms12345`
> * **Role:** `Sales`

---

## 📖 Overview — What Does This Project Do?

**Nile Trade CRM** is a full-stack internal business platform designed to manage daily sales, maintenance, spare parts, and customer complaint workflows for an agricultural machinery company.

Instead of scattered spreadsheets, the system centralizes customer requests, factory/organization records, employee follow-ups, and daily work logs into one role-based web application:

- **End-to-End Request Lifecycle:** Track every incoming request (`Sales`, `Maintenance`, `Spare Parts`, `Complaints`) from creation through custom pipeline stages until closure, with an immutable audit trail of stage changes and request updates.
- **Lead & Organization Separation:** Phone-based lead identification (`leads`) decoupled from `organizations` so technicians and engineers working with multiple factories can be tracked cleanly without duplicating phone numbers.
- **Fast Arabic Search & Server-Side Performance:** Powered by PostgreSQL B-Tree indexes, `pg_trgm` fuzzy Arabic text normalization (`normalize_arabic`), and **TanStack Query** smart caching to minimize server requests and bandwidth.
- **Daily Productivity Tracking:** Employees log time-slotted daily activity reports with automatic hourly point calculation, while managers monitor team output.
- **Database-Level Security:** Protected by **Supabase Auth**, **Row-Level Security (`RLS`)** checking active employee status, and **PL/pgSQL `SECURITY DEFINER` RPCs**.

---

## 📸 Screenshots

> Place your screenshots inside `docs/screenshots/` with the names below:

|                Login                 |            Requests Management             |
| :----------------------------------: | :----------------------------------------: |
| ![Login](docs/screenshots/login.png) | ![Requests](docs/screenshots/requests.png) |

|                Request Details & History                 |           Organizations & Duplicate Check            |
| :------------------------------------------------------: | :--------------------------------------------------: |
| ![Request Details](docs/screenshots/request-details.png) | ![Organizations](docs/screenshots/organizations.png) |

|                    Daily Reports                     |             Settings & Lookups             |
| :--------------------------------------------------: | :----------------------------------------: |
| ![Daily Reports](docs/screenshots/daily-reports.png) | ![Settings](docs/screenshots/settings.png) |

---

## ✨ Core Features & Role Access

| Role                 | Access Scope                                                                                        |
| :------------------- | :-------------------------------------------------------------------------------------------------- |
| **Admin / Director** | Full access to Requests, Organizations, Daily Reports (view/edit/protected delete), and Settings    |
| **Sales Manager**    | View all company requests, bulk transfer/clone requests, manage team pipeline, submit Daily Reports |
| **Sales**            | View & manage assigned requests, global company lookup by phone/lead/org, submit Daily Reports      |

### Key Modules

1. **Requests (`/requests`):** Server-side paginated & sorted MUI X DataGrid, cascading filters (Type → Stage, Governorate → Center, Organization, Assignee), Topbar global search, smart request creation (`create_request_with_lead` RPC), side drawer with two-column Details & Stage History (`update_request_and_log` RPC), and bulk Transfer/Clone/Delete for managers.
2. **Organizations (`/organizations`):** Paginated directory with duplicate-prevention workflow (select Governorate & Center first, view live similar organizations while typing, confirm if high similarity is detected) and one-click jump to organization requests.
3. **Daily Reports (`/daily-reports`):** Card-based timeline per day with time slots (`from`–`to`), activity types, automatic hourly points (rounded to 1 decimal), one-report-per-day enforcement, and multi-step delete confirmation for admins.
4. **Settings (`/settings`):** Admin/Director panel to add and edit lookup tables (`governorates`, `centers`, `request_types`, `request_stages`, `report_activity_types`) with instant cache refresh.

---

## 🛠️ Tech Stack

- **Frontend:** React 19, Vite 8, React Router v7
- **UI & Styling:** Material UI v9, MUI X DataGrid v9, `stylis-plugin-rtl`, Cairo & Inter fonts
- **State & Caching:** TanStack Query v5 (`@tanstack/react-query`)
- **Backend & Database:** Supabase (PostgreSQL, Auth, RLS, PL/pgSQL RPCs, `pg_trgm`)
- **Hosting:** Vercel

---

## 🗂️ Project Structure

```text
src/
├── app/                     # AppRouter, ProtectedRoute, routePermissions
├── core/                    # Theme, i18n, Supabase client, QueryClient, Arabic normalizer
├── shared/                  # Layout, Topbar, AppDrawer, StatusChip, shared lookups
└── features/
    ├── auth/                # LoginPage, AuthContext, auth DataSource/Mapper/Repo
    ├── requests/            # Requests DataSource/Mapper/Repo, hooks, DataGrid & modals
    ├── organizations/       # Organizations DataSource/Mapper/Repo, duplicate-check dialog
    ├── daily-reports/       # Daily reports cards, time-slot editor, hooks
    └── settings/            # Lookups manager & employees placeholder
```

---

## 🚀 Local Setup & Installation

### Prerequisites

- **Node.js** (v18 or higher) & **npm**
- A **Supabase** project with the CRM schema, RLS policies, and RPC functions configured

### Steps

1. **Clone the repository:**

   ```bash
   git clone https://github.com/Martino-Maher-Saad/nile-trade-crm.git
   cd nile-trade-crm
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Set up environment variables:**
   Create a `.env` file in the root directory and add your Supabase credentials:

   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Start the development server:**

   ```bash
   npm run dev
   ```

   Open the local URL shown in your terminal (usually `http://localhost:5173`).

5. **Build for production:**
   ```bash
   npm run build
   ```
