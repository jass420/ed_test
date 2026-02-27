"use client";

import { AnswerEvaluation } from "@/lib/types";
import { Wrench, Quote, CheckCircle2 } from "lucide-react";

interface PitStopTipProps {
  evaluation: AnswerEvaluation;
  isCorrect: boolean;
}

export function PitStopTip({ evaluation, isCorrect }: PitStopTipProps) {
  if (isCorrect) {
    return (
      <div className="bg-emerald-950/50 border border-emerald-700/50 rounded-xl p-4 sm:p-6 space-y-3">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-400" />
          <span className="font-bold text-emerald-300 text-lg">Speed boost!</span>
          <span className="ml-auto text-emerald-400 font-mono text-sm">
            +{evaluation.score} pts
          </span>
        </div>
        <p className="text-emerald-200">{evaluation.feedback}</p>
        <p className="text-emerald-400 text-sm font-medium">
          {evaluation.encouragement}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-yellow-950/50 border border-yellow-700/50 rounded-xl p-4 sm:p-6 space-y-3">
      <div className="flex items-center gap-3">
        <Wrench className="w-6 h-6 text-yellow-400" />
        <span className="font-bold text-yellow-300 text-lg">Pit Stop Tip</span>
        <span className="ml-auto text-yellow-400 font-mono text-sm">
          +{evaluation.score} pts
        </span>
      </div>

      <p className="text-yellow-200">{evaluation.feedback}</p>

      <div className="bg-black/30 rounded-lg p-3 space-y-2">
        <p className="text-sm font-medium text-gray-400">A strong answer:</p>
        <p className="text-gray-200">{evaluation.correctAnswer}</p>
      </div>

      <div className="flex gap-2 items-start bg-black/30 rounded-lg p-3">
        <Quote className="w-4 h-4 text-yellow-500 flex-shrink-0 mt-0.5" />
        <p className="text-gray-300 italic text-sm">
          &ldquo;{evaluation.passageReference}&rdquo;
        </p>
      </div>

      <p className="text-yellow-400 text-sm font-medium">
        {evaluation.encouragement}
      </p>
    </div>
  );
}
