import { NextResponse } from "next/server";
import { z } from "zod";
import { scrapeWild } from "@/lib/scraper";

const requestSchema = z.object({
  seeds: z.array(z.string()).min(1, "Provide at least one seed URL"),
  maxDepth: z.number().int().min(0).max(6).default(2),
  maxPages: z.number().int().min(1).max(200).default(50),
  concurrency: z.number().int().min(1).max(16).optional(),
  userAgent: z.string().optional(),
  requestTimeoutMs: z.number().int().min(500).max(30000).optional(),
});

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const parsed = requestSchema.safeParse(payload);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid request",
          issues: parsed.error.format(),
        },
        { status: 400 },
      );
    }

    const result = await scrapeWild(parsed.data);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to process request",
        message:
          error instanceof Error ? error.message : "Unknown server error",
      },
      { status: 500 },
    );
  }
}
