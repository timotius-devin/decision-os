import { NextRequest, NextResponse } from "next/server";
import { runAnalysisPipeline } from "@/lib/orchestrator";
import { isLLMConfigured } from "@/lib/llm/client";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isLLMConfigured()) {
    return NextResponse.json(
      {
        error:
          "ANTHROPIC_API_KEY is not configured. Copy .env.example to .env and add your key.",
      },
      { status: 400 }
    );
  }

  const { id } = await params;
  runAnalysisPipeline(id).catch(console.error);

  return NextResponse.json({ status: "started" }, { status: 202 });
}
