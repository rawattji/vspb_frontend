# VectorShift Pipeline Builder

A node-based workflow editor for building pipelines. Drag nodes from the library, connect them, and submit to validate. Built with React Flow and Tailwind.

## Setup

Grab the env file and point it at your backend:

```bash
cp .env.example .env
```

Edit `.env` and set `REACT_APP_API_URL` if your backend runs somewhere other than `http://localhost:8000`. Then:

```bash
npm install or yarn install
npm start   or yarn start
```

App runs at [http://localhost:3000](http://localhost:3000). Make sure the backend is up so the Submit button works.

## Scripts

| Command | What it does |
|---------|--------------|
| `npm start` | Dev server with hot reload |
| `npm run build` | Production build into `build/` |
| `npm test` | Runs tests in watch mode |

## Project structure

- `src/components/` — UI (canvas, nodes, edges, sidebars)
- `src/config/` — Node definitions, types, edge styles
- `src/store/` — Zustand store for nodes and edges
- `src/utils/` — Graph helpers, variable parsing, clipboard

## Links

- [Create React App docs](https://facebook.github.io/create-react-app/docs/getting-started)
- [React docs](https://reactjs.org/)

## Netlify deployment

This repo can be deployed as its own Netlify site using `netlify.toml`.

Set this environment variable in Netlify before deploying:

- `REACT_APP_API_URL=https://your-backend-site.netlify.app`

Build settings:

- Base directory: leave empty if this repo only contains the frontend files
- Build command: `npm run build`
- Publish directory: `build`
