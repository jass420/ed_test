"use client";

import { useContext } from "react";
import { ReadingContext } from "@/components/reading/reading-provider";

export function useReadingSession() {
  const context = useContext(ReadingContext);
  if (!context) {
    throw new Error("useReadingSession must be used within a ReadingProvider");
  }
  return context;
}
