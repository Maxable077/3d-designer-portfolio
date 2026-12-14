// Generates the hero videos and posters, the share images, the app icons and src/data/media.ts.
// Run: node scripts/generate-media.mjs [--skip-video]
// Writes only public/media/**, src/app/icon.png, src/app/apple-icon.png and
// src/data/media.ts. Never touches the originals in public/ and deletes nothing.

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = path.join(ROOT, "public");
const MEDIA = path.join(PUBLIC, "media");
const SKIP_VIDEO = process.argv.includes("--skip-video");

const HERO_SOURCE = path.join(PUBLIC, "hero-video-combined.mp4");
// 8.1s is the front view of the machine where the gauge and the AURORA wordmark
// both sit inside the 4:5 phone crop (the spec's default of 5.0 opens on a close-up).
const HERO_START_SEC = Number(process.env.HERO_START_SEC ?? 8.1);
const HERO_MAX_SEC = process.env.HERO_MAX_SEC ? Number(process.env.HERO_MAX_SEC) : null;
const MIN_LOOP_SEC = 10;
const MAX_CRF = 28;

// A changed video gets a new version in its name: /media/ is cached for a year.
const HERO = {
  poster: "/media/hero-aurora-v1-poster.jpg",
  posterMobile: "/media/hero-aurora-v1-poster-mobile.jpg",
  video: "/media/hero-aurora-v1-1120.mp4",
  videoMobile: "/media/hero-aurora-v1-576.mp4",
};

const VIDEO_JOBS = [
  { out: HERO.video, poster: HERO.poster, crop: "1120:630:0:45", crf: 24, budget: 3_000_000 },
  { out: HERO.videoMobile, poster: HERO.posterMobile, crop: "576:720:352:0", crf: 26, budget: 1_500_000 },
];

// Share images (og:image): 1200x630 crops of the project heroes, written as
// /media/og-<name>-v1.jpg. This script cannot read src/data/projects.ts, so the names
// repeat the project slugs by hand; src/lib/seo.ts builds the same file names.
// "position" is the sharp crop anchor for a hero that a centred crop would cut badly.
const SHARE_IMAGES = [
  { name: "default", source: "/project-espresso-v2.png" },
  { name: "aurora-espresso", source: "/project-espresso-v2.png" },
  { name: "forma-chair", source: "/project-forma-chair-v2.png" },
  { name: "luma-light", source: "/project-luma-light-v2.png" },
  { name: "nova-pack", source: "/project-nova-hero.png" },
  { name: "linea-kitchen", source: "/project-linea-kitchen-v2.png" },
  { name: "nolde-earbuds", source: "/project-nolde-hero.jpg" },
  { name: "timber-robot-cell", source: "/project-robotfabriek-hero.jpg" },
  { name: "forest-villa", source: "/project-villa-hero.jpg" },
];

const ICON_SOURCE = path.join(PUBLIC, "populique-app-icon-primary.svg");
const PAPER = "#FAF9F6";
// The background of the icon artwork itself, so the maskable icon has no visible seam.
const ICON_GROUND = "#F3EFE8";
const ICON_FILES = new Set(["icon-192.png", "icon-512.png", "icon-maskable-512.png"]);
// Working files (drafts, review rounds) are never listed: the manifest is published with the site.
const NOT_FOR_PUBLICATION = /(^|[-_.])(draft|review|wip)([-_.]|$)/i;

const abs = (publicPath) => path.join(PUBLIC, ...publicPath.split("/").filter(Boolean));

function ffmpeg(args) {
  return execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], {
    maxBuffer: 64 * 1024 * 1024,
  });
}

function sourceDuration() {
  const out = execFileSync("ffprobe", [
    "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", HERO_SOURCE,
  ]);
  return Number(String(out).trim());
}

function encode(job, crf, seconds) {
  ffmpeg([
    "-ss", String(HERO_START_SEC), "-i", HERO_SOURCE, "-t", seconds.toFixed(2),
    "-vf", `crop=${job.crop}`, "-an",
    "-c:v", "libx264", "-preset", "slow", "-crf", String(crf), "-pix_fmt", "yuv420p",
    "-movflags", "+faststart", abs(job.out),
  ]);
  return statSync(abs(job.out)).size;
}

async function buildVideos() {
  const available = sourceDuration() - HERO_START_SEC;
  const full = HERO_MAX_SEC ? Math.min(HERO_MAX_SEC, available) : available;
  for (const job of VIDEO_JOBS) {
    let crf = job.crf;
    let seconds = full;
    let size = encode(job, crf, seconds);
    while (size > job.budget && crf < MAX_CRF) size = encode(job, ++crf, seconds);
    while (size > job.budget && seconds > MIN_LOOP_SEC) {
      seconds = Math.max(MIN_LOOP_SEC, seconds - 1);
      size = encode(job, crf, seconds);
    }
    const frame = ffmpeg(["-i", abs(job.out), "-frames:v", "1", "-f", "image2pipe", "-c:v", "png", "-"]);
    await sharp(frame).jpeg({ quality: 82, mozjpeg: true }).toFile(abs(job.poster));
    console.log(`${job.out}  ${(size / 1024).toFixed(0)} KB  crf ${crf}  ${seconds.toFixed(1)}s`);
  }
}

async function buildShareImages() {
  for (const job of SHARE_IMAGES) {
    const out = `/media/og-${job.name}-v1.jpg`;
    await sharp(abs(job.source))
      .resize(1200, 630, { fit: "cover", position: job.position ?? "centre" })
      .jpeg({ quality: 80, mozjpeg: true })
      .toFile(abs(out));
    console.log(`${out}  ${(statSync(abs(out)).size / 1024).toFixed(0)} KB`);
  }
}

async function renderIcon(size, { padding = 0, background = null } = {}) {
  const inner = Math.round(size * (1 - padding * 2));
  const art = await sharp(ICON_SOURCE, { density: 600 }).resize(inner, inner).png().toBuffer();
  if (!background) return art;
  return sharp({ create: { width: size, height: size, channels: 4, background } })
    .composite([{ input: art, gravity: "centre" }])
    .png()
    .toBuffer();
}

async function buildIcons() {
  const targets = [
    [path.join(ROOT, "src", "app", "icon.png"), await renderIcon(512)],
    [path.join(ROOT, "src", "app", "apple-icon.png"), await renderIcon(180, { padding: 0.12, background: PAPER })],
    [path.join(MEDIA, "icon-192.png"), await renderIcon(192)],
    [path.join(MEDIA, "icon-512.png"), await renderIcon(512)],
    [path.join(MEDIA, "icon-maskable-512.png"), await renderIcon(512, { padding: 0.2, background: ICON_GROUND })],
  ];
  for (const [file, buffer] of targets) writeFileSync(file, buffer);
}

const hex = (n) => Math.round(n).toString(16).padStart(2, "0");

async function describe(file) {
  const image = sharp(file);
  const { width, height } = await image.metadata();
  const blur = await sharp(file).resize(16).webp({ quality: 40 }).toBuffer();
  const { dominant } = await sharp(file).stats();
  return {
    width,
    height,
    blurDataURL: `data:image/webp;base64,${blur.toString("base64")}`,
    color: `#${hex(dominant.r)}${hex(dominant.g)}${hex(dominant.b)}`,
  };
}

async function buildManifest() {
  const entries = [];
  for (const [dir, prefix] of [[PUBLIC, "/"], [MEDIA, "/media/"]]) {
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir).sort()) {
      if (!/\.(png|jpe?g|webp)$/i.test(name) || ICON_FILES.has(name) || NOT_FOR_PUBLICATION.test(name)) continue;
      try {
        entries.push([prefix + name, await describe(path.join(dir, name))]);
      } catch (error) {
        console.warn(`skipped ${prefix + name}: ${error.message}`);
      }
    }
  }

  const rows = entries
    .map(
      ([key, m]) =>
        `  ${JSON.stringify(key)}: { width: ${m.width}, height: ${m.height}, color: ${JSON.stringify(m.color)}, blurDataURL: ${JSON.stringify(m.blurDataURL)} },`,
    )
    .join("\n");

  const source = `// GENERATED by scripts/generate-media.mjs. Do not edit by hand; run "node scripts/generate-media.mjs".
// Server-only data: never import this file from a client component (it would ship the blur strings).

export type MediaImage = { width: number; height: number; blurDataURL: string; color: string };

export const mediaImages: Record<string, MediaImage> = {
${rows}
};

export function getMedia(src: string): MediaImage {
  const media = mediaImages[src];
  if (!media) {
    throw new Error(
      \`No media entry for "\${src}". Add the file to public/ and run "node scripts/generate-media.mjs".\`,
    );
  }
  return media;
}

export const HERO_MEDIA = {
  poster: ${JSON.stringify(HERO.poster)},
  posterMobile: ${JSON.stringify(HERO.posterMobile)},
  video: ${JSON.stringify(HERO.video)},
  videoMobile: ${JSON.stringify(HERO.videoMobile)},
} as const;
`;
  writeFileSync(path.join(ROOT, "src", "data", "media.ts"), source);
  console.log(`src/data/media.ts  ${entries.length} images`);
}

mkdirSync(MEDIA, { recursive: true });
if (!SKIP_VIDEO) await buildVideos();
await buildShareImages();
await buildIcons();
await buildManifest();
