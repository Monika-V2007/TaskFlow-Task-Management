# TaskFlow — Task Management Application

A responsive full-stack task manager built with React, Vite, Node.js, Express and SQLite. It includes user registration/login, protected task APIs, per-user authorization, and complete task CRUD.

## Features
- Register and sign in with email/password (bcrypt password hashing and JWT sessions).
- Create, view, update and delete tasks.
- Set task status (To do / In progress / Completed), priority and due date.
- Search tasks and filter by status.
- Dashboard summary counts.
- Each user can access only their own tasks.
- Responsive layout for desktop, tablet and mobile.
- SQLite database is created automatically on first server start.

## Requirements
- Node.js 18 or later
- npm

## Run locally
1. Extract the ZIP and open the project folder in VS Code.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create `.env` by copying `.env.example` and set a private JWT secret:
   ```bash
   copy .env.example .env
   ```
   On macOS/Linux use `cp .env.example .env`.
4. Start frontend and backend:
   ```bash
   npm run dev
   ```
5. Open **http://localhost:5173**. The API runs on **http://localhost:5000**.

The SQLite database is stored at `server/data/taskflow.sqlite` and is created automatically.

## Production build
```bash
npm run build
npm start
```
The Express server serves the generated `dist` folder when it exists. Set `PORT`, `JWT_SECRET`, and `CLIENT_ORIGIN` in the production environment.

## API overview
All request and response bodies are JSON.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create account |
| POST | `/api/auth/login` | Public | Sign in |
| GET | `/api/health` | Public | API health check |
| GET | `/api/tasks` | Bearer token | List signed-in user's tasks |
| POST | `/api/tasks` | Bearer token | Create task |
| PATCH | `/api/tasks/:id` | Bearer token | Update own task |
| DELETE | `/api/tasks/:id` | Bearer token | Delete own task |

### Example task body
```json
{
  "title": "Complete project report",
  "description": "Finish documentation and screenshots",
  "status": "inprogress",
  "priority": "high",
  "due_date": "2026-12-05"
}
```

## Security notes
- Passwords are hashed using bcrypt; plaintext passwords are never stored.
- JWT-protected endpoints require `Authorization: Bearer <token>`.
- Task queries always include the authenticated user's ID to prevent cross-user access.
- Inputs are validated on the API for required title and allowed status/priority values.
- For deployment, use a long random `JWT_SECRET`, HTTPS, secure hosting, and a managed database with backups. Do not commit `.env` or the SQLite database.

## Project structure
```text
taskflow-task-management/
├── server/
│   ├── db.js
│   ├── index.js
│   ├── middleware/auth.js
│   └── routes/
│       ├── auth.js
│       └── tasks.js
├── src/
│   ├── App.jsx
│   ├── api.js
│   ├── main.jsx
│   └── styles.css
├── .env.example
├── index.html
├── package.json
└── vite.config.js
```

## Submission checklist
- [ ] Run `npm install` successfully.
- [ ] Start with `npm run dev`.
- [ ] Register a new account.
- [ ] Create, edit, complete and delete a task.
- [ ] Create a second account and verify its task list is separate.
- [ ] Capture screenshots of login, dashboard, create/edit task and mobile layout.
- [ ] Include this README with the source code when submitting.

## Suggested project description for submission
**TaskFlow** is a full-stack task management web application that helps users organize and track their daily work. It provides secure user authentication, task creation and management, status and priority tracking, due dates, search and filtering, and a responsive dashboard. The React frontend communicates with REST APIs built using Node.js and Express, while SQLite stores user and task data. JWT authentication and user-scoped database queries ensure that users can manage only their own tasks.
