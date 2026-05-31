import { NextResponse } from "next/server";
import OpenAI from "openai";
import { z } from "zod";

import { aiCardActionSchema } from "@/lib/validation";

const actionResponseSchema = z.object({
  front: z.string().min(1).max(5000),
  back: z.string().min(1).max(5000),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = aiCardActionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey || apiKey === "sk-...") {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is missing or still set to placeholder." },
        { status: 400 },
      );
    }

    const client = new OpenAI({ apiKey });
    const actionInstruction =
      parsed.data.action === "rephrase"
        ? "Rephrase this flashcard for clearer wording."
        : "Explain the answer while keeping this as a concise flashcard.";

    const prompt = [
      actionInstruction,
      "Return only JSON with shape:",
      '{"front":"...","back":"..."}',
      `Front: ${parsed.data.front}`,
      `Back: ${parsed.data.back}`,
    ].join("\n");

    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      input: prompt,
    });

    const raw = response.output_text?.trim();
    if (!raw) {
      return NextResponse.json({ error: "Model returned empty output." }, { status: 502 });
    }

    let json: unknown;
    try {
      json = JSON.parse(raw);
    } catch {
      return NextResponse.json({ error: "Model returned invalid JSON." }, { status: 502 });
    }

    const validated = actionResponseSchema.safeParse(json);
    if (!validated.success) {
      return NextResponse.json(
        { error: "Model output failed validation." },
        { status: 502 },
      );
    }

    return NextResponse.json(validated.data);
  } catch {
    return NextResponse.json(
      { error: "AI action failed. Check OPENAI_API_KEY and try again." },
      { status: 502 },
    );
  }
}
