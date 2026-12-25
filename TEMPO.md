# Tempo Mobile in Push Counter

The source has 101 mobile frames. This implementation keeps the screens and interaction patterns that fit camera-based push-up training. References below use the original Figma frame labels. Some frames contribute a component or state within one route.

| Chapter | Source frames reviewed | Application |
| --- | ---: | --- |
| 01 Onboarding | 14 | O01–O12 including O11b and O11c inform the splash, interactive dial, registration, typical set size, goals, suggested volume, mode, reminder choices and completion. Camera permission is requested from the workout screen. |
| 02 Today | 8 | T01, T03, T05, T06 and D3 inform Home, the goal reached state, daily progress, streaks and remaining reps. The timer stays with the camera. |
| 03 Focus | 13 | F01–F07 and A1–A5 inform the workout picker, countdown, live and paused states, rest, halfway feedback, summary and reflection. Early exits can discard a recorded set only after confirmation. |
| 04 Rules | 13 | R01–R08 and B1–B5 inform the list, templates, schedule, numeric controls, activation, review and editing of workouts. Days, time, rounds and reps replace usage limits. |
| 05 Block & unlock | 15 | App blocking, unlock friction, emergency access and video consumption do not apply. Users can skip the interval rest or finish a workout. |
| 06 Insights | 13 | I01–I11, D1 and D2 inform the day, week, calendar, activity, mode breakdown, detail, training time, comparisons, weekly and yearly reports, trends and history. |
| 07 Wind down | 4 | E2's plan-ahead pattern is part of the weekly schedule. Sleep, alarms and evening rituals are excluded. |
| 08 Rewards | 9 | W01–W09 inform the light collection, detail, achievements, calendar, levels, unlocks, rarity, seven-day challenge and rankings. The podium uses real, opted-in members. |
| 09 Profile & settings | 8 | P01–P04, P06 and P07 inform profile, preferences, five colour themes, modes, in-app alerts, export and account deletion. Parental controls and device passcodes are excluded. |
| 10 Paywall | 4 | PW1, PW1b, PW2 and PW3 are the plan, comparison, trial timeline and welcome previews. They are reachable from Profile → Push Plus. |

## Style Guide

| Board | Applied design |
| --- | --- |
| 00 Overview | Dark, mobile-first screens with one focal object. The OS renders its own status area and home indicator. |
| 01 Colour | Ocean, Violet, Mint, Ember and Solar each have core, hot, ink and deep variables. Status colours are independent. |
| 02 Typography | Mona Sans headings and numbers, Geist UI text and LED digits compiled from the timer outlines. |
| 03 Light & objects | Underlighting, tick rings, dotted gauges, progress meters, floor glow and variable colour. |
| 04 Icons & lights | 92 icon variants and 24 vector lights. Rarities are Common (8), Rare (9), Epic (4) and Legendary (3). |
| 05 Components | Reusable action buttons, rows, switches, choice chips, mode tiles, quick-start sheet, cards and navigation. |
| 06 Layout | The reference viewport is 402 × 874 with 20px margins. Smaller phones have 16px margins. Controls respect safe-area insets. |
| 07 How to | Appearance settings switch colour, home light, grain and the Home card. Six relevant card options are available within the PWA. |
| 08 Glass | Layered translucent surfaces, fine rims, background blur, shadows and gradients approximate the Figma glass treatment in CSS. |

The app has no native iOS widgets, system app controls, subscription backend or payment processing. The Home card is part of the web app.
