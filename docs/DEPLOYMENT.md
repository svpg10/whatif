# Configuration and deployment

## Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | Unset | Turns on custom questions. Never put it in frontend code. |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Google model used for structured scenario output. |
| `HOST` | `127.0.0.1` | Bind address. Local startup listens on loopback only. |
| `PORT` | `8000` | HTTP port. |
| `APP_ORIGIN` | Localhost origin in development | Exact public HTTPS origin, required in production, no trailing slash. |
| `NODE_ENV` | Unset | Set to `production` for public hosting. |
| `MAX_REQUESTS_PER_IP` | `10` | Custom requests per connection address per hour, per process. |
| `MAX_REQUESTS_PER_HOUR` | `50` | Total custom requests per hour, per process. |

The gateway also allows at most three upstream requests at once. Limits live in memory, reset on restart and are not shared between replicas. Behind a reverse proxy, clients can share the proxy's address bucket, because `X-Forwarded-For` is deliberately not trusted. Failed provider attempts count toward the budget.

## GitHub Pages

Pages serves only the static frontend. The four built-in examples work there, but Pages cannot run `server.cjs` or `/api/scenario`, so custom questions do not.

## Vercel

The project includes Node functions for `/api/scenario` and `/api/status`, an allowlisted frontend build and `vercel.json`. Follow the [Gemini setup guide](GEMINI-SETUP.md) for the exact fields.

For `https://whatif-red.vercel.app`, add **Production** variables `GEMINI_API_KEY`, `APP_ORIGIN=https://whatif-red.vercel.app` and, optionally, `GEMINI_MODEL`, then redeploy. A local `.env` file does not configure Vercel.

`GET /api/status` reports whether a key is present without returning it or calling Google. Only a successful custom question proves the key's permissions and quota. On Vercel, request limits apply per warm function instance, not across all instances.

## Other Node hosts

Use a Node host behind managed HTTPS, and serve the frontend and API from the **same origin**.

1. Check out the repository. There is no build step and nothing to install.
2. Add `GEMINI_API_KEY` through the host's secret manager.
3. Set `NODE_ENV=production`, `APP_ORIGIN=https://your-domain.example` and the host's `PORT`.
4. Set `HOST=0.0.0.0` only if the platform needs a container bind address.
5. Start with `npm start`. Set provider quotas and request limits before exposing the API.
6. Publish an operator contact and the real log-retention details the privacy notice describes.

The bundled server serves only approved public files. Do not swap it for a generic directory server, which could expose `.env` or Git metadata. The custom API is public and rate-limited, but **not authenticated**. For several replicas or wider use, add shared abuse controls.

See [SECURITY.md](../SECURITY.md) for the controls, known limits and incident steps.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Examples work but a custom question does not | Run the Node server, set the key and restart. A static host cannot run the API. |
| "Custom questions are not configured yet" | `GEMINI_API_KEY` is missing from the server environment. |
| "AI service is unavailable" | Check the Google account's model access and quota, then retry. |
| "Custom-question limit reached" | Wait for the hourly window, raise the limits carefully, or use an example. |
| Production startup rejects the configuration | Set `APP_ORIGIN` to the exact HTTPS origin. |
| History is missing | History belongs to one browser profile and origin. Clearing site data removes it. |
| The intro or cursor light is missing | Direct entry, reduced motion, touch mode or a blocked CDN can turn them off. |
| PowerShell blocks `npm` | Use `npm.cmd start` and `npm.cmd test`, or run `node --env-file-if-exists=.env server.cjs`. |
