"use client";

import { PassageSection, SectionState } from "@/lib/types";
import { cn } from "@/lib/utils";
import { CheckCircle2, Circle, Flag } from "lucide-react";

interface SectionSidebarProps {
  sections: PassageSection[];
  sectionStates: SectionState[];
  currentIndex: number;
  onNavigate: (index: number) => void;
  onClose?: () => void;
}

export function SectionSidebar({
  sections,
  sectionStates,
  currentIndex,
  onNavigate,
  onClose,
}: SectionSidebarProps) {
  return (
    <nav className="space-y-1 p-4">
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-3">
        Laps
      </h3>
      {sections.map((section, index) => {
        const sState = sectionStates[index];
        const isCurrent = index === currentIndex;
        const isCompleted = sState?.isAnswered;
        const isAccessible = index <= currentIndex || sState?.isAnswered;

        return (
          <button
            key={section.id}
            onClick={() => {
              if (isAccessible) {
                onNavigate(index);
                onClose?.();
              }
            }}
            disabled={!isAccessible}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all text-sm",
              isCurrent && "bg-red-950/50 text-red-300 font-medium border border-red-800/50",
              !isCurrent && isAccessible && "hover:bg-gray-800 text-gray-300",
              !isAccessible && "opacity-30 cursor-not-allowed text-gray-600"
            )}
          >
            {isCompleted ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            ) : isCurrent ? (
              <Flag className="w-4 h-4 text-red-400 flex-shrink-0" />
            ) : (
              <Circle className="w-4 h-4 text-gray-600 flex-shrink-0" />
            )}
            <span className="truncate">Lap {index + 1}: {section.title}</span>
            {isCompleted && sState?.evaluation && (
              <span
                className={cn(
                  "ml-auto text-xs font-mono font-medium px-2 py-0.5 rounded-full",
                  sState.evaluation.score >= 60
                    ? "bg-emerald-900/50 text-emerald-400"
                    : "bg-yellow-900/50 text-yellow-400"
                )}
              >
                {sState.evaluation.score}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
