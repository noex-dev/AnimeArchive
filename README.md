# AnimeArchive

A self-hosted archive for anime, movies and OVAs — a Dockerized full stack with an
Angular frontend, a Kotlin/Spring Boot API and PostgreSQL.

The app is **read-only for everyone**; signing in with the single admin account
unlocks creating, editing and deleting entries.

## Features

- **Catalog** grouped by type (Anime / Movie / OVA) and year, with per-year and overall
  numbering kept gap-free automatically.
- **10-point ratings** shown as 5 stars with half-star precision.
- **Status tracking** (Finished / Ongoing / Announced / Cancelled / Unknown) with an
  optional free-text note.
- **Browse page** with sorting, operator filters (≥ / ≤ / =), AND/OR combining and
  optional fuzzy search across all types.
- **Backup & restore** — download the full dataset as JSON and re-import it.
- **Single-user auth** via JWT; profile with display name and uploadable avatar.
- **Image proxy** for external cover art (SSRF-guarded), which removes third-party
  cookie warnings.

## Tech stack

| Layer    | Technology |
|----------|------------|
| Frontend | Angular 20 + Angular Material (dark theme), served by nginx |
| Backend  | Spring Boot 3.5 + Kotlin, REST API, JWT auth |
| Database | PostgreSQL 17, schema managed by Flyway |
| Runtime  | Docker Compose |

## Quick start

```bash
cp .env.example .env                       # set passwords and JWT_SECRET first!
cp data/data.example.json data/data.json   # starting catalog (edit or replace as you like)
docker compose up --build -d
# → http://localhost:8080
```

On the **first start with an empty database**, the backend seeds all titles from
`data/data.json`. That file uses the **same JSON format as backup/restore**
(`/api/export`), so there is a single format throughout. Seeding is idempotent — if the
table is not empty, nothing happens. `data/data.json` is git-ignored, so your own catalog
stays out of the repository; only `data/data.example.json` is tracked.

## Configuration

All settings are read from `.env` (see `.env.example`):

| Variable | Description |
|----------|-------------|
| `DB_NAME`, `DB_USER`, `DB_PASSWORD` | PostgreSQL credentials |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | the single account allowed to modify data |
| `JWT_SECRET` | signing secret (≥ 32 chars, e.g. `openssl rand -base64 48`) |
| `HTTP_PORT` | port the frontend (incl. `/api` proxy) is exposed on (default `8080`) |

## Development (Nix)

```bash
nix develop            # JDK 21, Kotlin, Gradle, Node 22, Angular CLI, psql, jq
docker compose up db   # database only
cd backend  && gradle bootRun
cd frontend && npm install && npm start   # http://localhost:4200, /api proxied to :8080
```

## API

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/entries` | – | all entries (flat list) |
| GET | `/api/entries/{id}` | – | a single entry |
| POST | `/api/entries` | JWT | create an entry |
| PUT | `/api/entries/{id}` | JWT | update an entry |
| DELETE | `/api/entries/{id}` | JWT | delete an entry |
| POST | `/api/auth/login` | – | `{username, password}` → `{token}` |
| GET | `/api/export` | – | full backup (nested JSON) |
| POST | `/api/restore` | JWT | replace the entire dataset from a backup |
| GET | `/api/profile` | – | display name + avatar |
| PUT | `/api/profile` | JWT | update the profile |
| GET | `/api/image?url=` | – | SSRF-guarded proxy for external cover images |

## Deployment

The stack listens on HTTP only (`HTTP_PORT`, default `8080`). TLS and the public domain are
handled by a reverse proxy (e.g. Caddy + Cloudflared) in front of the stack.

Pushing to `main` triggers the GitHub Actions workflow, which builds the backend and
frontend images and publishes them to the GitHub Container Registry as
`ghcr.io/<owner>/<repo>-backend` and `…-frontend`.

## Project structure

```
backend/    Spring Boot + Kotlin (Gradle)
frontend/   Angular + Angular Material
data/       data.json — seed in the current backend/backup format
.github/    CI workflow (build & push container images)
```
