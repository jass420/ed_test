"use client";

import { FogBackground } from "./fog-background";

export function SceneProvider({ children }: { children: React.ReactNode }) {
  return (
    <>
      <FogBackground />
      {children}
    </>
  );
}
