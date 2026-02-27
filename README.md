# Reading Racer - EdAccelerator

An F1-themed reading comprehension interface where students race through passages, wipe away smoke to reveal text, answer AI-generated questions, and earn speed boosts for correct answers.

## Live Demo

[Deployed on Vercel](https://ed-test.vercel.app) *(update with actual URL after deployment)*

## Interpreting User Feedback

Each piece of user feedback drove a specific design decision:

| Feedback | Problem | Solution |
|---|---|---|
| "Break it apart" | Overwhelming wall of text | Passage split into 6 "laps", revealed one at a time behind an interactive smoke effect |
| "Multiple choice is too easy" | Students guess without comprehending | Free-text answers evaluated by AI — no guessing possible |
| "I forget what I read" | Questions disconnected from reading | Questions appear immediately after revealing each section (wipe smoke -> read -> answer) |
| "I don't learn why I'm wrong" | Generic "incorrect" feedback | "Pit Stop Tips" — AI provides specific feedback citing the exact passage excerpt + a model answer |
| "Feels like a test" | Anxiety-inducing interface | Racing game theme with speed boosts and streaks — wrong answers are "pit stops" not failures |
| "Can't find specific parts" | No navigation within passage | Lap sidebar with section navigation to re-read any completed section |
| "Same interface for all levels" | One-size-fits-all difficulty | Three difficulty tiers (Rookie / Pro Driver / Champion) adjusting question depth and scoring |

## Core Interface Flow

### Screen A — "Warm-up Lap" (Smoke Reveal)
- Passage text is hidden behind animated smoke rendered on an HTML5 `<canvas>`
- Student wipes the smoke away by dragging their cursor/finger (uses `destination-out` compositing)
- Smoke is animated with `requestAnimationFrame` — soft blobs drift continuously
- Once ~55% of the smoke is cleared, the passage is fully revealed and the question phase begins

### Screen B — "Race" (Answer Questions)
- A race track with a car shows progress — correct answers = speed boosts, streaks give extra speed
- Wrong answers = temporary "pit stop" with helpful tips (not punishment)
- Speed displayed in real-time MPH, streak counter appears above the car
- Questions are free-text with AI evaluation via GPT-4o-mini

### Screen C — "Podium" (Results)
- Medal awarded based on average score (Gold/Silver/Bronze/Finisher)
- Total points, boosts, pit stops, and average score displayed
- Per-lap review with questions, answers, feedback, and passage references

## AI Question Generation Approach

Questions are generated **on-demand** using OpenAI GPT-4o-mini via two API routes:

### Question Generation (`/api/generate-questions`)
- Generates one open-ended question per passage section
- Difficulty-adaptive prompting:
  - **Rookie**: Factual recall (who, what, where, when)
  - **Pro Driver**: Inference and cause-effect (why, how)
  - **Champion**: Synthesis and critical thinking
- Tracks previous questions to avoid thematic repetition
- Uses warm, curious language ("Think about..." not "State the...")

### Answer Evaluation (`/api/evaluate-answer`)
- Evaluates free-text answers with partial credit scoring (0-100)
- Difficulty-adjusted leniency (rookies scored more generously)
- Always highlights what the student got right before addressing gaps
- Quotes the relevant passage excerpt so students can self-correct
- Includes encouraging messages regardless of score

### Why on-demand generation?
Build-time generation would be faster but prevents difficulty-adaptive questions and makes the experience static. Runtime generation adds ~1-2s latency per question but enables the difficulty selector and avoids repetition across sessions.

## Key Decisions

1. **Smoke reveal mechanic** — Turns reading into an active, playful action (wiping a visor) instead of a passive task
2. **Racing metaphor over test metaphor** — Wrong answers are "pit stops" with helpful tips, not failures. Streaks give "speed boosts" — gamification without anxiety
3. **Free-text only** — Forces genuine comprehension; no process-of-elimination guessing
4. **One question per section** — Keeps the pace fast like a race; more questions would slow the "lap"
5. **Canvas-based smoke** — Performant animated effect using compositing, works on both touch and mouse
6. **sessionStorage for state** — No database needed for a single-session experience; keeps deployment simple

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **AI**: OpenAI GPT-4o-mini
- **Animation**: HTML5 Canvas (smoke reveal), CSS animations (racing)
- **State**: React Context + useReducer
- **Deployment**: Vercel

## Getting Started

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Add your OPENAI_API_KEY to .env.local

# Run development server
npm run dev

# Build for production
npm run build
```

## Project Structure

```
src/
├── app/
│   ├── page.tsx                       # Landing page (difficulty selector)
│   ├── read/
│   │   ├── layout.tsx                 # Reading layout with lap sidebar
│   │   └── page.tsx                   # Main smoke-reveal + race flow
│   ├── summary/page.tsx               # Podium results page
│   └── api/
│       ├── generate-questions/        # AI question generation
│       └── evaluate-answer/           # AI answer evaluation
├── lib/
│   ├── openai.ts                      # OpenAI SDK client
│   ├── passage.ts                     # Honeybee passage (6 sections)
│   ├── prompts.ts                     # AI prompt templates
│   └── types.ts                       # TypeScript types
├── components/
│   ├── racing/
│   │   ├── smoke-reveal.tsx           # Canvas smoke wipe effect
│   │   ├── race-track.tsx             # Animated race track with car
│   │   └── pit-stop-tip.tsx           # Feedback display (boost/pit stop)
│   └── reading/
│       ├── reading-provider.tsx       # Session state (Context + Reducer)
│       ├── section-sidebar.tsx        # Lap navigator
│       └── difficulty-selector.tsx    # Difficulty picker
└── hooks/
    └── use-reading-session.ts         # Context consumer hook
```

## Potential Improvements

- **Sound effects**: Engine idle, boost whoosh, pit stop wrench — with a toggle
- **Leaderboard**: Compare scores across students
- **Multiplayer mode**: Race against classmates in real-time
- **Persistent progress**: Database storage for cross-session tracking
- **Passage library**: Multiple passages as different "circuits"
- **Particle effects**: Exhaust flames, tire marks on the race track
