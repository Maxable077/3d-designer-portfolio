import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  Video,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ASSETS, COLORS, FPS, SCENES } from "./constants";
import {
  BodyCopy,
  CyclingSteps,
  DeliveryTile,
  FadeIn,
  Headline,
  InteractivePills,
  KenBurnsImage,
  LogoHero,
  OrbitThumbs,
  SceneLayout,
  SpringIn,
  StepBadge,
} from "./components/SceneUi";

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

function SituationScene() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const copyReveal = spring({
    frame: frame - fps * 2.2,
    fps,
    config: { damping: 200 },
  });
  const copyY = interpolate(copyReveal, [0, 1], [24, 0], clamp);
  const copyOpacity = interpolate(copyReveal, [0, 1], [0, 1], clamp);

  const orbitItems = [
    { src: ASSETS.formaChair, label: "Furniture" },
    { src: ASSETS.espresso, label: "Appliances" },
    { src: ASSETS.cosmetics, label: "Beauty" },
  ];

  return (
    <AbsoluteFill style={{ background: COLORS.bg }}>
      <SceneLayout>
        <div
          style={{
            alignItems: "center",
            display: "flex",
            flexDirection: "column",
            gap: 8,
            position: "relative",
          }}
        >
          <div style={{ position: "relative", zIndex: 2 }}>
            <LogoHero logoSrc={ASSETS.logo} />
          </div>
          <div style={{ marginTop: -48, position: "relative", zIndex: 1 }}>
            <OrbitThumbs items={orbitItems} radius={240} />
          </div>
        </div>
        <div style={{ marginTop: 8, opacity: copyOpacity, transform: `translateY(${copyY}px)` }}>
          <BodyCopy muted size={24}>
            You have a product worth showing.
          </BodyCopy>
        </div>
        <div style={{ opacity: copyOpacity, transform: `translateY(${copyY}px)` }}>
          <Headline size={56}>No studio. No rush.</Headline>
        </div>
        <div style={{ opacity: copyOpacity, transform: `translateY(${copyY}px)` }}>
          <BodyCopy muted>Photorealistic product CGI for launches, PDPs and campaigns.</BodyCopy>
        </div>
      </SceneLayout>
    </AbsoluteFill>
  );
}

function BriefScene() {
  const frame = useCurrentFrame();
  const steps = [
    "What are we visualizing?",
    "What can you share today?",
    "Which outputs are on your radar?",
    "Review your draft brief",
  ];
  const buttonPulse = interpolate(Math.sin(frame / 12), [-1, 1], [1, 1.03], clamp);

  return (
    <AbsoluteFill style={{ background: COLORS.bgAlt }}>
      <div
        style={{
          display: "grid",
          gap: 48,
          gridTemplateColumns: "1fr 1fr",
          height: "100%",
          padding: "80px 100px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 20, justifyContent: "center" }}>
          <SpringIn>
            <StepBadge label="01 — Shape your brief" />
          </SpringIn>
          <SpringIn delay={8}>
            <Headline size={52}>Start on populique.com</Headline>
          </SpringIn>
          <SpringIn delay={16}>
            <BodyCopy muted size={24}>
              Sketch your scope in a few steps. Not sure yet? That&apos;s fine — skip what you
              don&apos;t know.
            </BodyCopy>
          </SpringIn>
        </div>
        <SpringIn delay={12}>
          <div
            style={{
              background: COLORS.bg,
              border: `1px solid ${COLORS.accent}`,
              borderRadius: 28,
              display: "flex",
              flexDirection: "column",
              gap: 4,
              justifyContent: "center",
              padding: 36,
            }}
          >
            <CyclingSteps steps={steps} intervalFrames={FPS * 2.5} />
            <div
              style={{
                background: COLORS.text,
                borderRadius: 999,
                color: COLORS.bg,
                fontFamily: "ui-sans-serif, system-ui, sans-serif",
                fontSize: 18,
                fontWeight: 600,
                marginTop: 12,
                padding: "14px 22px",
                textAlign: "center",
                transform: `scale(${buttonPulse})`,
              }}
            >
              Send brief for a quote
            </div>
          </div>
        </SpringIn>
      </div>
    </AbsoluteFill>
  );
}

function AlignmentScene() {
  return (
    <AbsoluteFill style={{ background: COLORS.bg }}>
      <SceneLayout align="left">
        <SpringIn>
          <StepBadge label="02 — Tailored proposal" />
        </SpringIn>
        <SpringIn delay={10}>
          <Headline size={52}>We align before we build</Headline>
        </SpringIn>
        <SpringIn delay={18}>
          <BodyCopy muted size={24}>
            You receive a tailored proposal — usually within one business day. Then we lock the
            visual goal: where assets will live and what you need to share.
          </BodyCopy>
        </SpringIn>
        <InteractivePills
          labels={["Website / PDP", "Campaign", "Investor deck", "References & mood"]}
          intervalFrames={FPS * 2}
        />
      </SceneLayout>
    </AbsoluteFill>
  );
}

function ClayScene() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const morph = interpolate(frame, [0, FPS * 8], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const grayscale = interpolate(morph, [0, 1], [1, 0]);
  const approvePop = spring({
    frame: frame - FPS * 5,
    fps,
    config: { damping: 12, stiffness: 180 },
  });
  const checkScale = interpolate(approvePop, [0, 1], [0, 1], clamp);
  const scanY = interpolate(frame % (FPS * 2), [0, FPS * 2], [0, 100], clamp);

  return (
    <AbsoluteFill style={{ background: COLORS.bgAlt }}>
      <div
        style={{
          display: "grid",
          gap: 48,
          gridTemplateColumns: "1fr 1fr",
          height: "100%",
          padding: "80px 100px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 20, justifyContent: "center" }}>
          <SpringIn>
            <StepBadge label="03 — Model & layout" />
          </SpringIn>
          <SpringIn delay={10}>
            <Headline size={52}>You approve the clay</Headline>
          </SpringIn>
          <SpringIn delay={18}>
            <BodyCopy muted size={24}>
              We build the model and set the cameras. You review shape and composition before we
              invest in materials and lighting.
            </BodyCopy>
          </SpringIn>
        </div>
        <SpringIn delay={12}>
          <div
            style={{
              borderRadius: 28,
              height: 520,
              overflow: "hidden",
              position: "relative",
              width: "100%",
            }}
          >
            <Img
              src={staticFile(ASSETS.formaChair)}
              style={{
                filter: `grayscale(${grayscale}) contrast(${1 + (1 - morph) * 0.15})`,
                height: "100%",
                objectFit: "cover",
                transform: `scale(${interpolate(morph, [0, 1], [1.02, 1], clamp)})`,
                width: "100%",
              }}
            />
            {morph < 0.55 ? (
              <div
                style={{
                  background: "linear-gradient(180deg, transparent, rgba(28,28,28,0.25), transparent)",
                  height: "18%",
                  left: 0,
                  position: "absolute",
                  top: `${scanY}%`,
                  width: "100%",
                }}
              />
            ) : null}
            <div
              style={{
                alignItems: "center",
                background: "rgba(28,28,28,0.82)",
                borderRadius: 999,
                bottom: 24,
                color: COLORS.bg,
                display: "flex",
                fontFamily: "ui-sans-serif, system-ui, sans-serif",
                fontSize: 16,
                gap: 10,
                left: 24,
                padding: "10px 16px",
                position: "absolute",
              }}
            >
              {morph >= 0.5 ? (
                <span
                  style={{
                    alignItems: "center",
                    background: "#174338",
                    borderRadius: 999,
                    display: "inline-flex",
                    height: 22,
                    justifyContent: "center",
                    transform: `scale(${checkScale})`,
                    width: 22,
                  }}
                >
                  ✓
                </span>
              ) : null}
              {morph < 0.5 ? "Clay review" : "Approved → refining look"}
            </div>
          </div>
        </SpringIn>
      </div>
    </AbsoluteFill>
  );
}

function LookDevScene() {
  const frame = useCurrentFrame();
  const panelShift = interpolate(frame, [0, FPS * 10], [0, -8], clamp);

  return (
    <AbsoluteFill style={{ background: COLORS.bg }}>
      <SceneLayout>
        <SpringIn>
          <StepBadge label="04 — Materials & light" />
        </SpringIn>
        <SpringIn delay={8}>
          <Headline size={52}>Until it feels tactile</Headline>
        </SpringIn>
        <div
          style={{
            display: "grid",
            gap: 20,
            gridTemplateColumns: "1.2fr 0.8fr",
            height: 460,
            marginTop: 12,
            transform: `translateX(${panelShift}px)`,
            width: "100%",
          }}
        >
          <SpringIn delay={14}>
            <div style={{ borderRadius: 24, height: 460, overflow: "hidden", position: "relative" }}>
              <KenBurnsImage src={ASSETS.lifestyle} zoom={1.1} panX={-16} />
            </div>
          </SpringIn>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <SpringIn delay={20}>
              <div style={{ borderRadius: 20, flex: 1, height: 222, overflow: "hidden" }}>
                <KenBurnsImage src={ASSETS.formaDetail} zoom={1.12} panX={10} />
              </div>
            </SpringIn>
            <SpringIn delay={26}>
              <div style={{ borderRadius: 20, flex: 1, height: 222, overflow: "hidden" }}>
                <Video
                  src={staticFile(ASSETS.animation)}
                  style={{ height: "100%", objectFit: "cover", width: "100%" }}
                  muted
                />
              </div>
            </SpringIn>
          </div>
        </div>
      </SceneLayout>
    </AbsoluteFill>
  );
}

function DeliveryScene() {
  const frame = useCurrentFrame();
  const tiles = [
    { label: "Silo stills", src: ASSETS.formaChair },
    { label: "Lifestyle", src: ASSETS.lifestyle },
    { label: "Detail", src: ASSETS.formaDetail },
    { label: "Motion", src: ASSETS.espresso },
  ];
  const activeTile = Math.floor(frame / (FPS * 2.2)) % tiles.length;

  return (
    <AbsoluteFill style={{ background: COLORS.bgAlt }}>
      <SceneLayout>
        <SpringIn>
          <StepBadge label="05 — Final delivery" />
        </SpringIn>
        <SpringIn delay={8}>
          <Headline size={52}>One model. Many outputs.</Headline>
        </SpringIn>
        <div
          style={{
            display: "grid",
            gap: 16,
            gridTemplateColumns: "repeat(4, 1fr)",
            marginTop: 12,
            width: "100%",
          }}
        >
          {tiles.map((tile, index) => (
            <DeliveryTile
              key={tile.label}
              delay={14 + index * 6}
              isActive={index === activeTile}
              label={tile.label}
              src={tile.src}
            />
          ))}
        </div>
      </SceneLayout>
    </AbsoluteFill>
  );
}

function CtaScene() {
  return (
    <AbsoluteFill style={{ background: COLORS.text }}>
      <SceneLayout>
        <SpringIn>
          <Img
            src={staticFile(ASSETS.logo)}
            style={{ filter: "invert(1)", height: 56, objectFit: "contain", width: 280 }}
          />
        </SpringIn>
        <SpringIn delay={12}>
          <h1
            style={{
              color: COLORS.bg,
              fontFamily: "ui-sans-serif, system-ui, sans-serif",
              fontSize: 58,
              fontWeight: 500,
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
              margin: 0,
            }}
          >
            Ready when you are.
          </h1>
        </SpringIn>
        <SpringIn delay={20}>
          <p
            style={{
              color: COLORS.bg,
              fontFamily: "ui-sans-serif, system-ui, sans-serif",
              fontSize: 28,
              margin: 0,
              opacity: 0.85,
            }}
          >
            Shape your brief at
          </p>
        </SpringIn>
        <SpringIn delay={26}>
          <p
            style={{
              color: COLORS.bg,
              fontFamily: "ui-sans-serif, system-ui, sans-serif",
              fontSize: 40,
              fontWeight: 600,
              letterSpacing: "-0.02em",
              margin: 0,
            }}
          >
            populique.com/pricing
          </p>
        </SpringIn>
      </SceneLayout>
    </AbsoluteFill>
  );
}

export function PopuliqueProcessVideo() {
  return (
    <AbsoluteFill style={{ background: COLORS.bg }}>
      <Sequence from={SCENES.situation.from} durationInFrames={SCENES.situation.duration}>
        <SituationScene />
      </Sequence>
      <Sequence from={SCENES.brief.from} durationInFrames={SCENES.brief.duration}>
        <BriefScene />
      </Sequence>
      <Sequence from={SCENES.alignment.from} durationInFrames={SCENES.alignment.duration}>
        <AlignmentScene />
      </Sequence>
      <Sequence from={SCENES.clay.from} durationInFrames={SCENES.clay.duration}>
        <ClayScene />
      </Sequence>
      <Sequence from={SCENES.lookDev.from} durationInFrames={SCENES.lookDev.duration}>
        <LookDevScene />
      </Sequence>
      <Sequence from={SCENES.delivery.from} durationInFrames={SCENES.delivery.duration}>
        <DeliveryScene />
      </Sequence>
      <Sequence from={SCENES.cta.from} durationInFrames={SCENES.cta.duration}>
        <CtaScene />
      </Sequence>
    </AbsoluteFill>
  );
}
