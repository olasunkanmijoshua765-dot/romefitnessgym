# ROME FITNESS GYM

Run locally with `npm start`, then open `http://localhost:3000`.

This is a dependency-free Node full-stack foundation: `server.js` serves the routes and API, persists application data in `data.json`, hashes passwords using Node's `scrypt`, and keeps signed-in session tokens in HTTP-only cookies. The seeded demo member is configurable with environment variables and is deliberately a normal member, not an administrator.

## Routes

- `/`, `/register`, `/login`
- `/dashboard`, `/dashboard/workouts`, `/dashboard/attendance`, `/dashboard/membership`, `/dashboard/schedule`, `/dashboard/profile`, `/dashboard/notifications`
- `/admin/login`, `/admin/dashboard`, `/admin/dashboard/members` and management route shells

Use `.env.example` as the production configuration reference. Replace both initial credentials and `SESSION_SECRET` before deployment, use HTTPS, and replace the JSON store/session map with a managed database/session store for multi-instance production hosting.
