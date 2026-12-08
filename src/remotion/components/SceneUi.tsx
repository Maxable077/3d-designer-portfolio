import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS } from "../constants";

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

export function FadeIn({
  children,
  delay = 0,
  duration = 20,
}: {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
}) {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [delay, delay + duration], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const y = interpolate(frame, [delay, delay + duration], [18, 0], clamp);

  return (
    <div style={{ opacity, transform: `translateY(${y}px)` }}>
      {children}
    </div>
  );
}

export function StepBadge({ label }: { label: string }) {
  return (
    <p
      style={{
        color: COLORS.muted,
        fontFamily: "ui-sans-serif, system-ui, sans-serif",
        fontSize: 14,
        fontWeight: 700,
        letterSpacing: "0.18em",
        margin: 0,
        textTransform: "uppercase",
      }}
    >
      {label}
    </p>
  );
}

export function Headline({
  children,
  size = 64,
}: {
  children: React.ReactNode;
  size?: number;
}) {
  return (
    <h1
      style={{
        color: COLORS.text,
        fontFamily: "ui-sans-serif, system-ui, sans-serif",
        fontSize: size,
        fontWeight: 500,
        letterSpacing: "-0.03em",
        lineHeight: 1.05,
        margin: 0,
      }}
    >
      {children}
    </h1>
  );
}

export function BodyCopy({
  children,
  size = 28,
  muted = false,
}: {
  children: React.ReactNode;
  size?: number;
  muted?: boolean;
}) {
  return (
    <p
      style={{
        color: muted ? COLORS.muted : COLORS.text,
        fontFamily: "ui-sans-serif, system-ui, sans-serif",
        fontSize: size,
        fontWeight: 400,
        lineHeight: 1.45,
        margin: 0,
        maxWidth: 720,
      }}
    >
      {children}
    </p>
  );
}

export function SceneLayout({
  children,
  align = "center",
}: {
  children: React.ReactNode;
  align?: "center" | "left";
}) {
  return (
    <div
      style={{
        alignItems: align === "center" ? "center" : "flex-start",
        display: "flex",
        flexDirection: "column",
        gap: 24,
        height: "100%",
        justifyContent: "center",
        padding: "0 120px",
        textAlign: align === "center" ? "center" : "left",
        width: "100%",
      }}
    >
      {children}
    </div>
  );
}

export function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span
      style={{
        background: COLORS.bg,
        border: `1px solid ${COLORS.accent}`,
        borderRadius: 999,
        color: COLORS.text,
        display: "inline-block",
        fontFamily: "ui-sans-serif, system-ui, sans-serif",
        fontSize: 18,
        padding: "10px 18px",
      }}
    >
      {children}
    </span>
  );
}

export function SpringIn({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({
    frame: frame - delay,
    fps,
    config: { damping: 18, stiffness: 140, mass: 0.7 },
  });
  const scale = interpolate(progress, [0, 1], [0.88, 1], clamp);
  const y = interpolate(progress, [0, 1], [28, 0], clamp);
  const opacity = interpolate(progress, [0, 1], [0, 1], clamp);

  return (
    <div style={{ opacity, transform: `translateY(${y}px) scale(${scale})` }}>
      {children}
    </div>
  );
}

export function LogoHero({
  logoSrc,
  showShine = true,
}: {
  logoSrc: string;
  showShine?: boolean;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({
    frame: frame - 6,
    fps,
    config: { damping: 16, stiffness: 110 },
  });
  const breathe = interpolate(Math.sin(frame / 22), [-1, 1], [0.985, 1.015], clamp);
  const scale = interpolate(enter, [0, 1], [0.72, 1], clamp) * breathe;
  const opacity = interpolate(enter, [0, 1], [0, 1], clamp);
  const shineX = interpolate(frame, [fps * 0.4, fps * 1.35], [-140, 150], {
    ...clamp,
    easing: easeOut,
  });

  return (
    <div
      style={{
        height: 120,
        opacity,
        position: "relative",
        transform: `scale(${scale})`,
        width: 480,
      }}
    >
      <Img
        src={staticFile(logoSrc)}
        style={{ display: "block", height: "100%", objectFit: "contain", width: "100%" }}
      />
      {showShine ? (
        <div
          style={{
            background:
              "linear-gradient(105deg, transparent 35%, rgba(255,255,255,0.55) 50%, transparent 65%)",
            height: "140%",
            left: `${shineX}%`,
            pointerEvents: "none",
            position: "absolute",
            top: "-20%",
            width: "40%",
          }}
        />
      ) : null}
    </div>
  );
}

export function OrbitThumbs({
  items,
  radius = 260,
}: {
  items: { src: string; label: string }[];
  radius?: number;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reveal = spring({
    frame: frame - fps * 1.2,
    fps,
    config: { damping: 20, stiffness: 90 },
  });

  return (
    <div
      style={{
        height: radius * 2 + 120,
        position: "relative",
        width: radius * 2 + 120,
      }}
    >
      {items.map((item, index) => {
        const angle = (index / items.length) * Math.PI * 2 + frame * 0.018;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius * 0.55;
        const itemScale = interpolate(reveal, [0, 1], [0.4, 1], clamp);
        const itemOpacity = interpolate(reveal, [0, 1], [0, 1], clamp);

        return (
          <div
            key={item.label}
            style={{
              left: "50%",
              opacity: itemOpacity,
              position: "absolute",
              top: "50%",
              transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(${itemScale})`,
            }}
          >
            <div
              style={{
                border: `1px solid ${COLORS.accent}`,
                borderRadius: 16,
                boxShadow: "0 12px 40px rgba(28,28,28,0.08)",
                height: 88,
                overflow: "hidden",
                width: 88,
              }}
            >
              <Img
                src={staticFile(item.src)}
                style={{ height: "100%", objectFit: "cover", width: "100%" }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function CyclingSteps({
  steps,
  intervalFrames,
}: {
  steps: string[];
  intervalFrames: number;
}) {
  const frame = useCurrentFrame();
  const active = Math.min(steps.length - 1, Math.floor(frame / intervalFrames));
  const stepProgress = (frame % intervalFrames) / intervalFrames;
  const cursorY = active * 74 + interpolate(stepProgress, [0, 0.35, 1], [0, 8, 0], clamp);

  return (
    <div style={{ position: "relative" }}>
      <div
        style={{
          background: COLORS.text,
          borderRadius: 999,
          height: 52,
          left: -8,
          opacity: 0.08,
          position: "absolute",
          top: cursorY,
          transition: "none",
          width: "calc(100% + 16px)",
        }}
      />
      <div
        style={{
          background: COLORS.text,
          borderRadius: 999,
          height: 8,
          left: -22,
          position: "absolute",
          top: cursorY + 22,
          width: 8,
        }}
      />
      {steps.map((step, index) => {
        const isActive = index === active;
        const rowSpring = spring({
          frame: frame - index * 4,
          fps: 30,
          config: { damping: 200 },
        });
        const rowScale = isActive
          ? interpolate(stepProgress, [0, 0.2, 1], [1, 1.02, 1], clamp)
          : 1;

        return (
          <div
            key={step}
            style={{
              alignItems: "center",
              background: isActive ? COLORS.text : "transparent",
              border: `1px solid ${COLORS.accent}`,
              borderRadius: 16,
              color: isActive ? COLORS.bg : COLORS.text,
              display: "flex",
              fontFamily: "ui-sans-serif, system-ui, sans-serif",
              fontSize: 20,
              justifyContent: "space-between",
              marginBottom: 10,
              opacity: interpolate(rowSpring, [0, 1], [0, 1], clamp),
              padding: "16px 20px",
              transform: `scale(${rowScale})`,
            }}
          >
            <span>{step}</span>
            <span style={{ opacity: 0.5 }}>{String(index + 1).padStart(2, "0")}</span>
          </div>
        );
      })}
    </div>
  );
}

export function InteractivePills({
  labels,
  intervalFrames,
}: {
  labels: string[];
  intervalFrames: number;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const active = Math.floor(frame / intervalFrames) % labels.length;

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 12 }}>
      {labels.map((label, index) => {
        const isActive = index === active;
        const pop = spring({
          frame: frame - index * 5,
          fps,
          config: { damping: 14, stiffness: 160 },
        });
        const pulse = isActive
          ? interpolate(Math.sin(frame / 8), [-1, 1], [1, 1.06], clamp)
          : 1;

        return (
          <span
            key={label}
            style={{
              background: isActive ? COLORS.text : COLORS.bg,
              border: `1px solid ${isActive ? COLORS.text : COLORS.accent}`,
              borderRadius: 999,
              color: isActive ? COLORS.bg : COLORS.text,
              display: "inline-block",
              fontFamily: "ui-sans-serif, system-ui, sans-serif",
              fontSize: 18,
              opacity: interpolate(pop, [0, 1], [0, 1], clamp),
              padding: "10px 18px",
              transform: `scale(${pulse})`,
            }}
          >
            {label}
          </span>
        );
      })}
    </div>
  );
}

export function KenBurnsImage({
  src,
  zoom = 1.08,
  panX = -12,
}: {
  src: string;
  zoom?: number;
  panX?: number;
}) {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 120], [1, zoom], clamp);
  const x = interpolate(frame, [0, 120], [0, panX], clamp);

  return (
    <Img
      src={staticFile(src)}
      style={{
        height: "100%",
        objectFit: "cover",
        transform: `scale(${scale}) translateX(${x}px)`,
        width: "100%",
      }}
    />
  );
}

export function DeliveryTile({
  label,
  src,
  delay,
  isActive,
}: {
  label: string;
  src: string;
  delay: number;
  isActive: boolean;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({
    frame: frame - delay,
    fps,
    config: { damping: 16, stiffness: 130 },
  });
  const lift = isActive ? interpolate(Math.sin(frame / 10), [-1, 1], [0, -6], clamp) : 0;
  const scale = interpolate(enter, [0, 1], [0.85, isActive ? 1.04 : 1], clamp);

  return (
    <div style={{ opacity: interpolate(enter, [0, 1], [0, 1], clamp), transform: `translateY(${lift}px)` }}>
      <div
        style={{
          border: isActive ? `2px solid ${COLORS.text}` : `1px solid ${COLORS.accent}`,
          borderRadius: 18,
          boxShadow: isActive ? "0 20px 50px rgba(28,28,28,0.12)" : "none",
          height: 220,
          overflow: "hidden",
          transform: `scale(${scale})`,
        }}
      >
        <Img
          src={staticFile(src)}
          style={{ height: "100%", objectFit: "cover", width: "100%" }}
        />
      </div>
      <p
        style={{
          color: isActive ? COLORS.text : COLORS.muted,
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
          fontSize: 16,
          fontWeight: isActive ? 600 : 400,
          marginTop: 10,
          textAlign: "center",
        }}
      >
        {label}
      </p>
    </div>
  );
}
