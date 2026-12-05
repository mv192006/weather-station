# Weather Station System (Node.js + Express)

Register weather stations, log sensor readings, and view a live dashboard with
24-hour summaries and alerts (extreme heat, strong wind, heavy rain, low pressure).

## Run locally
```bash
npm install
npm start        # http://localhost:3000
```
Eight demo stations with 24 hours of readings are created on first run.

## Routes
| Method | Path | Purpose |
|---|---|---|
| GET | `/` | dashboard: latest reading per station |
| GET | `/stations?q=` | list and search stations |
| GET/POST | `/stations/new`, `/stations` | add station form (validated) |
| GET | `/stations/:id` | detail, 24h stats, recent readings |
| POST | `/stations/:id/delete` | delete station |
| GET/POST | `/readings/new`, `/readings` | log a reading (validated) |
| GET | `/api/stations`, `/api/stations/:id/readings`, `/api/stations/:id/summary` | JSON |
| POST | `/api/readings` | sensor upload, needs header `x-api-key` |

## Middleware
`requestLogger`, `securityHeaders`, `rateLimit` (60 req/min on `/api`), `apiKey`
(only on `POST /api/readings`), plus built-in `urlencoded`, `json`, `static`.

## Sensor example
```bash
curl -X POST http://localhost:3000/api/readings \
  -H "x-api-key: demo-key" -H "Content-Type: application/json" \
  -d '{"stationId":"nsk","temperature":29.5,"humidity":52,"pressure":1011,"windSpeed":10,"rainfall":0}'
```

## Deploy on Render
1. Push to GitHub. 2. New > Web Service > pick the repo.
3. Build `npm install`, Start `npm start`.
4. Environment: `NODE_ENV=production`, `API_KEY=<your secret>` (the default `demo-key` is for local use only).
Free hosts reset the JSON file on redeploy; use MongoDB/PostgreSQL for permanent data.
