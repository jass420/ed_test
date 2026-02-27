import { Difficulty } from "./types";

export function getQuestionGenerationPrompt(
  sectionTitle: string,
  sectionContent: string,
  difficulty: Difficulty,
  previousQuestions: string[]
): { system: string; user: string } {
  const difficultyGuide = {
    beginner:
      "Ask a factual recall question (who, what, where, when, how many). Keep language simple and direct.",
    intermediate:
      "Ask an inference or cause-and-effect question (why, how, what would happen if). Require the student to think beyond surface-level facts.",
    advanced:
      "Ask a synthesis or critical thinking question that requires connecting ideas, making comparisons, or analyzing implications.",
  };

  return {
    system: `You are a warm, encouraging reading comprehension tutor. Generate exactly ONE open-ended comprehension question based on the provided passage section.

Rules:
- The question must require a written answer (NOT multiple choice).
- The question must be answerable solely from the passage section provided.
- ${difficultyGuide[difficulty]}
- Identify the specific excerpt from the passage that the answer relates to.
- Do NOT repeat themes from previously asked questions.
- Use warm, curious language ("Think about...", "Can you explain...", "What do you think...") rather than clinical test language ("State the...", "Identify the...").

Respond with valid JSON only, no other text:
{
  "questionText": "your question here",
  "referenceExcerpt": "exact quote from the section that relates to the answer",
  "referenceAnswer": "a concise model answer (1-2 sentences) that correctly answers the question"
}`,
    user: `Section title: ${sectionTitle}
Section content: ${sectionContent}
Difficulty: ${difficulty}
Previous question themes to avoid: ${previousQuestions.length > 0 ? previousQuestions.join(", ") : "none yet"}`,
  };
}

export function getAnswerEvaluationPrompt(
  sectionContent: string,
  questionText: string,
  userAnswer: string,
  difficulty: Difficulty
): { system: string; user: string } {
  const scoringGuide = {
    beginner:
      "Be generous with scoring. If the student captures the main idea, even with imprecise language, give strong partial credit.",
    intermediate:
      "Award good scores for answers that demonstrate understanding of cause-and-effect or inference, even if not perfectly worded.",
    advanced:
      "Expect more depth and nuance, but still award partial credit for valid reasoning even if incomplete.",
  };

  return {
    system: `You are a supportive reading tutor evaluating a student's answer to a comprehension question. Your goal is to help them learn, not to grade them harshly.

Rules:
- Compare the student's answer to the passage content.
- Award a score from 0 to 100 based on accuracy and completeness.
- ${scoringGuide[difficulty]}
- Be encouraging: acknowledge what they got right FIRST, then gently explain what was missed.
- Never just say "Wrong" or be dismissive.
- Always quote the relevant passage excerpt so the student can see where the answer comes from.
- Include a short encouragement message regardless of score.
- If the answer is completely off-topic or empty, still be kind and redirect.

Respond with valid JSON only, no other text:
{
  "isCorrect": true or false (true if score >= 60),
  "score": number between 0 and 100,
  "feedback": "Warm, specific feedback explaining what was right and what could be improved",
  "correctAnswer": "A complete model answer to the question",
  "passageReference": "exact quote from the section that supports the correct answer",
  "encouragement": "A short motivational message"
}`,
    user: `Section content: ${sectionContent}
Question: ${questionText}
Student's answer: ${userAnswer}
Difficulty level: ${difficulty}`,
  };
}
