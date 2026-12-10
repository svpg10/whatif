# WhatIf

**A decision simulator: describe one choice, follow three possible timelines, and compare the trade-offs.**

Start from a built-in example or ask your own question. WhatIf lays out who is affected, offers three strategies, lets you change the assumptions, and ranks the outcomes against what matters to you.

[![Checks](https://github.com/svpg10/whatif/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/svpg10/whatif/actions/workflows/checks.yml)
![Node.js 22.9 or newer](https://img.shields.io/badge/Node.js-%E2%89%A522.9-43853d)
![No npm dependencies](https://img.shields.io/badge/npm_dependencies-0-38e1ff)

> **Not a forecast.** AI writes custom scenarios; explicit equations run the simulation. The results are illustrative models for thinking through trade-offs, not predictions, probabilities or professional advice.

![WhatIf decision workspace](docs/images/workspace.png)

## Contents

- [Why it exists](#why-it-exists)
- [What you can do](#what-you-can-do)
- [Quick start](#quick-start)
- [How the results stay honest](#how-the-results-stay-honest)
- [Project structure](#project-structure)
- [Status and limits](#status-and-limits)
- [Contributing](#contributing)
- [License](#license)

## Why it exists

Big decisions are usually argued from a single imagined future. WhatIf makes you look at three, side by side, with every assumption written down and adjustable, so the disagreement is about the inputs and not about the gut feeling.

## What you can do

| Page | What it answers |
|---|---|
| Home | What decision am I exploring? Type your own or pick one of four examples. |
| Assumptions | Who is affected, what is at stake, and which variables drive the result? |
| Timelines | How do the three strategies move from today to day 90? |
| Simulation | What happens to each metric over 90 days, for one timeline or all three? |
| Compare | Which timeline wins once I weight cost, risk, speed and impact? Export a plain-text summary. |
| History | What did I explore before? Reload any decision with its exact settings. |
| How it works / About the model | How the steps fit together and how every score is calculated. |

## Quick start

You need [Node.js](https://nodejs.org) 22.9 or later. There is nothing to install.

```bash
git clone https://github.com/svpg10/whatif.git
cd whatif
npm start          # open http://localhost:8000
```

The four built-in examples work straight away. To ask your own questions, copy `.env.example` to `.env`, add your Google Gemini key to `GEMINI_API_KEY`, and restart.

| Command | What it does |
|---|---|
| `npm start` | Runs the local server and the Gemini gateway on port 8000 |
| `npm test` | Runs the tests with Google's responses mocked, so no quota is spent |

On Windows PowerShell, use `npm.cmd start` if `npm` is blocked.

## How the results stay honest

- Built-in examples use explicit, readable heuristics in [`js/engine.js`](js/engine.js). They are teaching models, not calibrated forecasts.
- Custom questions get AI-written strategies and baseline scores; the same deterministic engine then applies your controls. Same inputs, same result.
- The ranking formula is published: a weighted average of four scores using your priority weights.
- The Gemini key stays on the server. A custom request sends only the question, never your history.
- GitHub Actions runs the full test suite on every push and pull request.

The full method is in [`docs/MODEL.md`](docs/MODEL.md).

## Project structure

```
index.html        app shell and hash routes
js/               one module per page, plus the engine, charts and intro
css/              cinematic design system and app styles
server.cjs        allowlisted static server and Gemini gateway
api/              Vercel functions for the same gateway
lib/              scenario schema and shared request handler
tests/            Node tests with mocked Google responses
docs/             model, architecture, deployment and setup guides
```

Built with plain JavaScript, Canvas and SVG, GSAP for the intro, and Node's built-in HTTP server. No framework, no database, no tracking.

More detail: [architecture](docs/ARCHITECTURE.md), [deployment and configuration](docs/DEPLOYMENT.md), [Gemini on Vercel](docs/GEMINI-SETUP.md), [security](SECURITY.md).

## Status and limits

- The models are illustrative. Trajectories cover day 0 to day 90 even when a real rollout would take years.
- History is saved only in this browser, up to 50 decisions. Clearing site data removes it.
- The custom-question API is rate-limited but not authenticated, and its limits reset when the server restarts.
- GitHub Pages can host the built-in examples only; custom questions need the Node server or Vercel.
- The intro uses GSAP and fonts from public CDNs; if they are blocked, the app opens without the intro.

## Contributing

Bug reports and clearer wording are the most useful contributions. See [CONTRIBUTING.md](CONTRIBUTING.md), then run `npm test` before opening a pull request.

## License

All rights reserved. This repository does not grant an open-source licence. Read the [privacy notice](privacy.html) and [simulation disclaimer](ai-disclaimer.html) before using custom questions.

Made by [SVPG](https://github.com/svpg10).
