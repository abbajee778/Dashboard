# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Deployment (Vercel)

The app is configured to deploy on Vercel (`vercel.json`): the Vite build is served from `dist/`, `api/track.js` runs as a serverless function, and `public/tracker.js` is served at `/tracker.js`.

1. Apply `supabase/schema.sql` in the Supabase SQL editor (tables, RLS, and policies).
2. Link the project: `vercel link`.
3. Set these environment variables in the Vercel project:
   - `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` — used by the dashboard client.
   - `SUPABASE_SERVICE_ROLE_KEY` — used only by `api/track.js` (never expose it to the browser).
4. Deploy: `vercel --prod`.

To verify a real tracking flow: create a site in the dashboard, copy the snippet, add it to a test page, open that page, then confirm the view appears on the dashboard.
