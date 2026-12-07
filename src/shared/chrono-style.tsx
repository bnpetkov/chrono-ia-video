// Shared look for the new 3-minute Chrono IA format: "Dark Tech / Studio" —
// dark background, electric-blue accent, a top progress bar, and per-episode
// subtitle safe zones. Font loading is generic, so it's reused from style.tsx
// instead of duplicated here (see that file's useMontserrat).
import React, { useMemo } from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

import { FONT, useMontserrat } from "./style";
import { groupCaptionWords } from "./caption-grouping";

export { FONT, useMontserrat };

export type Orientation = "portrait" | "landscape";

export function getMeta(orientation: Orientation) {
  return orientation === "portrait"
    ? { width: 1080, height: 1920, fps: 60 }
    : { width: 1920, height: 1080, fps: 60 };
}

export const PALETTE = {
  bg: "#0B0F19",
  accent: "#3B82F6",
  text: "#F8FAFC",
  textDim: "rgba(248,250,252,0.6)",
  cardBg: "#121826",
  cardBorder: "rgba(59,130,246,0.35)",
};

// Bottom-third safe zone for captions, above the TikTok/Reels button column
// on a portrait frame; a plain lower-third on a landscape (YouTube) frame.
export const CAPTION_TOP: Record<Orientation, number> = {
  portrait: 1230,
  landscape: 900,
};

export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const glowX = 50 + Math.sin(frame / 90) * 12;
  const glowY = 32 + Math.cos(frame / 110) * 10;
  return (
    <AbsoluteFill style={{ background: PALETTE.bg }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${glowX}% ${glowY}%, rgba(59,130,246,0.22), transparent 60%)`,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />
    </AbsoluteFill>
  );
};

export function ProgressBar({ durationInFrames }: { durationInFrames: number }) {
  const frame = useCurrentFrame();
  const progress = Math.min(1, frame / Math.max(1, durationInFrames - 1));
  return (
    <div
      style={{
        position: "absolute", top: 48, left: 48, right: 48, height: 10, borderRadius: 6,
        background: "rgba(255,255,255,0.12)", overflow: "hidden",
      }}
    >
      <div style={{ width: `${progress * 100}%`, height: "100%", borderRadius: 6, background: PALETTE.accent }} />
    </div>
  );
}

export type CaptionWord = { text: string; startMs: number; endMs: number };

function buildChunks(words: CaptionWord[]) {
  return groupCaptionWords(words, (w) => w.startMs, (w) => w.endMs);
}

// Generic version of style.tsx's Captions: takes the episode's own
// captions.json as `words` instead of importing one fixed file, so every
// chrono-ia-3min episode can plug in its own faster-whisper output.
export function Captions({ words, hideFrom, orientation }: { words: CaptionWord[]; hideFrom: number; orientation: Orientation }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chunks = useMemo(() => buildChunks(words), [words]);
  const ms = (frame * 1000) / fps;
  if (frame >= hideFrom) return null;
  const chunk = chunks.find((c) => ms >= c.words[0].startMs && ms < c.end);
  if (!chunk) return null;
  const chunkStartFrame = (chunk.words[0].startMs * fps) / 1000;
  const longest = Math.max(...chunk.words.map((w) => w.text.length));
  const fontSize = Math.min(104, 940 / (longest * 0.8));
  const inS = spring({ frame: frame - chunkStartFrame, fps, config: { damping: 14, stiffness: 220 } });
  return (
    <div
      style={{
        position: "absolute", top: CAPTION_TOP[orientation], left: 50, right: 50, display: "flex",
        flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: "6px 18px",
        transform: `translateY(${(1 - inS) * 30}px)`, opacity: inS,
      }}
    >
      {chunk.words.map((w, i) => {
        const wStartFrame = (w.startMs * fps) / 1000;
        const next = chunk.words[i + 1];
        const nextStartFrame = next ? (next.startMs * fps) / 1000 : Infinity;
        const active = frame >= wStartFrame && frame < nextStartFrame;
        const pop = spring({ frame: frame - wStartFrame, fps, config: { damping: 10, stiffness: 260 } });
        const scale = active ? interpolate(pop, [0, 1], [1.3, 1]) : 1;
        return (
          <span
            key={i}
            style={{
              fontFamily: FONT, fontWeight: 900, fontSize, lineHeight: 1.15,
              padding: "4px 18px", borderRadius: 18,
              background: active ? PALETTE.accent : "transparent",
              color: PALETTE.text,
              WebkitTextStroke: active ? "0px" : "12px #000000",
              paintOrder: "stroke fill",
              transform: `scale(${scale})`,
              display: "inline-block",
              boxShadow: active ? "0 10px 0 rgba(0,0,0,0.35)" : "none",
              textShadow: active ? "none" : "0 8px 0 rgba(0,0,0,0.35)",
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
}

// Slight punch-in on each new caption chunk, to sell CaptureBox footage as
// "alive" instead of a static recording — see the Dark Tech visual rule.
export function usePunchZoom(words: CaptionWord[], hideFrom: number): number {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chunks = useMemo(() => buildChunks(words), [words]);
  return useMemo(() => {
    if (frame >= hideFrom) return 1;
    const chunk = chunks.find((c) => {
      const startFrame = (c.words[0].startMs * fps) / 1000;
      return frame >= startFrame && frame < startFrame + 10;
    });
    if (!chunk) return 1;
    const startFrame = (chunk.words[0].startMs * fps) / 1000;
    return interpolate(frame, [startFrame, startFrame + 4, startFrame + 10], [1, 1.06, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }, [frame, fps, hideFrom, chunks]);
}
