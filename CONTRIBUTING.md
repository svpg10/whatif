# Contributing to WhatIf

Thanks for helping. Bug reports, clearer wording and fixes to the models are the most useful contributions.

## Before you open a pull request

1. Run `npm test`. GitHub Actions runs it again on every push and pull request.
2. Keep each commit to one change, with a short sentence as the message.
3. Do not commit `.env` or any key. Use `.env.example` for new settings.

## Code changes

- No build step and no npm dependencies. Plain JavaScript modules on `window.WhatIf`.
- Model changes go in `js/engine.js`. Add a test in `tests/app.test.cjs` for any new slider or score.
- Server or API changes need a test in `tests/server.test.cjs`, with Google's response mocked.
- App styling goes in `css/app-ui.css`. `css/styles.css` and the intro rendering code are hash-locked: if you change them on purpose, update the hash in `tests/landing.test.cjs` or `tests/intro-printing.sha256` in the same commit.

## Ground rules

- Results are illustrative. Copy must not call them predictions or forecasts.
- Plain words in the interface: no hype, no emoji labels.
- No tracking and no personal data. History stays in the user's browser.
- Never put a real question or key in a public issue.
