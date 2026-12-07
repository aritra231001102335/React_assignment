# Assignment 13 — Redux Toolkit Student Attendance

A standalone React + Vite classroom dashboard. Redux Toolkit keeps student records, attendance, class/date/subject selection, report filters, and the low-attendance threshold in a centralized store.

## Run locally

```powershell
npm install
npm run dev
```

Run checks and create a production build:

```powershell
npm test
npm run lint
npm run build
```

## Features

- Student roster CRUD with search and department, semester, and section filters.
- Date/class/subject attendance entry with Present (`P`), Absent (`A`), Internship (`PL`), and Official Engagement (`E`).
- Student + date + subject records are upserted, so repeated marking updates rather than duplicates.
- Attendance overview, weekly chart, daily roster, and monthly reports.
- Configurable low-attendance threshold and CSV export.
- Async sample-roster loading and simulated asynchronous attendance saving.
- Redux middleware and local browser persistence for students, attendance, and preferences.

The app starts with sample classroom activity so the dashboard and report views are populated. Data is saved in the current browser only; this project does not connect to a production API.

## Deploy to Vercel

This folder is an independent Vercel project within the repository:

1. Import the Git repository into Vercel.
2. Set **Root Directory** to `Assignment_13_Attendance`.
3. Use **Build Command** `npm run build` and **Output Directory** `dist`.
4. Deploy. A `vercel.json` is included for consistent static hosting.
