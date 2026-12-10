# How the numbers are made

WhatIf separates two jobs. **AI writes a custom scenario. Explicit equations run the simulation.** The results are illustrative decision-support models, not predictions, probabilities or professional advice.

## Built-in scenarios

| Scenario | Decision being explored |
| --- | --- |
| The Strait Closes | India's response to a 30-day oil-chokepoint disruption |
| 500 Chargers | Expanding a city's EV charging network |
| The 4-Day Week | Changing a company's working schedule |
| No Cars Downtown | Restricting cars in a city centre |

They run in the browser and need no API key.

## What the numbers mean

- **Built-in scenarios** use explicit teaching heuristics in [`js/engine.js`](../js/engine.js). They are not calibrated economic, transport or workforce forecasts.
- **Custom scenarios** start from AI-generated baseline scores. The engine then applies fixed adjustments for resources, uncertainty and implementation pace.
- **Trajectories** show illustrative movement from day 0 to day 90. A scenario with a multi-year horizon does not claim to finish within 90 days.
- **Rankings** use four higher-is-better indices: cost efficiency, safety, delivery speed and impact. They depend on both the assumptions and your priorities.

## Ranking formula

```text
Overall score = sum(dimension score × priority weight) / sum(priority weights)
```

A zero weight leaves that dimension out. If all four weights are zero, the app uses equal weights.

The same scenario with the same controls always gives the same result. Generating a new AI scenario for the same question can give different baseline content.

## Writing a good custom question

Say **who is deciding, what changes, and the goal**. For example:

> What if our chip design team adopted a chiplet architecture to reduce redesign time while keeping the packaging budget fixed?

Missing context becomes explicit generated assumptions, which you can review and change before comparing. Do not put credentials or sensitive personal information into a question.
