# CareConnect

CareConnect is an accessible community-support web app for older adults, family members, volunteers and administrators. It includes a React/Vite frontend, an Express API, Supabase Auth/PostgreSQL support, a local browser demo, Leaflet/OpenStreetMap, GPS assistance, English/Kannada controls, medicine reminders and an in-app SOS workflow.

## Requirements

- Node.js 20 or newer and npm
- A Supabase project for shared accounts and database-backed operation (optional for the local demo)

## Run in VS Code

1. Open this folder in VS Code.
2. In the integrated terminal, install packages:

   ```sh
   npm install
   ```

3. Copy `.env.example` to `.env`.
4. To use Supabase, paste your project URL and **anon/public** key into the `VITE_` and server variables in `.env`. Never use a Supabase service-role key in the browser or this project.
5. In Supabase, open **SQL Editor**, paste and run [`supabase/schema.sql`](supabase/schema.sql).
6. Start the frontend and API:

   ```sh
   npm run dev
   ```

7. Open <http://localhost:5173>.

The Express health endpoint is at <http://localhost:3001/api/health>. `npm run build` makes a production frontend bundle, and `npm run server` starts the API separately.

## Publish a public website with GitHub Pages

The repository includes a GitHub Actions workflow that builds and publishes the Vite website when changes are pushed to `main`.

1. Push to `main` or run the **Deploy CareConnect to GitHub Pages** workflow from the Actions tab. It attempts to enable Pages automatically; if repository settings block that, open **Settings → Pages** and select **GitHub Actions** as the build and deployment source.
2. To enable shared Supabase accounts/data, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under **Settings → Secrets and variables → Actions → New repository secret**. Never add a service-role key.
3. Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL Editor and add the GitHub Pages URL to Supabase Authentication → URL Configuration → Site URL and Redirect URLs.

The public URL is <https://vanichakrasaali01-coder.github.io/care-connect/>. Without the Supabase secrets, it runs in local demo mode and each browser has separate data. The Express API is not part of this static Pages deployment; the frontend uses Supabase directly.

## Publish a public website with Vercel

1. Push this project to a GitHub repository you control, then import that repository in Vercel.
2. Select **Vite** (or use the detected settings): build command `npm run build`, output directory `dist`.
3. In the Vercel project settings, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` using values from your Supabase project's API settings. Never add a service-role key.
4. In Supabase, run [`supabase/schema.sql`](supabase/schema.sql), then add the Vercel domain to Authentication → URL Configuration → Site URL and Redirect URLs.
5. Redeploy. Vercel will provide a public `https://<project-name>.vercel.app` URL that works from anywhere.

The public Vercel site uses Supabase directly for shared accounts and data. Without those frontend environment variables, it runs in local demo mode, where each browser has separate data. The Express API is separate from this static Vite deployment; deploy it as a separate Node service only if you need its API endpoints.

## Supabase setup

In the Supabase project:

1. Enable **Email** under Authentication → Providers.
2. For local testing, add `http://localhost:5173` to Authentication → URL Configuration → Redirect URLs. Disable email confirmation only for a private development project if you want immediate sign-in.
3. Run the SQL schema. It creates the application tables, auth profile trigger, family invite functions and Row Level Security policies.
4. Register your first administrator as a normal user, then promote that account from the SQL Editor. Replace the email before running:

   ```sql
   update public.users set role = 'admin', verified = true
   where email = 'admin@example.com';
   ```

   Admin role is deliberately not selectable in production sign-up.
5. If you want live dashboard updates, enable Supabase Realtime for `assistance_requests`, `medicine_reminders`, `notifications`, `sos_alerts`, `family_members`, `users`, `volunteers` and `feedback` in the dashboard's Database → Publications settings.

### Environment variables

| Variable | Used by | Purpose |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Browser | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Browser | Supabase publishable/anon key; protected by RLS |
| `SUPABASE_URL` | Express | Same project URL |
| `SUPABASE_ANON_KEY` | Express | Same publishable/anon key; requests use the caller's access token |
| `PORT` | Express | API port; defaults to `3001` |
| `CORS_ORIGINS` | Express | Comma-separated allowed browser origins for deployment |

No service-role key or plaintext password is stored by the application.

## Demo mode and limitations

Without Supabase variables, the app offers a clearly marked local demo. Profiles and test activity persist in that browser's local storage; the demo does not authenticate real accounts or share data with another device. Registration never saves the entered password in demo mode. Use demo accounts to explore each role, and create volunteers from the admin demo account to test verification.

The prototype SOS feature creates in-app alerts for linked family members and administrators; nearby verified volunteers can see alerts covered by the database's 25 km location policy. It **does not call emergency services or send SMS/email**. Configure a separate, trusted emergency/contact service before relying on real-world emergency workflows.

GPS requires user permission and a secure context (HTTPS in production; localhost is secure for development). If GPS is denied, enter a nearby neighbourhood for assistance requests; the app geocodes it to an approximate map location. Manual request locations and optional map-area searches are sent to OpenStreetMap's public Nominatim geocoder, so avoid entering an exact home address. The map uses OpenStreetMap tiles. Browser medicine notifications require permission and the app page to remain open; an in-app reminder is the fallback.

Speech input depends on browser Web Speech API support. Use the visible assistance buttons if speech recognition is unavailable. Kannada voice recognition varies by browser/device.

## Application structure

```text
src/
  App.jsx          Role dashboards, workflows, demo storage and Supabase client
  main.jsx         React entry point and Leaflet styles
  styles.css       Responsive UI and accessibility styling
server/
  index.js         Express health and authenticated nearby-request endpoints
supabase/
  schema.sql       Tables, constraints, auth trigger, helper functions and RLS
```

Request priority is a transparent rule-based label: SOS is critical, urgent hospital help is high, medicine is medium, and groceries/other help is normal. It is not machine learning. Exact request locations are made available only to the requester, linked family, administrators and verified available volunteers within 25 km.

## Useful commands

```sh
npm run dev       # Vite + Express
npm run dev:web   # Frontend only
npm run server    # Express only
npm run build     # Production frontend build
npm run preview   # Preview the production build
npm run check     # Check Express server syntax
```
