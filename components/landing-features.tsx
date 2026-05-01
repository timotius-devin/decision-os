import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

const features = [
  {
    icon: "🧠",
    title: "Multi-Agent Analysis",
    description: "6 specialised AI agents work together",
  },
  {
    icon: "📊",
    title: "Structured Outputs",
    description: "Every agent returns validated, structured JSON",
  },
  {
    icon: "📝",
    title: "Decision Memos",
    description: "Get a comprehensive, exportable decision memo",
  },
  {
    icon: "⚡",
    title: "Risk Assessment",
    description: "Identify risks and mitigations for every option",
  },
  {
    icon: "🔍",
    title: "Devil's Advocate",
    description: "Challenge assumptions and surface blind spots",
  },
  {
    icon: "📈",
    title: "Outcome Tracking",
    description: "Track actual outcomes and learn over time",
  },
];

export function LandingFeatures() {
  return (
    <div className="grid md:grid-cols-3 gap-6">
      {features.map((feature) => (
        <Card key={feature.title}>
          <CardHeader>
            <div className="text-2xl mb-2">{feature.icon}</div>
            <CardTitle className="text-lg">{feature.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{feature.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
