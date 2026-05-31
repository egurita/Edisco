import { NextResponse } from "next/server";
import OpenAI from "openai";

import { aiCardsResponseSchema, aiGenerateSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = aiGenerateSchema.safeParse(body);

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
    const prompt = [
      "Generate spaced-repetition flashcards as strict JSON.",
      `Difficulty: ${parsed.data.difficulty}.`,
      `Card count: ${parsed.data.cardCount}.`,
      "Return only JSON with shape:",
      '{"cards":[{"front":"...","back":"...","type":"BASIC|CLOZE"}]}',
      "No markdown. No extra fields.",
      `Source:\n${parsed.data.input}`,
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

    const validated = aiCardsResponseSchema.safeParse(json);
    if (!validated.success) {
      return NextResponse.json(
        { error: "Model output failed validation." },
        { status: 502 },
      );
    }

    return NextResponse.json(validated.data);
  } catch {
    return NextResponse.json(
      { error: "AI generation failed. Check OPENAI_API_KEY and try again." },
      { status: 502 },
    );
  }
}
