import { NextRequest, NextResponse } from "next/server";
import { openai } from "@/lib/openai";
import { getAnswerEvaluationPrompt } from "@/lib/prompts";
import { Difficulty } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { sectionContent, questionText, userAnswer, difficulty } = body as {
      sectionContent: string;
      questionText: string;
      userAnswer: string;
      difficulty: Difficulty;
    };

    const { system, user } = getAnswerEvaluationPrompt(
      sectionContent,
      questionText,
      userAnswer,
      difficulty
    );

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      temperature: 0.3,
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      return NextResponse.json(
        { error: "No response from AI" },
        { status: 500 }
      );
    }

    const evaluation = JSON.parse(content);

    return NextResponse.json({ evaluation });
  } catch (error) {
    console.error("Answer evaluation error:", error);
    return NextResponse.json(
      { error: "Failed to evaluate answer" },
      { status: 500 }
    );
  }
}
