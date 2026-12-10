# Last Seat

Last Seat helps fill appointments that open up after a last-minute cancellation. A customer sees the available time and can claim the spot in one tap.

[Live demo](https://last-seat-wine.vercel.app) · [Built with Supabase](https://supabase.com/) for the [Supabase Launchweek Hackathon](https://builderbase.com/event/supabase-launchweek-hackathon)

Supabase Postgres prevents double bookings by allowing only one successful claim per slot opening. Supabase Auth protects the staff view. Availability updates automatically across browsers, with a three-second refresh fallback.

## What works today

The demo shows a fictional haircut appointment at 5:30 PM. Claiming the spot updates the shared availability in Supabase.

## Supabase integration

An atomic Postgres update allows only one successful claim per opening. The customer page subscribes to Realtime updates and refreshes availability every three seconds as a fallback. The operator can reopen the slot from `/operator`.

We tested two simultaneous claims against the deployed Supabase database and confirmed that exactly one succeeded. The customer card labels whether an availability change came from Realtime or the automatic refresh.

Apply the SQL migrations in `supabase/migrations/` to a dedicated Supabase project. Copy `.env.example` to `.env.local` and fill in the project URL and publishable key. Use those same public values for the Vercel deployment.

Create a demo operator in Supabase Authentication and add its user ID through the SQL Editor:

```sql
insert into last_seat_private.operators (user_id)
values ('<operator user UUID>');
```

Sign in at `/operator` to reopen a claimed slot. Keep operator credentials private. For the demo, open the customer page in two separate browser sessions, claim the slot in one, and watch the other switch to **Already taken**. Use **Open this spot** to make it available again.

## Run locally

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Run `npm run lint` and `npm run build` to check the project.

## Project structure

- `app/page.tsx` contains the slot card and Supabase claim flow.
- `app/layout.tsx` defines the document layout and metadata.
- `app/globals.css` contains the mobile-first styles.
- `supabase/migrations/` contains the database schema and atomic claim function.

The app uses Next.js and TypeScript and is deployed on Vercel.
