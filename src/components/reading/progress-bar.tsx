"use client";

interface ProgressBarProps {
  current: number;
  total: number;
  completedCount: number;
}

export function ProgressBar({ current, total, completedCount }: ProgressBarProps) {
  const percentage = (completedCount / total) * 100;

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center text-sm">
        <span className="text-amber-700 font-medium">
          Section {current + 1} of {total}
        </span>
        <span className="text-amber-600">
          {completedCount} completed
        </span>
      </div>
      <div className="h-2 bg-amber-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
