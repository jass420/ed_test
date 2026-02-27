"use client";

import { AnswerEvaluation } from "@/lib/types";
import { CheckCircle2, Info, Quote } from "lucide-react";

interface AnswerFeedbackProps {
  evaluation: AnswerEvaluation;
}

export function AnswerFeedback({ evaluation }: AnswerFeedbackProps) {
  const isGood = evaluation.score >= 60;

  return (
    <div
      className={`rounded-2xl p-6 sm:p-8 border-2 space-y-4 ${
        isGood
          ? "bg-emerald-50 border-emerald-200"
          : "bg-blue-50 border-blue-200"
      }`}
    >
      <div className="flex items-center gap-3">
        {isGood ? (
          <CheckCircle2 className="w-6 h-6 text-emerald-600" />
        ) : (
          <Info className="w-6 h-6 text-blue-600" />
        )}
        <span
          className={`font-semibold text-lg ${
            isGood ? "text-emerald-800" : "text-blue-800"
          }`}
        >
          {isGood ? "Nice work!" : "Good effort!"}
        </span>
        <span
          className={`ml-auto text-sm font-medium px-3 py-1 rounded-full ${
            isGood
              ? "bg-emerald-100 text-emerald-700"
              : "bg-blue-100 text-blue-700"
          }`}
        >
          {evaluation.score}/100
        </span>
      </div>

      <div className="space-y-3">
        <p
          className={`leading-relaxed ${
            isGood ? "text-emerald-900" : "text-blue-900"
          }`}
        >
          {evaluation.feedback}
        </p>

        {!isGood && evaluation.correctAnswer && (
          <div className="bg-white/60 rounded-xl p-4 space-y-1">
            <p className="text-sm font-medium text-amber-800">A strong answer would be:</p>
            <p className="text-amber-950">{evaluation.correctAnswer}</p>
          </div>
        )}

        <div className="bg-white/60 rounded-xl p-4 flex gap-3">
          <Quote className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-700 mb-1">
              From the passage:
            </p>
            <p className="text-amber-900 italic">
              &ldquo;{evaluation.passageReference}&rdquo;
            </p>
          </div>
        </div>

        <p
          className={`text-sm font-medium ${
            isGood ? "text-emerald-700" : "text-blue-700"
          }`}
        >
          {evaluation.encouragement}
        </p>
      </div>
    </div>
  );
}
