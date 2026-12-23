# Free demo hosting with Render and Neon

This project can be deployed as a small demo using Render's free Docker web
service and Neon Free Postgres. The app uses PostgreSQL in the hosted
environment, so the ephemeral filesystem on the free Render service does not
hold student accounts or planner data. Local development can continue using
SQLite.

## Free-plan limits to expect

- Render's free web service sleeps after 15 minutes without a request. Its
  first request after sleeping can take about a minute to load.
- Render's free web service has no persistent disk. Do not use local SQLite or
  local file uploads on the hosted service.
- Neon Free currently includes 100 compute hours per project each month, 1 GB
  database storage, and 5 GB of monthly public network transfer. Database
  compute sleeps after five minutes of inactivity. If a limit is reached,
  database work can pause until the allowance resets.
- These free tiers are suitable for a learning demo, not a service that needs
  production uptime, automatic backups, or guaranteed availability.

## Setup outline

You do not need Docker installed on your laptop for this setup. Render builds
the Dockerfile from the GitHub repository.

1. Create a Neon project and copy its PostgreSQL connection string. Keep it
   private; it includes database credentials.
2. Generate a production Laravel key with `php artisan key:generate --show`.
   Keep the printed key private too.
3. Push the project, including `Dockerfile` and `render.yaml`, to GitHub. Never
   add `.env`, the Neon connection string, or the application key to Git.
4. In Render, create a Blueprint from the GitHub repository and select the
   free plan. Render reads `render.yaml` and asks for `APP_KEY` and `DB_URL`.
5. Paste the generated key into `APP_KEY` and Neon’s connection string into
   `DB_URL`. Leave `DB_CONNECTION` as `pgsql`. The Blueprint also sets
   `APP_TIMEZONE` to `Africa/Lagos` so date-based planner features use Nigerian
   local time.
6. Wait for Render to build and start the service. The container runs Laravel
   migrations during startup. Open the generated `onrender.com` URL and create
   a hosted demo account; local accounts and SQLite records are not copied.

## Why these files are present

- `Dockerfile` packages PHP, NGINX, Composer, Node, the frontend build, and
  Laravel dependencies for Render.
- `.dockerignore` keeps local secrets, development dependencies, and generated
  files out of the build context.
- `render.yaml` selects Render's free web service and declares secret values
  as prompts rather than storing them in source.
- `config/app.php` uses Render's assigned HTTPS URL when `APP_URL` is not set.
