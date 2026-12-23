"use client";

import { Pause, Play } from "lucide-react";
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
      onClick={() => {
        document.documentElement.dataset.motion = paused ? "running" : "paused";
        document.dispatchEvent(new Event("motionchange"));
      }}
      className={cn(
        "inline-flex min-h-11 items-center gap-2 rounded-full border border-ink/25 bg-ground/70 px-4 text-sm font-medium text-ink backdrop-blur-sm transition-colors hover:border-ink hover:bg-mist motion-reduce:hidden [&_svg]:size-4",
        paused === null && "invisible", // sem JavaScript nada se move
        className,
      )}
    >
      {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
      {paused ? "Retomar animações" : "Pausar animações"}
    </button>
  );
}
