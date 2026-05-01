# Decision OS — AGENTS.md

## Setup & commands

```bash
npm install          # postinstall runs prisma generate (errors suppressed)
npx prisma migrate dev   # first-time setup
npm run db:seed          # seed with 2 example decisions
npm run dev              # http://localhost:3000
```

- Config: `next.config.mjs` (`.ts` unsupported by Next 14)
- Env: `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`, `DATABASE_URL=file:./dev.db`
- Without API key: app works via `/api/decisions/demo` (pre-seeded static outputs)

## Architecture

- **Landing page** at `/`, **Dashboard** at `/dashboard` (not root)
- **Decision detail** at `/decisions/[id]` with 4 tabs: Input, Analysis, Memo, Outcome
- **API routes** at `/api/decisions/*` (CRUD, analyze, outcome, demo)
- **DB**: SQLite via Prisma. JSON fields stored as strings (`options`, `stakeholders`, `content`) — must `JSON.parse()` on read.

## Agent pipeline (`lib/orchestrator.ts`)

Sequential, 6 agents in `lib/agents/`:
1. `framing` — required, blocks pipeline on failure
2. `options` — required, blocks pipeline on failure
3. `tradeoff` — non-blocking (error tolerated)
4. `risk` — non-blocking
5. `devilsAdvocate` — non-blocking
6. `memo` — non-blocking, sets `confidenceScore` on Decision

Each agent: Zod-validated output → stored in `AgentOutput` table with status + optional error.

## Key quirks

- **Analysis is fire-and-forget**: `POST /api/decisions/[id]/analyze` returns 202 immediately, runs pipeline asynchronously. Frontend polls by re-fetching the decision detail page (server component re-renders).
- **No dedicated status endpoint**: `getAnalysisStatus()` from `lib/orchestrator.ts` reads from DB directly — used in server components.
- **shadcn/ui select and tabs are custom implementations** (not Radix), just native HTML / React state. Don't look for @radix-ui deps.
- **Demo route** (`GET /api/decisions/demo`) creates a decision + 6 pre-populated agent outputs, redirects to detail page. No API key needed.
- **React Hook Form** for forms, **Zod** for validation, **Anthropic SDK** for LLM.

## Agent shemas (`lib/schemas/agents.ts`)

Each schema must match the LLM response exactly. Validation failure triggers one retry with a repair prompt via `lib/agents/helpers.ts`.

| Agent | Zod schema key fields |
|-------|----------------------|
| framing | `clarifiedProblem`, `rewrittenDecision`, `missingContext[]`, `keyAssumptions[]` |
| options | `options[{name, description, whenItMakesSense}]` |
| tradeoff | `criteria[]`, `scores[{option, criterionScores, totalScore}]`, `strongestOption` |
| risk | `risks[{option, risk, likelihood, impact, mitigation}]` |
| devilsAdvocate | `challengedLeaning`, `weakAssumptions[]`, `biases[{bias, description}]` |
| memo | `executiveSummary`, `recommendation`, `confidenceScore(0-100)`, `nextActions[]` |
