# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Deployment (Vercel + Supabase, browser-based)

The app is configured to deploy on Vercel (`vercel.json`): the Vite build is served from `dist/`, `api/track.js` runs as a serverless function, and `public/tracker.js` is served at `/tracker.js`.

### 1. Supabase (SQL editor)

- If the tables do **not** exist yet, run the full `supabase/schema.sql`.
- If the tables already exist, run `supabase/rls_policies.sql` (adds the RLS policies, safe to re-run).

### 2. Vercel (web dashboard)

- Import the `dashboard/` folder as a new project (Vite framework is auto-detected via `vercel.json`).
- In **Project → Settings → Environment Variables**, add for all environments:
  - `VITE_SUPABASE_URL` — dashboard client (build-time).
  - `VITE_SUPABASE_ANON_KEY` — dashboard client (build-time).
  - `SUPABASE_SERVICE_ROLE_KEY` — only used by `api/track.js`; never expose it to the browser.
- Deploy the production branch (**Deployments → Deploy**, or push to `main`).

### 3. Verify a real tracking flow

- Open the deployed dashboard and create a site via **Add Site**.
- Copy the tracking snippet it generates and add it to a test page (any HTML page).
- Open that test page, then refresh the dashboard — the site should show a Today/This Week/This Month count.
- Optional endpoint check from a browser console:

```js
fetch('https://<your-app>.vercel.app/api/track', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    site_id: '<site-uuid-from-the-snippet>',
    url: 'https://example.com/',
    pathname: '/',
    referrer: null,
    visitor_id: 'v_test_1'
  })
});
```

The response should be `{"success":true,"message":"View recorded"}` and the count should tick up.
