# Frontend README — Mini CRM for Sales Teams

This README guides you through building the **Frontend** for the Mini CRM project from scratch, using **Next.js (React)**. Follow each step to implement authentication, data fetching, and UI for Leads and Opportunities.

---

## 1. Prerequisites

- **Node.js** v16+ and **npm** or **yarn**
- **Git** installed
- Backend API running locally (see backend README)

---

## 2. Project Setup

1. **Initialize repository**:
   ```bash
   mkdir mini-crm-frontend && cd mini-crm-frontend
   git init
   ```
2. **Initialize Next.js app**:
   ```bash
   npx create-next-app@latest .
   # Choose JavaScript, no Tailwind (optional CSS later)
   ```
3. **Install dependencies**:
   ```bash
   npm install axios react-table jwt-decode
   # or yarn add axios react-table jwt-decode
   ```
   - **axios**: HTTP client
   - **react-table**: table rendering
   - **jwt-decode**: parse JWT for role checks

4. **Project structure**:
   ```text
   mini-crm-frontend/
   ├── app/                  # or pages/ if using Pages Router
   │   ├── layout.js         # common UI (header/nav)
   │   ├── page.js           # home or redirect to /login
   │   ├── login/            # /login page
   │   │   └── page.js
   │   ├── leads/            # /leads page
   │   │   └── page.js
   │   ├── opportunities/    # /opportunities page
   │   │   └── page.js
   │   └── admin/            # /admin page (optional)
   ├── components/           # reusable components
   │   ├── AuthProvider.js
   │   ├── PrivateRoute.js   # for Pages Router
   │   ├── LeadForm.js
   │   ├── LeadTable.js
   │   ├── OppTable.js
   │   └── Spinner.js
   ├── lib/
   │   ├── api.js            # axios instance with interceptors
   │   └── auth.js           # login, logout, token storage
   ├── public/
   ├── styles/
   ├── .env.local.example
   ├── package.json
   └── README.md             # this file
   ```

---

## 3. Environment Variables

Copy `.env.local.example` to `.env.local`:
```ini
NEXT_PUBLIC_API_URL=http://localhost:4000/api
NEXT_PUBLIC_JWT_STORAGE=localStorage  # or memory
```

---

## 4. Authentication Flow

1. **Login Page** (`/login/page.js`):
   - Form fields: **email**, **password**.
   - On submit: POST to `${API_URL}/auth/login`.
   - On success: store JWT in `localStorage` (or memory), store user info (id, role).
   - Redirect to `/leads`.

2. **AuthProvider** (`components/AuthProvider.js`):
   - React context providing `user`, `token`, `login()`, `logout()`.
   - On load: read token from storage, decode user, validate expiry.

3. **PrivateRoute** (Pages Router) or client-side redirect (App Router):
   - Wrap pages to ensure `user` exists; otherwise, redirect to `/login`.

---

## 5. Data Fetching & API Integration

1. **Axios instance** (`lib/api.js`):
   ```js
   import axios from 'axios';
   const api = axios.create({ baseURL: process.env.NEXT_PUBLIC_API_URL });
   api.interceptors.request.use(config => {
     const token = localStorage.getItem('token');
     if (token) config.headers.Authorization = `Bearer ${token}`;
     return config;
   });
   export default api;
   ```

2. **Auth utilities** (`lib/auth.js`):
   ```js
   import jwtDecode from 'jwt-decode';
   export function login(token) { localStorage.setItem('token', token); }
   export function logout() { localStorage.removeItem('token'); }
   export function getUser() {
     const token = localStorage.getItem('token');
     return token ? jwtDecode(token) : null;
   }
   ```

---

## 6. UI Pages & Components

### 6.1 Login Page (`app/login/page.js`)
- Render `email` and `password` inputs.
- On submit: call `api.post('/auth/login')`; on success, `login(token)` then redirect.
- Show errors.

### 6.2 Leads Page (`app/leads/page.js`)
- **LeadTable**: uses `react-table` to display columns: Name, Email, Phone, Status, Actions.
- **LeadForm**: modal or inline form to Add/Edit.
- **Convert** button on each row: calls `api.post('/leads/:id/convert')` then refresh list.
- **Delete/Edit**: calls respective endpoints then refresh.
- On mount, fetch leads: `api.get('/leads')`.

### 6.3 Opportunities Page (`app/opportunities/page.js`)
- **OppTable**: columns: Title, Value, Stage, Link to Lead.
- **StageSelector**: dropdown to change stage; calls `api.patch('/opportunities/:id', { stage })`.
- Fetch on mount: `api.get('/opportunities')`.

### 6.4 Header & Nav (`app/layout.js`)
- Show links to `/leads` and `/opportunities`, display user name & role.
- Logout button: calls `logout()` then redirect to `/login`.

### 6.5 Optional Admin Page (`app/admin/page.js`)
- List users, add user form (`role`, `email`, `name`, `password`).
- Calls `/auth/signup`.

---

## 7. Styling

- Use **global CSS** in `styles/globals.css` or a CSS framework (optional).
- Keep UI minimal: focus on functionality over design.

---

## 8. Running the Application

```bash
cd mini-crm-frontend
npm install
npm run dev
# App available at http://localhost:3000
```

Ensure the backend is running on `http://localhost:4000`.

---

## 9. Testing the Flow

1. **Login** as `rep@example.com`/`Passw0rd!`.
2. Navigate to **Leads**: add a new lead, edit and delete.
3. **Convert** a lead to opportunity.
4. Go to **Opportunities**: update stage.
5. **Logout** and repeat as `manager@example.com` to see all.

---

## 10. Evaluation Criteria
| Area                              | Max Points |
|-----------------------------------|-----------:|
| Login Flow & Auth Storage         |         10 |
| Leads Page: Table + CRUD UI       |         20 |
| Convert Workflow UI               |         10 |
| Opportunities Page: Table + Stage |         15 |
| API Integration & Error Handling  |         15 |
| Code Structure & Readability      |         10 |
| Bonus Features (Admin/Dashboard)  |         10 |
| **Total**                         |       **100** |

---

*End of frontend README.*

