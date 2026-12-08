"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { MotionConfig } from "framer-motion";

type MotionPause = { paused: boolean; setPaused: (v: boolean) => void; toggle: () => void };

const noop = () => {};

// Default value: outside a provider nothing is paused and the setters do nothing.
const MotionPauseContext = createContext<MotionPause>({ paused: false, setPaused: noop, toggle: noop });

/**
 * Root-layout provider. Holds the "pause motion" state in memory (it survives client
 * navigation, nothing is stored) and mirrors it to html[data-motion-paused], which CSS and
 * the self-moving parts (videos, marquee) read. Scroll-linked effects and one-time reveals
 * are not affected. Also makes framer-motion follow the user's reduced-motion setting.
 */
export function MotionPauseProvider(props: { children: React.ReactNode }): React.JSX.Element {
  const [paused, setPaused] = useState(false);
  const toggle = useCallback(() => setPaused((value) => !value), []);

  useEffect(() => {
    document.documentElement.toggleAttribute("data-motion-paused", paused);
    return () => document.documentElement.removeAttribute("data-motion-paused");
  }, [paused]);

  const value = useMemo(() => ({ paused, setPaused, toggle }), [paused, toggle]);

  return (
    <MotionConfig reducedMotion="user">
      <MotionPauseContext.Provider value={value}>{props.children}</MotionPauseContext.Provider>
    </MotionConfig>
  );
}

export function useMotionPause(): MotionPause {
  return useContext(MotionPauseContext);
}
