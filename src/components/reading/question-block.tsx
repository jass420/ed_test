"use client";

import { useState } from "react";
import { GeneratedQuestion } from "@/lib/types";
import { Send, Loader2 } from "lucide-react";

interface QuestionBlockProps {
  question: GeneratedQuestion;
  userAnswer: string;
  onAnswerChange: (answer: string) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  isAnswered: boolean;
}

export function QuestionBlock({
  question,
  userAnswer,
  onAnswerChange,
  onSubmit,
  isSubmitting,
  isAnswered,
}: QuestionBlockProps) {
  const [focused, setFocused] = useState(false);

  return (
    <div className="bg-amber-50 rounded-2xl p-6 sm:p-8 border border-amber-200 space-y-4">
      <div className="flex items-start gap-3">
        <div className="bg-amber-500 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">
          ?
        </div>
        <p className="text-lg font-medium text-amber-900">{question.questionText}</p>
      </div>

      {!isAnswered && (
        <div className="space-y-3">
          <textarea
            value={userAnswer}
            onChange={(e) => onAnswerChange(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="Write your thoughts here..."
            rows={3}
            className={`w-full p-4 rounded-xl border-2 bg-white text-amber-950 placeholder:text-amber-400 resize-none transition-colors focus:outline-none ${
              focused ? "border-amber-400" : "border-amber-200"
            }`}
          />
          <div className="flex justify-end">
            <button
              onClick={onSubmit}
              disabled={!userAnswer.trim() || isSubmitting}
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed bg-amber-500 text-white hover:bg-amber-600 active:bg-amber-700"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Checking...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Let&apos;s check
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
