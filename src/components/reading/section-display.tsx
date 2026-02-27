"use client";

import { PassageSection } from "@/lib/types";

interface SectionDisplayProps {
  section: PassageSection;
  totalSections: number;
}

export function SectionDisplay({ section, totalSections }: SectionDisplayProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-amber-500 bg-amber-50 px-3 py-1 rounded-full">
          Part {section.order + 1} of {totalSections}
        </span>
      </div>
      <h2 className="text-2xl font-bold text-amber-900">{section.title}</h2>
      <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-amber-100">
        <p className="text-lg leading-relaxed text-amber-950">{section.content}</p>
      </div>
    </div>
  );
}
