"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Difficulty } from "@/lib/types";
import { PASSAGE_TITLE } from "@/lib/passage";
import { DifficultySelector } from "@/components/reading/difficulty-selector";

export default function HomePage() {
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const router = useRouter();

  const handleStart = () => {
    if (!difficulty) return;
    router.push(`/read?difficulty=${difficulty}`);
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-2xl w-full space-y-8">
        <div className="text-center space-y-4">
          <div className="text-6xl mb-2">&#x1F3CE;&#xFE0F;</div>
          <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-red-400 to-red-600 bg-clip-text text-transparent">
            Reading Racer
          </h1>
          <p className="text-gray-400 text-lg max-w-md mx-auto">
            Read the passage, answer questions, and race to the finish.
            The better you understand, the faster you go!
          </p>
          <p className="text-gray-500 text-sm">
            Today&apos;s race: <span className="text-gray-300 font-medium">{PASSAGE_TITLE}</span>
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="text-center text-sm font-semibold text-gray-500 uppercase tracking-wider">
            Choose your difficulty
          </h2>
          <DifficultySelector selected={difficulty} onSelect={setDifficulty} />
        </div>

        <div className="flex justify-center">
          <button
            onClick={handleStart}
            disabled={!difficulty}
            className="flex items-center gap-3 px-10 py-4 rounded-2xl text-lg font-bold transition-all disabled:opacity-30 disabled:cursor-not-allowed bg-red-600 text-white hover:bg-red-700 active:bg-red-800 shadow-lg shadow-red-900/30 hover:shadow-xl hover:shadow-red-900/40"
          >
            <span className="text-2xl">&#x1F3C1;</span>
            Start Race
          </button>
        </div>
      </div>
    </main>
  );
}
