# pnkt-web

The web app of **pnkt**, a small kanban board in a warm, Basecamp-like style, with a
Catppuccin dark theme. Vue 3 + TypeScript + Vite. It talks to
[pnkt-api](https://github.com/ocricci/pnkt-api) under `/api`.

Everything the app does is listed in [FEATURES.md](FEATURES.md).

## Run it with Docker

Clone `pnkt-api` next to this repository, then from here:

```sh
docker compose up --build   # then open http://localhost:8080
```

The API keeps its SQLite database (and a generated app key) in the `pnkt-data` volume.

## Develop

Start pnkt-api on port 8000 (`laravel dev` in its folder); Vite forwards `/api` to it.

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Type-Check, Compile and Minify for Production

```sh
npm run build
```

### Run Unit Tests with [Vitest](https://vitest.dev/)

```sh
npm run test:unit
```

### Lint with [ESLint](https://eslint.org/)

```sh
npm run lint
```
