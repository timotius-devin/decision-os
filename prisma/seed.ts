import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  await db.decision.create({
    data: {
      title: "Choose a cloud provider for our SaaS platform",
      background:
        "We are building a new SaaS platform for project management. We need to choose a cloud provider for hosting. The team is split between AWS and Azure.",
      goal: "Select the best cloud provider for our needs within budget and timeline constraints",
      constraints:
        "Budget under $5k/month initially. Team has experience with AWS but Azure is cheaper for our expected workload. Must support Kubernetes.",
      options: JSON.stringify(["AWS", "Azure", "Google Cloud"]),
      stakeholders: JSON.stringify(["CTO", "Engineering Team", "Finance"]),
      timeHorizon: "3 years",
      riskTolerance: "medium",
      currentLeaning: "AWS",
      deadline: new Date("2026-06-01").toISOString(),
      status: "draft",
    },
  });

  const analysed = await db.decision.create({
    data: {
      title: "Hire a full-time designer vs use freelancers",
      background:
        "Our startup needs more design capacity. Currently using freelance designers but quality is inconsistent and onboarding takes time each time.",
      goal: "Determine the most cost-effective and quality-consistent approach for design resourcing",
      constraints:
        "Monthly budget for design is $8k. Office space for 1 more person available. Need to maintain velocity on current roadmap.",
      options: JSON.stringify([
        "Hire full-time senior designer",
        "Continue with freelancers",
        "Hire junior + art director freelancer",
        "Design agency retainer",
      ]),
      stakeholders: JSON.stringify(["CEO", "Product Manager", "Head of Engineering"]),
      timeHorizon: "18 months",
      riskTolerance: "low",
      currentLeaning: "Hire full-time senior designer",
      status: "analysed",
      confidenceScore: 72,
    },
  });

  await db.agentOutput.create({
    data: {
      decisionId: analysed.id,
      agentType: "framing",
      status: "completed",
      content: JSON.stringify({
        clarifiedProblem:
          "The company needs a sustainable design resourcing model that balances quality, cost, and speed.",
        rewrittenDecision:
          "Should we hire a full-time senior designer or continue using freelance/agency resources for product design?",
        missingContext: [
          "What is the current design throughput in hours/week?",
          "What is the turnover rate of current freelancers?",
        ],
        keyAssumptions: [
          "Design workload is consistent enough to justify full-time employment",
          "A senior designer can be hired within 4-6 weeks",
        ],
      }),
    },
  });

  await db.agentOutput.create({
    data: {
      decisionId: analysed.id,
      agentType: "options",
      status: "completed",
      content: JSON.stringify({
        options: [
          {
            name: "Hire full-time senior designer",
            description: "One senior FTE designer at ~$120k/year including benefits",
            whenItMakesSense: "When design workload is consistent and quality is critical",
          },
          {
            name: "Continue with freelancers",
            description: "Use freelance platforms for each design need at ~$80-120/hr",
            whenItMakesSense: "When workload is variable and specialty skills are needed per project",
          },
          {
            name: "Hire junior + art director freelancer",
            description: "Hire a junior FTE at ~$70k and supplement with a senior freelance art director",
            whenItMakesSense: "When you want to build internal capability while getting senior oversight",
          },
          {
            name: "Design agency retainer",
            description: "Monthly retainer with a design agency at ~$8k/month",
            whenItMakesSense: "When you need a full design team across multiple disciplines",
          },
        ],
      }),
    },
  });

  await db.agentOutput.create({
    data: {
      decisionId: analysed.id,
      agentType: "tradeoff",
      status: "completed",
      content: JSON.stringify({
        criteria: ["Cost Effectiveness", "Quality Consistency", "Speed", "Cultural Fit", "Scalability"],
        scores: [
          {
            option: "Hire full-time senior designer",
            criterionScores: { "Cost Effectiveness": 4, "Quality Consistency": 5, Speed: 3, "Cultural Fit": 5, Scalability: 2 },
            totalScore: 19,
          },
          {
            option: "Continue with freelancers",
            criterionScores: { "Cost Effectiveness": 3, "Quality Consistency": 2, Speed: 5, "Cultural Fit": 2, Scalability: 4 },
            totalScore: 16,
          },
          {
            option: "Hire junior + art director freelancer",
            criterionScores: { "Cost Effectiveness": 4, "Quality Consistency": 3, Speed: 3, "Cultural Fit": 4, Scalability: 3 },
            totalScore: 17,
          },
          {
            option: "Design agency retainer",
            criterionScores: { "Cost Effectiveness": 2, "Quality Consistency": 4, Speed: 4, "Cultural Fit": 1, Scalability: 5 },
            totalScore: 16,
          },
        ],
        keyTradeoffs: [
          "Full-time hire offers best quality and culture but least flexibility",
          "Freelancers offer speed and flexibility but inconsistent quality",
          "Agency offers scalability but poor cultural integration",
        ],
        strongestOption: "Hire full-time senior designer",
      }),
    },
  });

  await db.agentOutput.create({
    data: {
      decisionId: analysed.id,
      agentType: "risk",
      status: "completed",
      content: JSON.stringify({
        risks: [
          {
            option: "Hire full-time senior designer",
            risk: "Design workload may not justify full-time role",
            likelihood: "medium",
            impact: "high",
            mitigation: "Define clear deliverables and KPIs for first 90 days",
          },
          {
            option: "Continue with freelancers",
            risk: "Quality inconsistency damages product reputation",
            likelihood: "high",
            impact: "medium",
            mitigation: "Create a curated pool of 3-4 vetted freelancers",
          },
          {
            option: "Hire junior + art director freelancer",
            risk: "Junior may require significant mentorship time",
            likelihood: "medium",
            impact: "medium",
            mitigation: "Ensure art director allocates 2hrs/week for mentoring",
          },
          {
            option: "Design agency retainer",
            risk: "Agency lacks deep product context",
            likelihood: "high",
            impact: "medium",
            mitigation: "Assign a dedicated product liaison to the agency team",
          },
        ],
      }),
    },
  });

  await db.agentOutput.create({
    data: {
      decisionId: analysed.id,
      agentType: "devilsAdvocate",
      status: "completed",
      content: JSON.stringify({
        challengedLeaning:
          "Hiring a full-time senior designer assumes consistent, predictable design workload that may not exist post-MVP.",
        weakAssumptions: [
          "Assumes design needs will remain constant over 18 months",
          "Assumes one senior designer can cover all needed specialities (UI, UX, brand, illustrations)",
          "Assumes $120k/year is the best use of capital vs variable costs",
        ],
        biases: [
          {
            bias: "Control bias",
            description: "Desire for direct control over a team member rather than managing external relationships",
          },
          {
            bias: "Availability bias",
            description: "Recent experiences with a few bad freelancers colouring the perception of all freelancers",
          },
        ],
        whatCouldMakePreferredWrong:
          "If product direction pivots significantly in the next 6 months, a full-time designer's speciality may no longer match needs, while freelancers could be swapped easily.",
      }),
    },
  });

  await db.agentOutput.create({
    data: {
      decisionId: analysed.id,
      agentType: "memo",
      status: "completed",
      content: JSON.stringify({
        executiveSummary:
          "Hiring a full-time senior designer is the strongest option for design resourcing, scoring 19/25 on trade-off analysis. While it's the least flexible option, it offers the best quality consistency and cultural fit — critical for a startup building its product and brand.",
        recommendation:
          "Hire a full-time senior designer with a 90-day evaluation period and clear KPIs.",
        optionsConsidered: [
          "Hire full-time senior designer (Recommended)",
          "Continue with freelancers",
          "Hire junior + art director freelancer",
          "Design agency retainer",
        ],
        evaluationCriteria: [
          "Cost Effectiveness — best value for money over 18 months",
          "Quality Consistency — reliability of output quality",
          "Speed — time from brief to delivery",
          "Cultural Fit — alignment with team values and processes",
          "Scalability — ability to handle increased workload",
        ],
        tradeoffTable: "Full-time hire leads on Quality (5/5) and Culture (5/5). Freelancers lead on Speed (5/5). Agency leads on Scalability (5/5). The full-time option's well-rounded profile gives it the edge.",
        risksAndMitigations: [
          "Workload may not justify FTE: Set 90-day evaluation with clear KPIs",
          "Single point of failure: Document design system and processes",
          "Difficult to undo: Structure contract with 3-month probation",
        ],
        keyAssumptions: [
          "Design workload will remain at current levels or grow",
          "A suitable senior designer can be hired within 6 weeks",
          "$120k/year total cost is within budget",
        ],
        whatWouldChangeDecision: [
          "If the company's runway shortens or product strategy shifts to require more varied design skills, the junior + art director model becomes more attractive.",
        ],
        confidenceScore: 72,
        nextActions: [
          "Write job description for senior designer role",
          "Set 90-day evaluation criteria with Product Manager",
          "Begin recruitment process (target: 4-6 weeks)",
          "In parallel, identify 2-3 backup freelancers",
          "Schedule 3-month review to validate the decision",
        ],
      }),
    },
  });

  console.log("Seed data created successfully");
}

main()
  .catch(console.error)
  .finally(() => db.$disconnect());
