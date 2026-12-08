"use client";

import { useEffect, useRef, useState } from "react";
import { DURATION, EASE, MEDIA } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useMotionPause } from "@/components/motion/MotionPauseProvider";

export type SmartVideoProps = {
  src: string; // MP4 path under /media
  mobileSrc?: string; // chosen when the viewport is under 768px at load time
  poster: React.ReactNode; // a server-rendered <SmartImage fill …/>; stays under the video
  loop?: boolean; // default true
  className?: string; // on the frame (give it a size or aspect ratio)
  videoClassName?: string; // object-fit etc.
};

type SaveDataNavigator = Navigator & { connection?: { saveData?: boolean } };

export function SmartVideo({
  src,
  mobileSrc,
  poster,
  loop = true,
  className,
  videoClassName,
}: SmartVideoProps): React.JSX.Element {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { paused } = useMotionPause();
  const [near, setNear] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  // null until checked after hydration: nothing loads before we know.
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia(MEDIA.reducedMotion);
    const check = () => {
      const saveData = (navigator as SaveDataNavigator).connection?.saveData === true;
      setAllowed(!reduced.matches && !saveData);
    };
    const onVisibility = () => setTabVisible(document.visibilityState === "visible");
    check();
    onVisibility();
    reduced.addEventListener("change", check);
    document.addEventListener("visibilitychange", onVisibility);

    const frame = frameRef.current;
    const observer = new IntersectionObserver(
      ([entry]) => setNear(entry.isIntersecting),
      { rootMargin: "200px" },
    );
    if (frame) observer.observe(frame);

    return () => {
      reduced.removeEventListener("change", check);
      document.removeEventListener("visibilitychange", onVisibility);
      observer.disconnect();
    };
  }, []);

  const shouldPlay = allowed === true && near && tabVisible && !paused;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!shouldPlay) {
      video.pause();
      return;
    }
    if (!video.getAttribute("src")) {
      const useMobile = Boolean(mobileSrc) && window.matchMedia("(max-width: 767px)").matches;
      video.src = useMobile && mobileSrc ? mobileSrc : src;
    }
    // Autoplay can be refused (battery saver, browser policy): the poster simply stays.
    video.play().catch(() => {});
  }, [shouldPlay, src, mobileSrc]);

  return (
    <div ref={frameRef} className={cn("relative overflow-hidden", className)}>
      {poster}
      <video
        ref={videoRef}
        muted
        playsInline
        loop={loop}
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => setPlaying(true)}
        className={cn("absolute inset-0 h-full w-full object-cover", videoClassName)}
        style={{
          opacity: playing && allowed ? 1 : 0,
          transition: `opacity ${DURATION.slow}s cubic-bezier(${EASE.out.join(", ")})`,
        }}
      />
    </div>
  );
}
