import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const demoDecision = await db.decision.create({
    data: {
      title: "Choosing a tech stack for a new SaaS product",
      background:
        "We are building a new SaaS analytics platform. The team of 5 engineers needs to decide on the core tech stack. The CTO prefers TypeScript/Node.js, while the lead engineer advocates for Python/FastAPI. We need to move fast but also need something maintainable long-term.",
      goal: "Select a tech stack that maximises developer velocity, long-term maintainability, and hiring potential within a 6-month delivery timeline.",
      constraints:
        "Team of 5 engineers. Must ship MVP in 6 months. Budget limited to $2k/month in infrastructure. Team has mixed experience (3 senior, 2 mid-level).",
      options: JSON.stringify([
        "TypeScript + Node.js + Next.js",
        "Python + FastAPI + React",
        "Go + React",
        "Ruby on Rails + Hotwire",
      ]),
      stakeholders: JSON.stringify([
        "CTO",
        "Lead Engineer",
        "Product Manager",
        "Engineering Team",
      ]),
      timeHorizon: "2 years",
      riskTolerance: "medium",
      currentLeaning: "TypeScript + Node.js + Next.js",
      status: "analysed",
      confidenceScore: 78,
      deadline: new Date("2026-07-01").toISOString(),
    },
  });

  await db.agentOutput.create({
    data: {
      decisionId: demoDecision.id,
      agentType: "framing",
      status: "completed",
      content: JSON.stringify({
        clarifiedProblem:
          "The team needs to choose a primary web framework and language that balances short-term delivery speed with long-term maintainability, given a small team and moderate budget.",
        rewrittenDecision:
          "Which technology stack should a 5-person engineering team adopt to ship a SaaS analytics MVP in 6 months while remaining maintainable over 2 years?",
        missingContext: [
          "What are the specific performance requirements?",
          "What is the team's existing experience level with each option?",
          "Are there any existing codebases or integrations to consider?",
        ],
        keyAssumptions: [
          "The team can ramp up on any technology within 2 weeks",
          "Infrastructure costs will scale linearly with usage",
          "Hiring for all four options is equally feasible in the current market",
        ],
      }),
    },
  });

  await db.agentOutput.create({
    data: {
      decisionId: demoDecision.id,
      agentType: "options",
      status: "completed",
      content: JSON.stringify({
        options: [
          {
            name: "TypeScript + Node.js + Next.js",
            description:
              "Full-stack TypeScript using Next.js with React frontend and Node.js API routes.",
            whenItMakesSense:
              "Best when team wants full-stack type safety, fast prototyping, and unified language across frontend and backend.",
          },
          {
            name: "Python + FastAPI + React",
            description:
              "Python FastAPI backend with a separate React frontend.",
            whenItMakesSense:
              "Best when data science/ML integration is needed, or when team has stronger Python expertise.",
          },
          {
            name: "Go + React",
            description:
              "Go backend for high-performance API with React frontend.",
            whenItMakesSense:
              "Best when performance and concurrency are critical concerns from day one.",
          },
          {
            name: "Ruby on Rails + Hotwire",
            description:
              "Traditional Rails monolith with Hotwire for minimal JavaScript.",
            whenItMakesSense:
              "Best when rapid prototyping is the top priority and the team has Rails expertise.",
          },
          {
            name: "Do nothing",
            description:
              "Delay the decision and continue using the current ad-hoc setup.",
            whenItMakesSense:
              "Only if the team is not ready to commit, though this risks slowing development.",
          },
        ],
      }),
    },
  });

  await db.agentOutput.create({
    data: {
      decisionId: demoDecision.id,
      agentType: "tradeoff",
      status: "completed",
      content: JSON.stringify({
        criteria: [
          "Developer Velocity",
          "Performance",
          "Hiring Ease",
          "Ecosystem Maturity",
          "Maintainability",
        ],
        scores: [
          {
            option: "TypeScript + Node.js + Next.js",
            criterionScores: {
              "Developer Velocity": 5,
              Performance: 3,
              "Hiring Ease": 5,
              "Ecosystem Maturity": 5,
              Maintainability: 4,
            },
            totalScore: 22,
          },
          {
            option: "Python + FastAPI + React",
            criterionScores: {
              "Developer Velocity": 4,
              Performance: 3,
              "Hiring Ease": 4,
              "Ecosystem Maturity": 4,
              Maintainability: 4,
            },
            totalScore: 19,
          },
          {
            option: "Go + React",
            criterionScores: {
              "Developer Velocity": 3,
              Performance: 5,
              "Hiring Ease": 3,
              "Ecosystem Maturity": 3,
              Maintainability: 5,
            },
            totalScore: 19,
          },
          {
            option: "Ruby on Rails + Hotwire",
            criterionScores: {
              "Developer Velocity": 5,
              Performance: 2,
              "Hiring Ease": 3,
              "Ecosystem Maturity": 4,
              Maintainability: 4,
            },
            totalScore: 18,
          },
          {
            option: "Do nothing",
            criterionScores: {
              "Developer Velocity": 1,
              Performance: 1,
              "Hiring Ease": 1,
              "Ecosystem Maturity": 1,
              Maintainability: 1,
            },
            totalScore: 5,
          },
        ],
        keyTradeoffs: [
          "TypeScript offers the best hiring and velocity but mediocre performance",
          "Go offers the best performance but is hardest to hire for",
          "Python/FastAPI is well-rounded but lacks frontend integration",
          "Rails is fastest for prototyping but may struggle at scale",
        ],
        strongestOption: "TypeScript + Node.js + Next.js",
      }),
    },
  });

  await db.agentOutput.create({
    data: {
      decisionId: demoDecision.id,
      agentType: "risk",
      status: "completed",
      content: JSON.stringify({
        risks: [
          {
            option: "TypeScript + Node.js + Next.js",
            risk: "Node.js single-threaded model may struggle with CPU-intensive analytics",
            likelihood: "medium",
            impact: "medium",
            mitigation:
              "Offload heavy computation to worker threads or dedicated microservices",
          },
          {
            option: "TypeScript + Node.js + Next.js",
            risk: "Framework churn in Next.js ecosystem",
            likelihood: "medium",
            impact: "low",
            mitigation:
              "Pin major versions and avoid experimental features",
          },
          {
            option: "Python + FastAPI + React",
            risk: "Type mismatch between Python backend and TypeScript frontend",
            likelihood: "medium",
            impact: "medium",
            mitigation:
              "Use OpenAPI specs to generate TypeScript types automatically",
          },
          {
            option: "Go + React",
            risk: "Longer initial development time due to Go's verbosity",
            likelihood: "high",
            impact: "high",
            mitigation:
              "Allocate 2 extra weeks in the project plan for Go-specific development",
          },
          {
            option: "Ruby on Rails + Hotwire",
            risk: "Hotwire may not provide the interactive UX expected for analytics dashboards",
            likelihood: "high",
            impact: "medium",
            mitigation:
              "Keep React available as an escape hatch for complex UI components",
          },
        ],
      }),
    },
  });

  await db.agentOutput.create({
    data: {
      decisionId: demoDecision.id,
      agentType: "devilsAdvocate",
      status: "completed",
      content: JSON.stringify({
        challengedLeaning:
          "The current leaning toward TypeScript + Node.js + Next.js assumes that 'full-stack type safety' outweighs performance concerns for a data-intensive analytics platform.",
        weakAssumptions: [
          "Assumes the analytics workload is I/O-bound when it may be CPU-bound",
          "Assumes hiring 5 TypeScript engineers is easy (competitive market)",
          "Assumes Next.js is stable enough for a 2-year product lifecycle",
        ],
        biases: [
          {
            bias: "Familiarity bias",
            description:
              "The CTO's preference for TypeScript may be driven by familiarity rather than objective fit",
          },
          {
            bias: "Recency bias",
            description:
              "Next.js is currently popular, but popularity doesn't guarantee long-term suitability",
          },
          {
            bias: "Overconfidence",
            description:
              "The team may underestimate the complexity of CPU-bound analytics processing in Node.js",
          },
        ],
        whatCouldMakePreferredWrong:
          "If the MVP requires significant server-side data processing, Node.js's single-threaded model could become a bottleneck, requiring a costly rewrite or addition of a secondary service layer.",
      }),
    },
  });

  await db.agentOutput.create({
    data: {
      decisionId: demoDecision.id,
      agentType: "memo",
      status: "completed",
      content: JSON.stringify({
        executiveSummary:
          "After analysing four technology stacks across five criteria, TypeScript + Node.js + Next.js emerges as the strongest choice for this SaaS analytics platform, scoring 22/25 on the trade-off analysis. It offers the best balance of developer velocity, hiring ease, and ecosystem maturity. However, the team should plan for Node.js's performance limitations by designing a clear path to offload CPU-intensive work.",
        recommendation:
          "Adopt TypeScript + Node.js + Next.js with a clear architecture that separates API routes (Next.js) from heavy computation (worker threads or microservices).",
        optionsConsidered: [
          "TypeScript + Node.js + Next.js (Recommended)",
          "Python + FastAPI + React",
          "Go + React",
          "Ruby on Rails + Hotwire",
          "Do nothing",
        ],
        evaluationCriteria: [
          "Developer Velocity — speed of building and iterating",
          "Performance — runtime speed and resource efficiency",
          "Hiring Ease — ability to find and recruit engineers",
          "Ecosystem Maturity — package availability and community support",
          "Maintainability — code clarity and long-term upkeep",
        ],
        tradeoffTable:
          "TypeScript scored highest overall (22/25) with 5/5 in Developer Velocity, Hiring, and Ecosystem. Go scored 5/5 in Performance but only 3/5 in Hiring and Velocity. Python/FastAPI and Rails scored in the middle range (18-19/25).",
        risksAndMitigations: [
          "CPU-bound processing: Use worker threads or dedicated microservices for heavy computation",
          "Framework churn: Pin major versions, avoid experimental features",
          "Hiring competition: Offer competitive compensation; consider remote candidates",
        ],
        keyAssumptions: [
          "Team can ramp up within 2 weeks on chosen stack",
          "Infrastructure costs are manageable at the $2k/month budget",
          "The analytics workload is primarily I/O-bound with occasional CPU spikes",
        ],
        whatWouldChangeDecision: [
          "If the MVP analysis reveals that >30% of request time is CPU-bound, the recommendation should shift to Python + FastAPI or consider a hybrid architecture.",
        ],
        confidenceScore: 78,
        nextActions: [
          "Run a spike: build a small analytics endpoint in both Node.js and Python to benchmark performance",
          "Decide on worker thread strategy for CPU-bound operations",
          "Set up Next.js project with TypeScript strict mode",
          "Define API contract before starting development",
          "Schedule a 2-month architecture review to validate the choice",
        ],
      }),
    },
  });

  return NextResponse.redirect(
    new URL(`/decisions/${demoDecision.id}`, process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000")
  );
}
