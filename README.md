# ProprioConnect - Multi-Tenant Property Management System

**ProprioConnect** is a modern, enterprise-ready Property Management System tailored for Owners, Property Managers, and Tenants with multi-tenancy isolation, hierarchical asset modeling (Properties ➔ Buildings ➔ Units), lease lifecycle tracking, automated rent schedules, simulated Stripe payments, maintenance workflows, background scheduled jobs, and analytics reporting.

---

## 🏗 Architecture Diagram

```mermaid
graph TD
    subgraph Client ["Client Applications (React + Vite + Tailwind + Shadcn)"]
        UI_Owner["Owner Dashboard & Analytics"]
        UI_Manager["Property Manager Operations"]
        UI_Tenant["Tenant Resident Portal"]
        UI_Auth["Auth, RBAC & Org Switcher"]
    end

    subgraph API_Gateway ["Backend REST API (NestJS + URI Versioning v1)"]
        JWT_Auth["JWT & Passport Authentication"]
        Org_Guard["Organization Isolation & RBAC Guard"]
        Swagger["OpenAPI / Swagger (/docs)"]
    end

    subgraph Modules ["Backend Business Domain Modules"]
        AuthMod["Auth & OAuth (Google Ready)"]
        OrgMod["Organizations & Memberships"]
        PropMod["Properties, Buildings & Units"]
        TenantMod["Tenant Profiles, Assignments & Leases"]
        PaymentMod["Rent Schedules & Stripe Simulation"]
        MaintMod["Maintenance Workflow & Notes"]
        ReportMod["Analytics & Reporting Engine"]
        NotifMod["In-App & Email Notifications"]
    end

    subgraph Background ["Background Processing (@nestjs/schedule)"]
        Cron_Rent["Monthly Rent Generation"]
        Cron_Remind["Rent Due & Expiry Reminders"]
        Cron_Retry["Notification Retry Queue"]
    end

    subgraph Database ["MongoDB Atlas Database Engine"]
        DB_Users[("users")]
        DB_Orgs[("organizations")]
        DB_Props[("properties")]
        DB_Bldgs[("buildings")]
        DB_Units[("units")]
        DB_Leases[("leases & unitassignments")]
        DB_Rent[("rentschedules & payments")]
        DB_Maint[("maintenances")]
        DB_Notif[("notifications")]
    end

    Client --> API_Gateway
    API_Gateway --> Org_Guard
    Org_Guard --> Modules
    Background --> Modules
    Modules --> Database
```

---

## 🚀 Features Matrix

### 1. Authentication & Multi-Tenancy
- **User Authentication**:
  - Email/password signup with role assignment
  - JWT Login & Logout with access and refresh tokens
  - Password reset with email verification tokens
  - **Google OAuth**: Strategy and endpoints (`/api/v1/auth/google`, `/api/v1/auth/google/callback`, plus simulated instant OAuth demo login)
- **Organizations (Multi-Tenancy)**:
  - Create organizations with unique slug
  - Manage organization members with role assignments
  - Active organization switching across tenant sessions
- **Role-Based Access Control (RBAC)**:
  - **Owner**: Full portfolio governance, property addition, financial reports
  - **Property Manager**: Building/unit operations, maintenance ticket dispatch, lease handling
  - **Tenant**: Assigned unit overview, rent payments, service requests, emergency contacts

### 2. Property Management Hierarchy
- **Properties**: Create property, edit details, soft archive property
- **Buildings**: Add buildings to property, floor configuration, building descriptions
- **Units**: Create units, status lifecycle (`Vacant`, `Occupied`, `Maintenance`), rent amounts, floor and dimension details

### 3. Tenant Management
- **Tenant Profiles**: Personal information, contact numbers, bio notes, designated emergency contacts
- **Tenant ↔ Unit Assignment**: Assign tenant to vacant unit, move tenant between units, historical assignment log
- **Lease Management**: Start & end dates, contracted monthly rent, security deposits, lease statuses (`Active`, `Pending`, `Expired`, `Terminated`), document upload/attachment

### 4. Rent & Payments
- **Rent Schedule**: Monthly rent generation, due dates, statuses (`Pending`, `Paid`, `Overdue`)
- **Payments**: Record manual payments (Cash, Check, Bank Transfer, Card), transaction ledger, outstanding balance calculation
- **Payment Integration**:
  - **Stripe Test Mode / Simulation**: One-click simulated checkout session
  - **Payment Webhook**: Immediate status transition to `PAID` with receipt email and notification trigger

### 5. Maintenance Workflow
- **Maintenance Requests**: Category selection, priority levels (`Low`, `Medium`, `High`, `Urgent`), description, photo attachments
- **Request Pipeline**: `Open` ➔ `Assigned` ➔ `In Progress` ➔ `Completed`
- **Assignment**: Assign responsible property manager
- **Internal Notes**: Real-time operational staff notes thread
- **Completion Timestamp**: Automatic recorded completion date and time

### 6. Notifications & Background Workers
- **Notification Types**: Rent due, Payment received, Maintenance update, Lease expiry
- **Channels**: In-app notification center (bell dropdown with unread badge), Email notifications
- **Background Processing**:
  - Scheduled daily cron for monthly rent generation and due date reminders
  - Automatic retry queue for failed email notifications

### 7. Dashboard & Reporting
- **Owner Dashboard**: Total active properties, portfolio occupancy rate, monthly rent roll, outstanding balance, unit distribution chart
- **Manager Dashboard**: Open maintenance work queue, upcoming lease renewals (next 60 days), overdue rent invoices
- **Reports**:
  - Rent Collection Report (billed vs collected vs overdue over time)
  - Occupancy Report (breakdown per property)
  - Maintenance Summary Report (category breakdown and turnaround counts)

### 8. Backend Engineering
- **REST API**: Clean versioned API (`/api/v1/...`) with pagination, filtering, and sorting
- **Database**: MongoDB Mongoose with indexed schemas and relational references
- **Infrastructure**: Multi-stage `Dockerfile`, `docker-compose.yml`, environment configuration
- **Documentation**: OpenAPI / Swagger UI at `http://localhost:3000/docs`

---

## 🔑 Pre-Seeded Test Credentials

The database has been seeded with realistic demo data. All accounts use password: `Password123!`

| Role | Name | Email | Password |
| :--- | :--- | :--- | :--- |
| **Owner** | Elena Rostova | `owner@proprio.com` | `Password123!` |
| **Property Manager** | Marcus Vance | `manager1@proprio.com` | `Password123!` |
| **Property Manager** | Sarah Jenkins | `manager2@proprio.com` | `Password123!` |
| **Tenant** (Unit 101) | David Miller | `tenant1@proprio.com` | `Password123!` |
| **Tenant** (Unit 102) | Sophia Chen | `tenant2@proprio.com` | `Password123!` |
| **Tenant** (Studio S-101) | Liam Johnson | `tenant3@proprio.com` | `Password123!` |
| **Tenant** (Unit S-201) | Amara Patel | `tenant4@proprio.com` | `Password123!` |

*(You can also click the 1-click Quick Login demo buttons on the Sign In page!)*

---

## ⚡ Quickstart Guide

### Option 1: Running with Local Node & npm

#### 1. Backend Setup
```bash
cd backend
npm install
npm run build
# Start backend server
npm run start:dev
```
- API Base URL: `http://localhost:3000/api/v1`
- Swagger Documentation: `http://localhost:3000/docs`

#### 2. Frontend Setup
```bash
# In the project root:
npm install
npm run dev
```
- Web Application: `http://localhost:5173`

#### 3. Database Re-seeding (Optional)
```bash
cd backend
npm run db:seed
```

---

### Option 2: Running with Docker Compose

```bash
docker compose up --build
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:3000/api/v1`
- Swagger Documentation: `http://localhost:3000/docs`
