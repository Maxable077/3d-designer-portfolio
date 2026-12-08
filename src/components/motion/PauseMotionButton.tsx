"use client";

import { Pause, Play } from "lucide-react";
import { TextButton } from "@/components/ui/TextLink";
import { useMotionPause } from "./MotionPauseProvider";

export type PauseMotionButtonProps = { className?: string };

/** Goes next to every element that moves by itself for longer than five seconds. */
export function PauseMotionButton({ className }: PauseMotionButtonProps): React.JSX.Element {
  const { paused, toggle } = useMotionPause();
  const Icon = paused ? Play : Pause;

  return (
    // No aria-pressed: the label itself changes, and both together would contradict each other.
    <TextButton className={className} onClick={toggle}>
      <Icon aria-hidden="true" size={16} strokeWidth={1.5} />
      {paused ? "Play motion" : "Pause motion"}
    </TextButton>
  );
}
