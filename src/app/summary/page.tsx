"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PassageSection, SectionState, Difficulty } from "@/lib/types";
import { PASSAGE_TITLE } from "@/lib/passage";
import { CheckCircle2, Wrench, Quote, RotateCcw } from "lucide-react";

interface SessionData {
  difficulty: Difficulty;
  sections: PassageSection[];
  sectionStates: SectionState[];
  totalScore?: number;
  streak?: number;
  distance?: number;
  topSpeed?: number;
}

export default function SummaryPage() {
  const router = useRouter();
  const [data, setData] = useState<SessionData | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem("readingSession");
    if (stored) {
      setData(JSON.parse(stored));
    }
  }, []);

  if (!data) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <p className="text-gray-500">No race data found.</p>
          <button
            onClick={() => router.push("/")}
            className="px-6 py-3 rounded-xl font-semibold bg-red-600 text-white hover:bg-red-700"
          >
            Start a New Race
          </button>
        </div>
      </main>
    );
  }

  const answered = data.sectionStates.filter((s) => s.isAnswered);
  const totalScore = answered.reduce((sum, s) => sum + (s.evaluation?.score ?? 0), 0);
  const averageScore = answered.length > 0 ? Math.round(totalScore / answered.length) : 0;
  const correctCount = answered.filter((s) => s.evaluation?.isCorrect).length;

  const getMedal = () => {
    if (averageScore >= 85) return { emoji: "\u{1F947}", label: "GOLD", color: "text-yellow-400" };
    if (averageScore >= 65) return { emoji: "\u{1F948}", label: "SILVER", color: "text-gray-300" };
    if (averageScore >= 40) return { emoji: "\u{1F949}", label: "BRONZE", color: "text-orange-400" };
    return { emoji: "\u{1F3C1}", label: "FINISHER", color: "text-gray-400" };
  };

  const medal = getMedal();

  const getMessage = () => {
    if (averageScore >= 85) return "Incredible race! You dominated the track!";
    if (averageScore >= 65) return "Great driving! A podium-worthy performance!";
    if (averageScore >= 40) return "Solid race! A few more laps and you'll be on the podium!";
    return "You finished the race! Every lap makes you faster!";
  };

  return (
    <main className="min-h-screen p-4 sm:p-8">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Podium header */}
        <div className="text-center space-y-4 pt-8">
          <div className="text-7xl">{medal.emoji}</div>
          <h1 className={`text-4xl font-bold ${medal.color}`}>
            {medal.label}
          </h1>
          <p className="text-gray-400 text-lg">{PASSAGE_TITLE}</p>
        </div>

        {/* Score podium */}
        <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800 text-center space-y-6">
          <div>
            <div className="text-6xl font-bold font-mono text-white">{totalScore}</div>
            <p className="text-gray-500 text-sm mt-1">Total Points</p>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
            <div className="bg-gray-800/50 rounded-xl p-4">
              <div className="font-bold text-2xl text-emerald-400 font-mono">{correctCount}</div>
              <div className="text-gray-500 text-xs mt-1">Boosts</div>
            </div>
            <div className="bg-gray-800/50 rounded-xl p-4">
              <div className="font-bold text-2xl text-yellow-400 font-mono">
                {answered.length - correctCount}
              </div>
              <div className="text-gray-500 text-xs mt-1">Pit Stops</div>
            </div>
            <div className="bg-gray-800/50 rounded-xl p-4">
              <div className="font-bold text-2xl text-white font-mono">{averageScore}</div>
              <div className="text-gray-500 text-xs mt-1">Avg Score</div>
            </div>
            {data.distance && (
              <div className="bg-gray-800/50 rounded-xl p-4">
                <div className="font-bold text-2xl text-blue-400 font-mono">{data.distance}</div>
                <div className="text-gray-500 text-xs mt-1">Distance</div>
              </div>
            )}
            {data.topSpeed && (
              <div className="bg-gray-800/50 rounded-xl p-4">
                <div className="font-bold text-2xl text-purple-400 font-mono">{data.topSpeed}</div>
                <div className="text-gray-500 text-xs mt-1">Top MPH</div>
              </div>
            )}
          </div>

          <p className="text-gray-300 font-medium">{getMessage()}</p>
        </div>

        {/* Lap review */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-gray-300 uppercase tracking-wider">
            Lap Review
          </h2>
          {data.sections.map((section, index) => {
            const sState = data.sectionStates[index];
            if (!sState?.isAnswered || !sState.evaluation) return null;

            const isGood = sState.evaluation.score >= 60;

            return (
              <div
                key={section.id}
                className="bg-gray-900 rounded-xl p-5 border border-gray-800 space-y-3"
              >
                <div className="flex items-center gap-2">
                  {isGood ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <Wrench className="w-5 h-5 text-yellow-400" />
                  )}
                  <h3 className="font-semibold text-white">
                    Lap {index + 1}: {section.title}
                  </h3>
                  <span
                    className={`ml-auto text-sm font-mono font-medium px-2 py-0.5 rounded-full ${
                      isGood
                        ? "bg-emerald-900/50 text-emerald-400"
                        : "bg-yellow-900/50 text-yellow-400"
                    }`}
                  >
                    {sState.evaluation.score}
                  </span>
                </div>

                <div className="text-sm space-y-2">
                  <p className="text-gray-400">
                    <span className="font-medium text-gray-300">Q:</span>{" "}
                    {sState.question?.questionText}
                  </p>
                  <p className="text-gray-300">
                    <span className="font-medium">Your answer:</span>{" "}
                    {sState.userAnswer}
                  </p>
                  <p className="text-gray-400">{sState.evaluation.feedback}</p>
                  <div className="flex gap-2 items-start bg-black/30 rounded-lg p-3">
                    <Quote className="w-4 h-4 text-gray-600 flex-shrink-0 mt-0.5" />
                    <p className="italic text-sm text-gray-400">
                      &ldquo;{sState.evaluation.passageReference}&rdquo;
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center pb-8">
          <button
            onClick={() => router.push("/")}
            className="flex items-center justify-center gap-2 px-8 py-3 rounded-xl font-bold bg-red-600 text-white hover:bg-red-700 transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            Race Again
          </button>
        </div>
      </div>
    </main>
  );
}
