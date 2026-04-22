# Entropy Hunt — Frontend

React + TypeScript + Vite frontend for the Entropy Hunt swarm coordination system.

## Stack

- React 18
- TypeScript 5
- Vite 5
- React Router 6

## Pages

| Route | Page | Description |
|-------|------|-------------|
| `/` | Landing | Mission overview, architecture diagram, quickstart |
| `/console` | Console | Interactive mission control with grid, drones, events |
| `/live` | Live | Real-time SSE telemetry dashboard |

## Dev

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Backend Connection

The Live page connects to `http://127.0.0.1:8765/stream` via SSE.
Run the backend to see live data:

```bash
# In the main entropyhunt repo
python3 scripts/serve_live_runtime.py --port 8765
```

## Deploy

```bash
vercel --prod
```

## License

Apache-2.0 + MIT
