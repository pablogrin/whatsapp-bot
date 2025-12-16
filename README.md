# WhatsApp Bot

A TypeScript-based WhatsApp bot that processes incoming messages using a simple **rule engine** defined in `rules.yaml`, then performs **actions**.

---

## Features

- Rule-driven automation via `rules.yaml`
- Priority-based rule evaluation
- Extensible actions
- TypeScript codebase (`src/`), with compiled output in `dist/`
- Docker support (`bot.dockerfile`, `compose.yaml`)

---

## Project layout

- `src/` — TypeScript sources
    - `index.ts` — app entrypoint
    - `core.ts` — main runtime orchestration
    - `rules.ts` — rule parsing/evaluation
    - `queue.ts` — background processing / message queueing
    - `logger.ts` — logging helpers
    - `types.ts` — shared types
    - `utils.ts` — utilities
- `rules.yaml` — automation rules (you edit this)
- `auth/` — auth/session data (generated in runtime)
- `dist/` — compiled JS output (generated in runtime)
- `bot.dockerfile` — container build
- `compose.yaml` — Docker Compose setup

---

## Requirements

- Node.js + npm
- Docker + Docker Compose (optionally)

---
## Run
### Run locally

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure rules:
    - Edit `rules.yaml` (see examples below).

3. Run:
   ```bash
   npm run build
   npm start
   ```

> If this is the first time running, you'll need to authenticate a WhatsApp session. The session artifacts are typically stored under `auth/`.

---

### Run with Docker

```
docker compose up --build
```

## Configuration

Rules live in the root `rules.yaml` file.

- `rules`: list of rule objects

- Each rule includes:
    - `name`: human-readable identifier
    - `priority`: number (lower means “earlier”);
    - `when`: matching conditions
    - `actions`: what to do when the rule matches

Check `rules.example.yaml` for examples while considering that:

- INDIVIDUAL_ID is the full number of the individual (including country code without +).
- GROUP_ID is only discoverable by running the app with a test rule, sending a message to the group and reading DEBUG logs.