# Architecture

A small stack with separate jobs: plain browser JavaScript, a Node HTTP server, and Google's Gemini API for writing custom scenarios.

```mermaid
flowchart TD
    UI[Browser UI] --> CHOICE{Scenario source}
    CHOICE -->|Built-in| PRESETS[Local preset data]
    CHOICE -->|Custom question| API[POST /api/scenario]
    API --> CHECK[Validate input and enforce limits]
    CHECK --> GEMINI[Google Gemini API]
    GEMINI --> SCHEMA[Validate structured response]
    PRESETS --> ENGINE[Deterministic browser engine]
    SCHEMA --> ENGINE
    ENGINE --> VIEW[Metrics, timelines and comparison]
    VIEW --> STORE[Browser-local history]
    VIEW --> EXPORT[Text export]
```

The API key stays on the server. A custom request sends only the question to Google, never the saved history or the browser label. There is no database, no accounts and no sync between devices.

## User flow

```mermaid
flowchart LR
    Q[Describe a decision] --> A[Review assumptions]
    A --> T[Explore three timelines]
    T --> S[Simulate]
    S --> P[Set priorities]
    P --> V[Compare and export]
    V --> H[Save or resume locally]
```

## Files

```text
index.html                  App shell and hash routes
landing.html                Standalone cinematic intro
privacy.html                Privacy notice
ai-disclaimer.html          Simulation limits
server.cjs                  Allowlisted static server and Gemini gateway
api/                        Vercel functions for /api/scenario and /api/status
lib/scenario-schema.cjs     Structured-output schema and shared validator
lib/vercel-handler.cjs      Shared request handler for Vercel
scripts/build-vercel.cjs    Copies only public files into public/ for Vercel
js/
  app.js                    Routing and navigation
  app-ui.js                 Step bar, cursor light and its masking
  presets.js                Scenario definitions and state helpers
  home.js                   Decision entry and example selection
  analysis.js               Assumptions page
  engine.js                 Deterministic calculations
  multiverse.js             Timeline view: today to day 90 from simulated data
  simulate.js               Simulation dashboard
  charts.js                 Canvas line and radar charts
  compare.js                Priority scoring and export
  history.js                Local saving and restoring
  intro.js                  Semiconductor futures intro
css/
  styles.css                Original cinematic design system (hash-locked)
  app-ui.css                App layout, component edges and timeline styles
  legal.css                 Privacy and disclaimer pages
assets/                     Logos, illustrations and audio
tests/                      Node tests with mocked Google responses
```

## Protected files

`tests/landing.test.cjs` checks SHA-256 hashes of the intro media and `css/styles.css`. `tests/intro-printing.sha256` locks the intro's card-rendering code, from `function buildDOM()` to `function finishIntro()`. A deliberate change to either one must update its hash in the same commit.
