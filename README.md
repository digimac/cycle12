# Cycle12

> "You are the interface."

Cycle12 is an org continuity SaaS app. The core idea: **roles outlast members**. When someone leaves, their role — with its tasks, instructions, achievements, and history — persists. The next person steps into a role with full context.

## Features

- **Role lifecycle tracking** — 12-month cycles with visual progress arcs
- **2-party handoff approvals** — outgoing and incoming members both sign off
- **Task & instruction ownership by role, not person** — continuity is baked in
- **7 user role types** — president, president-elect, board chair, board member, committee chair, committee member, member
- **6 org types** — service club, nonprofit board, HOA, professional association, alumni association, sports & recreation club
- **Role templates per org type** — pre-built roles with suggested tasks, add to your org in one click

## Tech Stack

- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui
- **Backend**: Express.js (Node)
- **ORM**: Drizzle (in-memory storage for prototype)
- **Routing**: Wouter (hash-based for static hosting compatibility)
- **Fonts**: DM Sans + DM Serif Display

## Local Development

```bash
npm install
npm run dev
```

App runs at `http://localhost:5000`.

## Production Build

```bash
npm run build
NODE_ENV=production node dist/index.cjs
```

## Deploy to Render

This repo includes a `render.yaml` for one-click Render deployment:

1. Go to [render.com/deploy](https://render.com) → New → Web Service
2. Connect this GitHub repo (`digimac/cycle12`)
3. Render auto-detects `render.yaml` — build and start commands are pre-configured
4. Deploy

The app serves the built React frontend as static files from the Express server — no separate static hosting needed.

## Roadmap

- [ ] Auth + multi-org (login, org creation, member accounts)
- [ ] Real cycle clock (date-driven progress, end-of-cycle reminders)
- [ ] Hardened handoff workflow (email notifications, deadlines, reject/revise)
- [ ] Role instructions editor (living "how I do this job" document)
- [ ] Directives UI (board-level mandates that survive leadership changes)
