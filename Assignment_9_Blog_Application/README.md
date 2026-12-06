# Assignment 9: Blog Application

A React blog application with create, edit, delete, and search features.

## Run locally

Install dependencies:

```bash
npm install
```

Start the JSON Server API in one terminal:

```bash
npm run api
```

Start the Vite app in another terminal:

```bash
npm run dev
```

The local API uses `db.json` at `http://localhost:3001/blogs`.

## Deploy to Vercel

The deployed app uses Vercel API routes and Supabase for persistent blog data.

1. Create a Supabase project.
2. In the Supabase SQL Editor, run the contents of [`supabase/schema.sql`](./supabase/schema.sql).
3. Import this repository into Vercel.
4. Set the project **Root Directory** to `Assignment_9_Blog_Application`. Vercel should detect Vite automatically; use `npm run build` and `dist` if prompted.
5. In **Project Settings → Environment Variables**, add:
   - `SUPABASE_URL`: the project URL from Supabase.
   - `SUPABASE_SERVICE_ROLE_KEY`: the Supabase secret key (`sb_secret_...`) or legacy `service_role` JWT.
6. Redeploy the Vercel project.

The frontend calls `/api/blogs` on the same Vercel deployment, so no `VITE_BLOG_API_URL` setting is needed in Vercel. Keep the Supabase secret key server-side: do not rename it to a `VITE_` variable or expose it in browser code.

The API is available at `/api/blogs`. The JSON Server and `db.json` are for local development only.
