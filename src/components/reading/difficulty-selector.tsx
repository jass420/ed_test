"use client";

import { Difficulty } from "@/lib/types";
import { cn } from "@/lib/utils";

const levels: {
  value: Difficulty;
  label: string;
  description: string;
  emoji: string;
}[] = [
  {
    value: "beginner",
    label: "Rookie",
    description: "Straightforward questions to get you warmed up.",
    emoji: "\u{1F7E2}",
  },
  {
    value: "intermediate",
    label: "Pro Driver",
    description: "Trickier questions that need you to think deeper.",
    emoji: "\u{1F7E1}",
  },
  {
    value: "advanced",
    label: "Champion",
    description: "Expert-level questions for the sharpest minds.",
    emoji: "\u{1F534}",
  },
];

interface DifficultySelectorProps {
  selected: Difficulty | null;
  onSelect: (difficulty: Difficulty) => void;
}

export function DifficultySelector({ selected, onSelect }: DifficultySelectorProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {levels.map((level) => (
        <button
          key={level.value}
          onClick={() => onSelect(level.value)}
          className={cn(
            "flex flex-col items-center gap-3 p-6 rounded-2xl border-2 transition-all",
            "hover:border-red-500/50 hover:bg-gray-800/50",
            selected === level.value
              ? "border-red-500 bg-red-950/30"
              : "border-gray-700 bg-gray-900/50"
          )}
        >
          <span className="text-3xl">{level.emoji}</span>
          <div className="text-center">
            <h3 className="font-bold text-lg text-white">{level.label}</h3>
            <p className="text-sm text-gray-400 mt-1">{level.description}</p>
          </div>
        </button>
      ))}
    </div>
  );
}
