import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { outcomeFormSchema } from "@/lib/schemas/outcome";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const body = await req.json();
  const parsed = outcomeFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { id } = await params;
  const { reviewDate, ...rest } = parsed.data;
  await db.decision.update({
    where: { id },
    data: {
      ...rest,
      status: "reviewed",
      reviewDate: reviewDate || null,
    },
  });

  return NextResponse.json({ success: true });
}
