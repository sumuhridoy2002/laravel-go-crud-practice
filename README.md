<p align="center"><a href="https://laravel.com" target="_blank"><img src="https://raw.githubusercontent.com/laravel/art/master/logo-lockup/5%20SVG/2%20CMYK/1%20Full%20Color/laravel-logolockup-cmyk-red.svg" width="400" alt="Laravel Logo"></a></p>

# Laravel for Go — Practice CRUD

A hands-on Laravel for Go project that grew from the default welcome page into a small, complete application: a **Posts CRUD with cover image uploads**, pagination, a WebGPU-powered landing page, and feature tests.

- **Final build:** December 6, 2026
- **Framework module:** `go.laravel.com v0.2.0` (latest)
- **Stack:** Go · Inertia v3 · React 19 · TypeScript · Tailwind CSS v4 · vgpu (WebGPU)

> Laravel for Go is in beta (pre-1.0), so APIs and configuration may change between releases. The application displays the installed **module** version (`v0.2.0`); the framework's own `laravel.Version` constant currently reports `v0.1.0`, so the homepage shows both.

## Features

- **Posts CRUD** — index, show, create, edit, and delete with resource routes.
- **Cover image uploads** — validated JPG/PNG/GIF/WebP up to 2 MB, stored on the public disk and served from `/storage`.
- **Typed validation** — dedicated request structs, `rule.Image`, `rule.Max`, and Inertia error handling.
- **Pagination** — 9 posts per page with numbered links, range summary, and empty-state handling.
- **Flash messages** — server-flashed toasts for create, update, and delete.
- **Homepage overview** — framework version, build date, stack, what was built, and an expandable line-by-line build log with the actual code snippets.
- **WebGPU terrain** — a procedural dot-field valley with fireflies, plus a CSS dawn-sky fallback for browsers without WebGPU.
- **Feature tests** — real HTTP tests with an isolated database and faked public disk.

## Getting started

Requirements: Go 1.27+, Node.js 22.18+ (or 24.11+), and PostgreSQL.

```shell
npm install
laravel migrate
npm run dev
```

Configure `.env` first (`APP_URL`, `DATABASE_URL`). Then open:

- `http://localhost:8000/` — welcome page with the project overview
- `http://localhost:8000/posts` — Posts CRUD
- `http://localhost:8000/up` — health check (empty 200 response by design)

## Routes

| Method | URI | Name |
| --- | --- | --- |
| GET | `/` | welcome |
| GET | `/posts` | `posts.index` |
| GET | `/posts/create` | `posts.create` |
| POST | `/posts` | `posts.store` |
| GET | `/posts/{post}` | `posts.show` |
| GET | `/posts/{post}/edit` | `posts.edit` |
| PUT/PATCH | `/posts/{post}` | `posts.update` |
| DELETE | `/posts/{post}` | `posts.destroy` |
| GET | `/api/version` | framework and module version JSON |

## Project layout

- `handlers/posts/posts.go` — CRUD handlers, validation structs, view mapping.
- `models/post.go` — `Post` model (`image_path` is nullable).
- `database/migrations/` — `posts` table migration.
- `database/factories/post.go` — test factory.
- `resources/js/pages/Posts/` — Inertia pages: `Index`, `Create`, `Edit`, `Show`.
- `resources/js/components/Pagination.tsx` — shared pagination UI.
- `resources/js/layouts/AppLayout.tsx` — app shell and flash toast.
- `resources/js/pages/Welcome.tsx` — homepage overview.
- `resources/js/welcome/` — WebGPU terrain (`terrain.ts` + `terrain.wgsl`).
- `tests/feature/posts_test.go` — CRUD, upload, pagination, and validation tests.
- `version/version.go` — reads the installed module version from build info.

## Testing and checks

```shell
go test ./...
go vet ./...
npm run types:check
npm run check
npm run build
npm run build:ssr
```

## Version endpoint

`GET /api/version` returns the values of the running build:

```json
{
  "laravel": "0.1.0",
  "module": "v0.2.0"
}
```

`laravel` is the framework's release constant; `module` is the installed `go.laravel.com` dependency version.

## Notes

- This is a practice project: CRUD routes are public. Add authentication and policies before using it in production.
- Uploaded covers live in `storage/app/public/covers` and are served from `/storage/covers/...`.
- Pagination size is the `postsPerPage` constant in `handlers/posts/posts.go`.
- The WebGPU terrain respects `prefers-reduced-motion` and falls back to a CSS sky when WebGPU is unavailable.

## License

Laravel for Go is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).

