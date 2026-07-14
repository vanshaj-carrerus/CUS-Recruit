# CUS Recruit Chrome Extension

Manifest V3 side-panel extension for sourcing and managing candidates. Built with React + Tailwind CSS.

## Load in Chrome

1. `npm install` then `npm run build` in this folder
2. Open `chrome://extensions`
3. Enable **Developer mode**
4. **Load unpacked** → select the `dist` folder

For local development with HMR: `npm run dev`, then load the generated `dist` / CRXJS output folder.

## Features

- **Side panel** UI (opens from the toolbar action)
- **Live candidates** via `GET/POST/PATCH /api/candidates` (cookie session)
- **Two-way auto sync**
  - Web add/update → content script notifies extension → side panel refreshes
  - Extension edit/add → API write + page event → dashboard boards refresh
- **Auto-login sync** via the portal’s httpOnly `cus_session` cookie
- **Candidate directory** with workspace selector, search, and status pills
- **Candidate profile** with editable fields deferred-saved to the API

## Portal URLs

- Production: https://cus-recruit.vercel.app
- Local: http://localhost:3000

Log in on the portal (or open `/dashboard`) — the extension syncs automatically and loads live candidate data.

## Project structure

```
cus-recruit-extension/
├── manifest.config.ts
├── src/
│   ├── background/service-worker.ts
│   ├── content/auth-bridge.ts
│   ├── data/mockCandidates.ts
│   ├── lib/
│   └── sidepanel/          # React UI
├── public/icons/
└── dist/                   # load this in Chrome after build
```
