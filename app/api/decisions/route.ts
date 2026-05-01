import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { decisionFormSchema } from "@/lib/schemas/decision";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = decisionFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { options, stakeholders, deadline, ...rest } = parsed.data;
  const decision = await db.decision.create({
    data: {
      ...rest,
      options: JSON.stringify(options.split("\n").filter(Boolean)),
      stakeholders: JSON.stringify(
        stakeholders.split("\n").filter(Boolean)
      ),
      deadline: deadline || null,
    },
  });

  return NextResponse.json({ id: decision.id }, { status: 201 });
}

export async function GET() {
  const decisions = await db.decision.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      mode: true,
      status: true,
      deadline: true,
      confidenceScore: true,
      createdAt: true,
    },
  });

  return NextResponse.json(decisions);
}

export async function DELETE() {
  await db.decision.deleteMany();
  return NextResponse.json({ success: true });
}
