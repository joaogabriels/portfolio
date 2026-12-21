"use client";

import { useSyncExternalStore } from "react";

import { cn } from "@/lib/utils";

const subscribe = (notify: () => void) => {
  document.addEventListener("motionchange", notify);
  return () => document.removeEventListener("motionchange", notify);
};
const isPaused = () => document.documentElement.dataset.motion === "paused";
const onServer = () => null;

export function MotionToggle({ className }: Readonly<{ className?: string }>) {
  const paused = useSyncExternalStore<boolean | null>(subscribe, isPaused, onServer);

  return (
    <button
      type="button"
      aria-pressed={paused ?? false}
      onClick={() => {
        document.documentElement.dataset.motion = paused ? "running" : "paused";
        document.dispatchEvent(new Event("motionchange"));
      }}
      className={cn(
        "min-h-11 min-w-11 text-[13px] leading-[18px] text-soft motion-reduce:hidden",
        paused === null && "invisible", // sem JavaScript nada se move
        className,
      )}
    >
      {paused ? "Retomar animações" : "Pausar animações"}
    </button>
  );
}
