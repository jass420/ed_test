"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ReadingProvider } from "@/components/reading/reading-provider";
import { PASSAGE_SECTIONS, PASSAGE_TITLE } from "@/lib/passage";
import { Difficulty } from "@/lib/types";
import { SectionSidebar } from "@/components/reading/section-sidebar";
import { useReadingSession } from "@/hooks/use-reading-session";
import { Menu, X } from "lucide-react";

function ReadLayoutInner({ children }: { children: React.ReactNode }) {
  const { state, goToSection } = useReadingSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex">
      {/* Desktop sidebar */}
      <aside className="hidden md:block w-64 border-r border-gray-800 bg-gray-900/50 flex-shrink-0">
        <div className="sticky top-0 pt-6">
          <div className="px-4 pb-3 flex items-center gap-2">
            <span className="text-lg">&#x1F3C1;</span>
            <h2 className="text-sm font-bold text-gray-200 truncate">{PASSAGE_TITLE}</h2>
          </div>
          <SectionSidebar
            sections={state.sections}
            sectionStates={state.sectionStates}
            currentIndex={state.currentSectionIndex}
            onNavigate={goToSection}
          />
        </div>
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="absolute left-0 top-0 bottom-0 w-72 bg-gray-900 shadow-xl border-r border-gray-800">
            <div className="flex items-center justify-between p-4 border-b border-gray-800">
              <h2 className="text-sm font-bold text-gray-200">{PASSAGE_TITLE}</h2>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-2 rounded-lg hover:bg-gray-800"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            <SectionSidebar
              sections={state.sections}
              sectionStates={state.sectionStates}
              currentIndex={state.currentSectionIndex}
              onNavigate={goToSection}
              onClose={() => setSidebarOpen(false)}
            />
          </aside>
        </div>
      )}

      {/* Main content */}
      <main className="flex-1 min-w-0">
        {/* Mobile header */}
        <div className="md:hidden flex items-center gap-3 p-4 border-b border-gray-800 bg-gray-900/50">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg hover:bg-gray-800"
          >
            <Menu className="w-5 h-5 text-gray-400" />
          </button>
          <span className="text-lg">&#x1F3C1;</span>
          <h2 className="text-sm font-bold text-gray-200 truncate">{PASSAGE_TITLE}</h2>
        </div>
        <div className="max-w-2xl mx-auto p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}

function ReadLayoutWithParams({ children }: { children: React.ReactNode }) {
  const searchParams = useSearchParams();
  const difficulty = (searchParams.get("difficulty") as Difficulty) || "intermediate";

  return (
    <ReadingProvider sections={PASSAGE_SECTIONS} difficulty={difficulty}>
      <ReadLayoutInner>{children}</ReadLayoutInner>
    </ReadingProvider>
  );
}

export default function ReadLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a1a]">
        <p className="text-gray-500">Starting engine...</p>
      </div>
    }>
      <ReadLayoutWithParams>{children}</ReadLayoutWithParams>
    </Suspense>
  );
}
