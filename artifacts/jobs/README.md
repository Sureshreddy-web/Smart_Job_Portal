# Smart Job Portal

A frontend-only job portal built with **React.js** (no TypeScript), **Bootstrap 5**, **React Router**, and **Axios**. Authentication and applied-jobs persistence are handled entirely in `localStorage` — no backend required.

## Features

- Signup / Login / Logout (data stored in `localStorage`)
- Protected Dashboard route (only accessible after login)
- Browse remote jobs fetched from a public API
- Search jobs by title (client-side filtering)
- Loading spinner + error state for API calls
- Job details page with HTML-rendered description
- **Apply** button saves jobs to `localStorage`, prevents duplicates, shows success message
- Dashboard lists all applied jobs with **Remove** action
- Responsive Bootstrap UI

## Sample API

This app uses the public **Remotive** jobs API (no key required, CORS-enabled):

```
GET https://remotive.com/api/remote-jobs?limit=30
GET https://remotive.com/api/remote-jobs?search=react
```

Response shape (truncated):

```json
{
  "jobs": [
    {
      "id": 12345,
      "title": "Senior React Developer",
      "company_name": "Acme Inc.",
      "company_logo": "https://...",
      "category": "Software Development",
      "job_type": "full_time",
      "candidate_required_location": "Worldwide",
      "salary": "$80k - $120k",
      "publication_date": "2026-04-22T10:00:00",
      "description": "<p>HTML description...</p>",
      "url": "https://remotive.com/..."
    }
  ]
}
```

> Swap to JSONPlaceholder by changing `API_URL` in `src/api/jobs.js` to `https://jsonplaceholder.typicode.com/posts` if you want stub data.

## Folder structure

```
artifacts/jobs/
├── index.html
├── package.json
├── vite.config.ts
└── src/
    ├── main.jsx                  # Entry — loads Bootstrap CSS/JS, renders <App />
    ├── App.jsx                   # Routes + AuthProvider + Navbar
    ├── index.css                 # Custom styles on top of Bootstrap
    ├── api/
    │   └── jobs.js               # Axios calls to Remotive
    ├── context/
    │   └── AuthContext.jsx       # signup / login / logout, localStorage user store
    ├── lib/
    │   └── applications.js       # Applied-jobs CRUD in localStorage
    ├── components/
    │   ├── Navbar.jsx
    │   ├── ProtectedRoute.jsx
    │   ├── Spinner.jsx
    │   └── JobCard.jsx
    └── pages/
        ├── Home.jsx              # Job listings + search
        ├── JobDetails.jsx        # Single job + Apply
        ├── Login.jsx
        ├── Signup.jsx
        └── Dashboard.jsx         # Protected — applied jobs list
```

## Routes

| Path             | Page          | Protected |
|------------------|---------------|-----------|
| `/`              | Home (jobs)   | No        |
| `/jobs/:id`      | Job details   | No        |
| `/login`         | Login         | No        |
| `/signup`        | Signup        | No        |
| `/dashboard`     | Dashboard     | **Yes**   |

## localStorage keys

| Key                      | Purpose                                   |
|--------------------------|-------------------------------------------|
| `jobportal:users`        | Registered users `[{ id, name, email, password }]` |
| `jobportal:token`        | Login session token (base64)              |
| `jobportal:currentUser`  | Currently signed-in user                  |
| `jobportal:appliedJobs`  | Array of applied jobs                     |

## Run inside this Replit workspace

The app is already wired up as the `@workspace/jobs` artifact and runs automatically. View it at the `/jobs/` path of the preview pane.

## Run as a standalone project (outside Replit)

If you want to lift this code into a fresh standalone Vite project:

1. **Create a new Vite + React project**
   ```bash
   npm create vite@latest smart-job-portal -- --template react
   cd smart-job-portal
   ```

2. **Install dependencies**
   ```bash
   npm install bootstrap @popperjs/core axios react-router-dom
   ```

3. **Copy these files** from `artifacts/jobs/src/` into the new project's `src/`:
   - `main.jsx`, `App.jsx`, `index.css`
   - `api/`, `context/`, `lib/`, `components/`, `pages/`

4. **Update path aliases** — this project uses `@/...` imports. Either replace them with relative imports (`./`, `../`) or configure the alias in `vite.config.js`:
   ```js
   import { defineConfig } from 'vite';
   import react from '@vitejs/plugin-react';
   import path from 'path';

   export default defineConfig({
     plugins: [react()],
     resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
   });
   ```

5. **Remove the router basename** in `App.jsx`:
   ```jsx
   <BrowserRouter>
   ```
   (Drop the `basename={...}` prop — that's only needed for Replit's path-based routing.)

6. **Run the dev server**
   ```bash
   npm run dev
   ```

7. Open http://localhost:5173 — sign up, browse jobs, apply, and see them in your dashboard.

## Notes

- This is intentionally a **frontend-only demo** — passwords are stored in plain text in `localStorage`. Do not use this auth scheme in production. Wire it to a real backend (e.g. the Spring Boot or Express API in this repo) before shipping.
- The Remotive API rate-limits anonymous calls; heavy refreshes may temporarily fail.
