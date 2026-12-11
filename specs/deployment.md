# Deployment

## Pull requests
- CI runs `just build`.
- Vercel deploys a preview of the webapp and links it on the PR. Previews use the production API and database, so a PR
  that changes the API only works in its preview once it's merged.
- Each side builds only when its own folder changes. Vercel skips a build when `ui/` hasn't changed since its last
  successful deployment (`ui/vercel.json`), and Render ignores changes outside `api/` (`render.yaml`, `buildFilter`). A
  change to `render.yaml` always deploys the API.

## Merging to `main`
- Render deploys the API once CI passes on `main` (`render.yaml`, `autoDeployTrigger: checksPass`). It runs the
  migrations on start, because the free plan has no pre-deploy step.
- Vercel deploys the webapp to production.

## Settings outside the repo
- Render: `GROQ_API_KEY` and `SENTRY_DSN`. `DATABASE_URL` comes from the Render database.
- Vercel: `API_URL`, the API's Render URL, for Production and Preview.
- Secrets never go in the repo. Locally they live in `.env`, which git ignores.

## Debugging production
- Errors: the Sentry project that `SENTRY_DSN` points to. The Sentry MCP server finds it after you sign in. Each event
  carries `environment` and `release`, which is the deployed commit.
- API logs: the API service in Render's dashboard.
- Check whether `main` changed the failing code since the release in the event: `git log <release>..origin/main -- <file>`.

## Free plan limits
- The API sleeps after 15 minutes idle. The first request after that takes about a minute.
- Render's free Postgres expires 30 days after creation. Recreate it from `render.yaml`. Its data is demo data.
- Conversations live in memory, so a deploy or a restart starts them over.

## Rollback
Redeploy the previous deploy from Render's dashboard, and promote the previous deployment in Vercel's.
