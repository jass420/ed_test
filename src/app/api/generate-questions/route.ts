import { NextRequest, NextResponse } from "next/server";
import { openai } from "@/lib/openai";
import { getQuestionGenerationPrompt } from "@/lib/prompts";
import { Difficulty } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      sectionId,
      sectionContent,
      sectionTitle,
      difficulty,
      previousQuestions,
    } = body as {
      sectionId: string;
      sectionContent: string;
      sectionTitle: string;
      difficulty: Difficulty;
      previousQuestions: string[];
    };

    const { system, user } = getQuestionGenerationPrompt(
      sectionTitle,
      sectionContent,
      difficulty,
      previousQuestions
    );

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      temperature: 0.7,
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      return NextResponse.json(
        { error: "No response from AI" },
        { status: 500 }
      );
    }

    const parsed = JSON.parse(content);

    return NextResponse.json({
      question: {
        id: `q-${sectionId}-${Date.now()}`,
        sectionId,
        questionText: parsed.questionText,
        referenceExcerpt: parsed.referenceExcerpt,
        referenceAnswer: parsed.referenceAnswer || "",
        difficulty,
      },
    });
  } catch (error) {
    console.error("Question generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate question" },
      { status: 500 }
    );
  }
}
