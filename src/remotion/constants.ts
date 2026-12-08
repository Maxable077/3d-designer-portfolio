export const FPS = 30;
export const DURATION_SECONDS = 88;
export const DURATION_FRAMES = DURATION_SECONDS * FPS;

export const COLORS = {
  bg: "#FAF9F6",
  bgAlt: "#F5F5F0",
  text: "#1C1C1C",
  muted: "#6B6B6B",
  accent: "#D4D4C8",
};

export const SCENES = {
  situation: { from: 0, duration: 12 * FPS },
  brief: { from: 12 * FPS, duration: 16 * FPS },
  alignment: { from: 28 * FPS, duration: 10 * FPS },
  clay: { from: 38 * FPS, duration: 17 * FPS },
  lookDev: { from: 55 * FPS, duration: 13 * FPS },
  delivery: { from: 68 * FPS, duration: 12 * FPS },
  cta: { from: 80 * FPS, duration: 8 * FPS },
} as const;

export const ASSETS = {
  formaChair: "project-forma-chair-v2.png",
  formaDetail: "project-aurora-walnut-detail.png",
  lifestyle: "service-furniture-interiors-clean.png",
  animation: "service_animation.mp4",
  logo: "populique-lockup-primary.svg",
  espresso: "project-espresso-v2.png",
  cosmetics: "project-cosmetics-v2.png",
  briefRecording: "promo/brief-recording.mp4",
} as const;
