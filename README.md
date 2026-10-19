# The Discovery Lagos

The website and member app for **The Discovery Lagos**, a home for young people seeking authentic community, spiritual growth, and supernatural encounters in Christ.

## Features

- **Public site:** Home, About, Events, Worship, Communities, sermons, and a branches map
- **Campaign pages:** Anniversary, Enthronement Sunday, Program Agenda (PDF), and Camp Meeting
- **Camp management:** Registration, camper profiles, check-ins, dorm and room assignments, and feedback
- **Members:** Sign-up and login, profiles, achievements, notifications, and missional community onboarding
- **Admin dashboard:** Events, registrations, sermons, content, communities, users, and newsletter subscribers

## Tech stack

- Vite, TypeScript, and React
- Tailwind CSS with shadcn/ui components
- TanStack Query for data fetching
- Supabase for auth, Postgres, and edge functions

## Getting started

You need Node.js and npm ([install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)).

```sh
# Step 1: Clone the repository.
git clone <YOUR_GIT_URL>

# Step 2: Go to the project folder.
cd thediscoverychurch

# Step 3: Install dependencies.
npm install

# Step 4: Start the development server.
npm run dev
```

### Environment variables

The app reads its Supabase settings from a `.env` file in the project root:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `VITE_SUPABASE_PROJECT_ID`

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run build:dev` | Create a development-mode build |
| `npm run lint` | Run ESLint |
| `npm run preview` | Serve the production build locally |

## Project structure

- `src/pages/`: Route pages
- `src/components/`: Reusable components, grouped by feature
- `src/contexts/`: Auth, branch, and theme state
- `src/integrations/supabase/`: Supabase client and generated types
- `supabase/migrations/`: Database migrations
- `supabase/functions/`: Supabase edge functions
- `public/`: Static files, including the app icons

## Deployment

Build with `npm run build` and host the `dist/` folder on any static host.
