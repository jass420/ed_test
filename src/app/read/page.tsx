"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useReadingSession } from "@/hooks/use-reading-session";
import { SmokeReveal } from "@/components/racing/smoke-reveal";
import { RaceTrack } from "@/components/racing/race-track";
import { PitStopTip } from "@/components/racing/pit-stop-tip";
import { tokenSimilarity, clamp } from "@/lib/similarity";
import { ArrowRight, ArrowLeft, Loader2, Send } from "lucide-react";

const BASE_SPEED = 15; // Car always moves at least this fast
const MAX_BOOST = 40;  // Max speed from typing similarity
const DRS_BOOST = 30;  // Bonus speed on correct answer
const STREAK_BONUS = 8; // Extra per streak level
const WRONG_PENALTY = 0.3; // Multiplier reduction on wrong answer
const DRS_DURATION = 3000; // How long DRS lasts in ms

export default function ReadPage() {
  const router = useRouter();
  const {
    state,
    markSectionRead,
    setQuestion,
    setUserAnswer,
    setEvaluation,
    goToSection,
    completeSession,
  } = useReadingSession();

  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [streak, setStreak] = useState(0);
  const [showBoost, setShowBoost] = useState(false);
  const [isPitStop, setIsPitStop] = useState(false);
  const [smokeRevealed, setSmokeRevealed] = useState(false);

  // Continuous speed engine
  const [baseSpeed, setBaseSpeed] = useState(BASE_SPEED);
  const [typingBoost, setTypingBoost] = useState(0);
  const [drsBoost, setDrsBoost] = useState(0);
  const [distance, setDistance] = useState(0);
  const currentSpeed = clamp(baseSpeed + typingBoost + drsBoost + streak * STREAK_BONUS, 0, 120);

  // Distance accumulator (runs continuously)
  const speedRef = useRef(currentSpeed);
  speedRef.current = currentSpeed;

  useEffect(() => {
    let lastTime = performance.now();
    let frame: number;

    function tick(now: number) {
      const dt = (now - lastTime) / 1000; // seconds
      lastTime = now;
      setDistance((d) => d + speedRef.current * dt);
      frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const { sections, sectionStates, currentSectionIndex, difficulty } = state;
  const currentSection = sections[currentSectionIndex];
  const currentState = sectionStates[currentSectionIndex];
  const isLastSection = currentSectionIndex === sections.length - 1;
  const completedCount = sectionStates.filter((s) => s.isAnswered).length;
  const totalScore = sectionStates
    .filter((s) => s.evaluation)
    .reduce((sum, s) => sum + (s.evaluation?.score ?? 0), 0);

  // Live typing similarity → car speed
  const handleTyping = useCallback(
    (answer: string) => {
      setUserAnswer(currentSection.id, answer);

      if (currentState.question?.referenceAnswer) {
        const sim = tokenSimilarity(answer, currentState.question.referenceAnswer);
        const boost = clamp(sim, 0, 1) * MAX_BOOST;
        setTypingBoost(boost);
      }
    },
    [currentSection.id, currentState.question, setUserAnswer]
  );

  const handleSmokeRevealed = useCallback(() => {
    setSmokeRevealed(true);
    markSectionRead(currentSection.id);
    // Small speed bump for completing the smoke reveal
    setBaseSpeed((s) => Math.min(s + 5, 30));
  }, [currentSection.id, markSectionRead]);

  const handleGenerateQuestion = useCallback(async () => {
    if (currentState.question) return;

    setIsGenerating(true);
    try {
      const previousQuestions = sectionStates
        .filter((s) => s.question)
        .map((s) => s.question!.questionText);

      const res = await fetch("/api/generate-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sectionId: currentSection.id,
          sectionContent: currentSection.content,
          sectionTitle: currentSection.title,
          difficulty,
          previousQuestions,
        }),
      });

      const data = await res.json();
      if (data.question) {
        setQuestion(currentSection.id, data.question);
      }
    } catch (error) {
      console.error("Failed to generate question:", error);
    } finally {
      setIsGenerating(false);
    }
  }, [currentSection, currentState, difficulty, sectionStates, setQuestion]);

  const handleSubmitAnswer = useCallback(async () => {
    if (!currentState.question || !currentState.userAnswer.trim()) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/evaluate-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sectionContent: currentSection.content,
          questionText: currentState.question.questionText,
          userAnswer: currentState.userAnswer,
          difficulty,
        }),
      });

      const data = await res.json();
      if (data.evaluation) {
        setEvaluation(currentSection.id, data.evaluation);

        // Reset typing boost
        setTypingBoost(0);

        if (data.evaluation.isCorrect) {
          // Correct: DRS boost + streak
          const newStreak = streak + 1;
          setStreak(newStreak);
          setDrsBoost(DRS_BOOST);
          setShowBoost(true);
          setBaseSpeed((s) => Math.min(s + 10, 50));

          // DRS fades after duration
          setTimeout(() => {
            setDrsBoost(0);
            setShowBoost(false);
          }, DRS_DURATION);
        } else {
          // Wrong: slowdown + pit stop
          setStreak(0);
          setIsPitStop(true);
          setBaseSpeed((s) => Math.max(BASE_SPEED, s * (1 - WRONG_PENALTY)));

          setTimeout(() => setIsPitStop(false), 2000);
        }
      }
    } catch (error) {
      console.error("Failed to evaluate answer:", error);
    } finally {
      setIsSubmitting(false);
    }
  }, [currentSection, currentState, difficulty, setEvaluation, streak]);

  const handleNext = () => {
    if (isLastSection) {
      completeSession();
      const summaryData = {
        difficulty: state.difficulty,
        sections: state.sections,
        sectionStates: state.sectionStates,
        totalScore,
        streak,
        distance: Math.round(distance),
        topSpeed: Math.round(currentSpeed),
      };
      sessionStorage.setItem("readingSession", JSON.stringify(summaryData));
      router.push("/summary");
    } else {
      goToSection(currentSectionIndex + 1);
      setSmokeRevealed(false);
      setTypingBoost(0);
    }
  };

  const handlePrevious = () => {
    if (currentSectionIndex > 0) {
      goToSection(currentSectionIndex - 1);
      setSmokeRevealed(true);
    }
  };

  // Similarity percentage for the live indicator
  const simPercent = currentState.question?.referenceAnswer
    ? Math.round(tokenSimilarity(currentState.userAnswer || "", currentState.question.referenceAnswer) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Race HUD */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-red-500 font-bold text-sm uppercase tracking-wider">
            Lap {currentSectionIndex + 1}/{sections.length}
          </span>
          <div className="h-4 w-px bg-gray-700" />
          <span className="text-gray-500 text-sm">
            {completedCount} completed
          </span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="text-gray-500 text-xs">DIST</span>
            <span className="text-blue-400 font-mono font-bold text-sm">{Math.round(distance)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-gray-500 text-xs">PTS</span>
            <span className="text-green-400 font-mono font-bold text-sm">{totalScore}</span>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-red-600 to-red-400 rounded-full transition-all duration-500"
          style={{ width: `${(completedCount / sections.length) * 100}%` }}
        />
      </div>

      {/* Race Track */}
      <RaceTrack
        speed={currentSpeed}
        streak={streak}
        showBoost={showBoost}
        isPitStop={isPitStop}
        distance={distance}
      />

      {/* Section title */}
      <h2 className="text-xl sm:text-2xl font-bold text-white">
        {currentSection.title}
      </h2>

      {/* Smoke Reveal Passage */}
      {!currentState.isRead && !smokeRevealed ? (
        <SmokeReveal
          text={currentSection.content}
          title={currentSection.title}
          onRevealed={handleSmokeRevealed}
        >
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-8 sm:p-10 min-h-[300px] flex items-start">
            <p className="text-lg leading-relaxed text-gray-200">
              {currentSection.content}
            </p>
          </div>
        </SmokeReveal>
      ) : (
        <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 sm:p-8">
          <p className="text-lg leading-relaxed text-gray-200">
            {currentSection.content}
          </p>
        </div>
      )}

      {/* Generate question button */}
      {(smokeRevealed || currentState.isRead) && !currentState.question && (
        <div className="flex justify-center">
          <button
            onClick={handleGenerateQuestion}
            disabled={isGenerating}
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all bg-red-600 text-white hover:bg-red-700 active:bg-red-800 disabled:opacity-60"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Loading question...
              </>
            ) : (
              <>
                &#x1F3C1; Ready to race!
              </>
            )}
          </button>
        </div>
      )}

      {/* Question block with live similarity */}
      {currentState.question && !currentState.isAnswered && (
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-4 sm:p-6 space-y-4">
          <div className="flex items-start gap-3">
            <div className="bg-red-600 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">
              ?
            </div>
            <p className="text-lg font-medium text-white">
              {currentState.question.questionText}
            </p>
          </div>

          <div className="relative">
            <textarea
              value={currentState.userAnswer}
              onChange={(e) => handleTyping(e.target.value)}
              placeholder="Type your answer — watch the car respond!"
              rows={3}
              className="w-full p-4 rounded-xl border border-gray-700 bg-gray-800 text-white placeholder:text-gray-500 resize-none focus:outline-none focus:border-red-500 transition-colors"
            />
            {/* Live similarity indicator */}
            {currentState.userAnswer && (
              <div className="absolute bottom-3 right-3 flex items-center gap-2">
                <div className="w-16 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-200"
                    style={{
                      width: `${simPercent}%`,
                      backgroundColor:
                        simPercent > 60 ? "#4ade80" : simPercent > 30 ? "#fbbf24" : "#64748b",
                    }}
                  />
                </div>
                <span className="text-xs font-mono text-gray-500">
                  +{Math.round(typingBoost)} mph
                </span>
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleSubmitAnswer}
              disabled={!currentState.userAnswer.trim() || isSubmitting}
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed bg-red-600 text-white hover:bg-red-700 active:bg-red-800"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Racing...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Go!
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Feedback (pit stop tip / boost) */}
      {currentState.evaluation && (
        <PitStopTip
          evaluation={currentState.evaluation}
          isCorrect={currentState.evaluation.isCorrect}
        />
      )}

      {/* Navigation */}
      <div className="flex gap-3 justify-between pt-4">
        <button
          onClick={handlePrevious}
          disabled={currentSectionIndex === 0}
          className="flex items-center gap-2 px-5 py-3 rounded-xl font-medium transition-all disabled:opacity-30 disabled:cursor-not-allowed text-gray-400 hover:bg-gray-800"
        >
          <ArrowLeft className="w-4 h-4" />
          Previous Lap
        </button>
        {currentState.isAnswered && (
          <button
            onClick={handleNext}
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all bg-red-600 text-white hover:bg-red-700 active:bg-red-800"
          >
            {isLastSection ? "Finish Race!" : "Next Lap"}
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
