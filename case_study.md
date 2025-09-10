Case Study: CRM for Sales Teams
 
1) Business Problem
Sales reps currently manage leads in spreadsheets. Managers don’t know how many leads are being worked on.
We need a basic CRM where:
•	Sales reps can add/update their leads and convert them into opportunities.
•	Managers can see all data (team view).
•	Admin exists for future but can be skipped in MVP.
 
2) Objectives (for interns)
Core (must-do within 2 days):
•	Implement auth & RBAC (JWT + roles).
•	CRUD operations for Leads.
•	CRUD operations for Opportunities.
•	Convert a Lead → Opportunity.
•	Role filtering: Rep sees own data, Manager sees all.
•	Simple frontend UI with tables and forms.
Bonus (if time allows):
•	Dashboard counts (Leads by status, Opportunities by stage).
•	Admin role + user management.
•	Deployment (Vercel + MongoDB Atlas).
 
3) Roles & Permissions (Simplified)
•	Sales Rep: Can create/edit/delete their own leads; convert them into opportunities; see their own data only.
•	Sales Manager: Can see all leads/opportunities; can update stages.
•	Admin (bonus): Manage users and roles.
 
4) Tech Stack
•	Frontend: Next.js (React 18, JavaScript) with basic forms and tables.
•	Backend: Node.js (Express).
•	Auth: JWT
•	Database: MongoDB (Atlas/local) or JSON file (simpler fallback).
 
5) Data Model
Users
{
  "id": "u123",
  "name": "Alice",
  "email": "alice@acme.com",
  "password": "...",
  "role": "rep"   // rep | manager | admin
}
Leads
{
  "id": "l001",
  "name": "Bob Buyer",
  "email": "bob@buyer.com",
  "phone": "9999999999",
  "status": "New",   // New | Contacted | Qualified
  "ownerId": "u123"
}
Opportunities
{
  "id": "o001",
  "title": "Bob Buyer – First Deal",
  "value": 5000,
  "stage": "Discovery",   // Discovery | Proposal | Won | Lost
  "ownerId": "u123",
  "leadId": "l001"
}
 
6) Core Workflows
1.	Auth: Login/Signup → JWT → attach role in token.
2.	Lead CRUD: Reps manage their own leads; Managers see all.
3.	Convert Lead → Opportunity: Creates new opportunity, updates lead status to Qualified.
4.	Opportunity CRUD: Update stage/value.
 
7) Frontend Screens
Must-have (core):
•	Login Page → JWT login.
•	Leads Page:
o	Table of leads.
o	Add/Edit/Delete form.
o	Convert button → creates an opportunity.
•	Opportunities Page:
o	Table of opportunities.
o	Update stage dropdown.
Optional (bonus):
•	Admin Page → Manage users.
•	Dashboard Strip → Counts of Leads by status, Opps by stage.
 
8) Success Criteria
✅ Reps can login and see only their leads/opps.
✅ Managers can login and see all data.
✅ Leads CRUD works.
✅ Convert Lead → Opportunity works.
✅ Opportunities can be updated by stage.
✅ Frontend forms/tables working end-to-end.


