# Design

## Design Intent

AI Time Garden should feel like a pocket-sized growth journal: calm, tactile, and quietly smart. The user is likely opening it at night or after school, tired but reflective, under soft indoor light. The app should invite a short record, then return a small sense of clarity.

## Platform Mode

Mobile-first web app with an iOS-native premium feeling. It should be buildable as a PWA and later adaptable to a real mobile app.

## Color Strategy

Restrained product palette with one deep blue primary and one warm growth accent. Avoid AI-purple, beige wellness monoculture, and rainbow gamification.

```css
:root {
  --bg: oklch(1.000 0.000 0);
  --surface: oklch(0.970 0.006 230);
  --surface-soft: oklch(0.945 0.012 210);
  --ink: oklch(0.205 0.026 245);
  --muted: oklch(0.485 0.035 240);
  --primary: oklch(0.450 0.086 230);
  --primary-soft: oklch(0.900 0.035 230);
  --accent: oklch(0.690 0.120 78);
  --accent-soft: oklch(0.925 0.050 82);
  --success: oklch(0.610 0.115 150);
  --warning: oklch(0.735 0.130 72);
  --danger: oklch(0.610 0.150 25);
}
```

## Typography

Use a single clean sans stack: `system-ui`, `-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, sans-serif. Chinese text should feel natural and readable. Avoid decorative display fonts; personality comes from layout, category icons, and growth visuals.

## Layout

Primary screen width targets 390px mobile, with responsive desktop framing for demo use. Keep the main app centered in a phone-like viewport on desktop. Use a bottom tab bar for Home, Record, Garden, and Report.

The first screen should not be a dashboard. It should show today's garden state, one clear action to record a day, and a small warm insight. Secondary information appears lower, not all above the fold.

## Core Screens

1. Today Garden: visual growth state, today's nutrient mix, and primary record action.
2. Record Entry: short natural-language input, optional category hints, and gentle examples.
3. AI Nutrient Analysis: parsed activities, nutrient categories, and one editable suggestion.
4. Growth Calendar: weekly/monthly garden view showing balanced days and category traces.
5. Weekly Reflection: concise report, strengths, imbalance, and one next-step suggestion.

## Growth Model

Today's flower has five stages: empty soil, seed, sprout, young stem, and bloom. The stage depends on both activity count and nutrient diversity, so users are encouraged to live and record a balanced day rather than simply add more tasks.

Each nutrient changes a different part of the flower:

- Learning strengthens the main stem and flower center.
- Creation adds petals and subtle petal texture.
- Service adds outward leaves.
- Movement strengthens roots and stem weight.
- Companionship adds small buds or surrounding leaves.
- Rest makes the flower open more softly.
- Reflection adds dew, light dots, or ring-like texture.

Long term, each day becomes one small flower in the growth calendar.

## Components

- Garden visual: code-native SVG/canvas/CSS illustration, not a stock image.
- Nutrient chip: color + icon + label, never color alone.
- Entry card: plain, touch-friendly, no nested-card clutter.
- Suggestion sheet: calm bottom-sheet style, not modal-first.
- Category timeline: compact list with activity, category, and optional time.
- Report panel: short insight blocks; avoid fake charts unless the data earns them.

## Motion

Motion should show growth and state changes. Use soft plant bloom, nutrient fill, and sheet transitions. Most transitions should be 150-250ms. Respect reduced motion with instant or crossfade alternatives.

## Copy Voice

Use first-person-friendly Chinese. Avoid fake motivational slogans. Examples:

- "今天有哪些时间，值得被好好记下来？"
- "这段时间更像是创造养分。"
- "明天可以给休息留一个更完整的位置。"

## Implementation Notes

Build as a mobile-first web app. Prefer React/Vite if no existing app framework is present. Use local state first; an AI analysis layer can start as a transparent rule-based mock so the demo is stable, then be swapped for a real model call later if needed.

The first AI layer should use local keyword/phrase classification for reliability. Reserve a provider interface that can later call a real model and return structured JSON with activities, nutrient category, score, reason, summary, and suggestion.
