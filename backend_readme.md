# Backend README — Mini CRM for Sales Teams

This README guides you through building the **Backend** for the Mini CRM project from scratch, using **Node.js + Express** with a simple **db.json** file for persistence. Follow each step to implement authentication, RBAC, and CRUD operations for Leads and Opportunities.

> Case study reference: fileciteturn0file0

---

## 1. Prerequisites

- **Node.js** v16+ and **npm** or **yarn**
- **Git** installed
- (Optional) **MongoDB** if you choose to switch from JSON to a database

---

## 2. Project Setup

1. **Initialize repository**:
   ```bash
   mkdir mini-crm-backend && cd mini-crm-backend
   git init
   ```

2. **Install dependencies**:
   ```bash
   npm init -y
   npm install express bcrypt jsonwebtoken uuid fs-extra cors dotenv
   npm install --save-dev nodemon
   ```
   - **express**: web framework
   - **bcrypt**: password hashing
   - **jsonwebtoken**: JWT auth
   - **uuid**: unique IDs for records
   - **fs-extra**: file read/write for db.json
   - **cors**: Cross-Origin Resource Sharing
   - **dotenv**: environment variables
   - **nodemon**: auto-reload during development

3. **Project structure**:
   ```text
   mini-crm-backend/
   ├── data/
   │   └── db.json            # JSON data store
   ├── src/
   │   ├── controllers/      # request handlers
   │   ├── middleware/       # auth and role checks
   │   ├── routes/           # Express route definitions
   │   ├── utils/            # helpers (read/write JSON)
   │   └── server.js         # Express app entry
   ├── .env.example          # environment variables template
   ├── .gitignore            # ignore node_modules, .env
   ├── package.json
   └── README.md             # this file
   ```

4. **Create `.env` file** by copying `.env.example`:
   ```bash
   cp .env.example .env
   ```

### `.env.example` content
```ini
PORT=4000
JWT_SECRET=your_jwt_secret_here
DB_FILE=./data/db.json
```  

---

## 3. Database Initialization (`data/db.json`)

Create `data/db.json` with initial seed data:
```json
{
  "users": [
    {
      "id": "u1",
      "name": "Admin User",
      "email": "admin@example.com",
      "passwordHash": "<bcrypt-hash-of-Passw0rd!>",
      "role": "admin"
    },
    {
      "id": "u2",
      "name": "Manager User",
      "email": "manager@example.com",
      "passwordHash": "<bcrypt-hash-of-Passw0rd!>",
      "role": "manager"
    },
    {
      "id": "u3",
      "name": "Sales Rep",
      "email": "rep@example.com",
      "passwordHash": "<bcrypt-hash-of-Passw0rd!>",
      "role": "rep"
    }
  ],
  "leads": [],
  "opportunities": []
}
```
- Use `bcrypt.hashSync('Passw0rd!', 10)` in a Node REPL to generate passwordHash values.

---

## 4. Utility Functions

In `src/utils/json-store.js`, implement read/write helpers:
```js
import fs from 'fs-extra';
import path from 'path';
const filePath = path.resolve(process.env.DB_FILE);

export async function readDB() {
  return fs.readJson(filePath);
}
export async function writeDB(data) {
  await fs.writeJson(filePath, data, { spaces: 2 });
}
```

---

## 5. Middleware

### 5.1 Authentication (`src/middleware/auth.js`)
```js
import jwt from 'jsonwebtoken';
export function authenticate(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') && auth.slice(7);
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}
```

### 5.2 Role & Ownership (`src/middleware/roles.js`)
```js
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    next();
  };
}

export function allowOwnerOrRoles(modelName, idParam = 'id') {
  // Fetch record, compare ownerId to req.user.id, or allow roles
  return async (req, res, next) => {
    const { [idParam]: recId } = req.params;
    const db = await readDB();
    const rec = db[modelName].find(r => r.id === recId);
    if (!rec) return res.status(404).json({ error: 'Not found' });
    if (req.user.role === 'admin' || req.user.role === 'manager' || rec.ownerId === req.user.id) {
      next();
    } else {
      res.status(403).json({ error: 'Forbidden' });
    }
  };
}
```

---

## 6. Controllers

Implement handlers in `src/controllers/`:

- **authController.js**: `signup`, `login` (create user in JSON; hash password; issue JWT)
- **leadController.js**: `listLeads`, `createLead`, `updateLead`, `deleteLead`, `convertLead`
- **opportunityController.js**: `listOpps`, `updateOpp`

Each uses `readDB()`/`writeDB()` and `uuid.v4()` for IDs.

---

## 7. Routes

Define Express routes in `src/routes/` and mount in `server.js`:
```js
import express from 'express';
import cors from 'cors';
import { authenticate } from './middleware/auth.js';
import { requireRole, allowOwnerOrRoles } from './middleware/roles.js';
import * as authCtrl from './controllers/authController.js';
import * as leadCtrl from './controllers/leadController.js';
import * as oppCtrl from './controllers/opportunityController.js';

const app = express();
app.use(cors(), express.json());

// Auth
app.post('/api/auth/signup', authCtrl.signup);
app.post('/api/auth/login', authCtrl.login);

// Leads (protected)
app.use('/api/leads', authenticate);
app.get('/api/leads', leadCtrl.listLeads);
app.post('/api/leads', leadCtrl.createLead);
app.patch('/api/leads/:id', allowOwnerOrRoles('leads'), leadCtrl.updateLead);
app.delete('/api/leads/:id', allowOwnerOrRoles('leads'), leadCtrl.deleteLead);
app.post('/api/leads/:id/convert', allowOwnerOrRoles('leads'), leadCtrl.convertLead);

// Opportunities
app.use('/api/opportunities', authenticate);
app.get('/api/opportunities', oppCtrl.listOpps);
app.patch('/api/opportunities/:id', allowOwnerOrRoles('opportunities'), oppCtrl.updateOpp);

export default app;
```

---

## 8. Server Entry (`src/server.js`)
```js
import app from './routes.js';
import dotenv from 'dotenv';
dotenv.config();

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
```

In `package.json`, set scripts:
```json
"scripts": {
  "dev": "nodemon src/server.js",
  "start": "node src/server.js"
}
```

---

## 9. Testing & Seed Users

1. **Run server**: `npm run dev`
2. **Test endpoints** with Postman or curl using seed credentials:
   - `admin@example.com` / `Passw0rd!`
   - `manager@example.com` / `Passw0rd!`
   - `rep@example.com` / `Passw0rd!`

Example curl (login):
```bash
token=$(curl -s -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"rep@example.com","password":"Passw0rd!"}' | jq -r .token)
echo $token
```

---

## 10. Evaluation Criteria
| Area                     | Max Points |
|--------------------------|-----------:|
| Auth & RBAC              |         25 |
| Leads CRUD               |         20 |
| Convert Lead → Opppty    |         10 |
| Opportunities CRUD       |         15 |
| Data Persistence (db.json)|       10 |
| Error Handling & Validation|      10 |
| Code Quality & Docs      |         10 |
| **Total**                |       **100** |

---

*End of backend README.*

