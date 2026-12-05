// Shared look for this video — same Background/Header/Captions motion as
// notebooklm-chrono-ia's style.tsx, trimmed to this video's own captions.json
// and without that episode's content-specific visuals (DocToPodcast etc.).
import React, { useEffect, useMemo, useState } from "react";
import {
  AbsoluteFill,
  Img,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// shortcut: Captions is wired to m1's own captions.json, not a prop; give it
// a captions-array argument when module 2 actually needs this shared file.
import captions from "../videos/apprendre-claude-m1/captions.json";

export const FONT = "ChronoMontserrat";
export const INK = "#111111";

export const PALETTE = {
  bgFrom: "#FFE14D",
  bgTo: "#FFB300",
  blob: "rgba(227,18,58,0.22)",
  barTrack: "rgba(0,0,0,0.15)",
  barFill: "#E3123A",
  hiBg: "#E3123A",
  hiText: "#FFFFFF",
  sticker: "#E3123A",
  stickerText: "#FFFFFF",
};

export function useMontserrat() {
  const [handle] = useState(() => delayRender("montserrat"));
  useEffect(() => {
    const faces = [700, 800, 900].map(
      (w) =>
        new FontFace(
          FONT,
          `url(${staticFile(`montserrat-latin-${w}-normal.woff2`)})`,
          { weight: String(w) },
        ),
    );
    Promise.all(faces.map((f) => f.load()))
      .then((loaded) => {
        loaded.forEach((f) => document.fonts.add(f));
        continueRender(handle);
      })
      .catch(() => continueRender(handle));
  }, [handle]);
}

export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const angle = 160 + frame * 0.25;
  const b1x = 200 + Math.sin(frame / 25) * 80;
  const b1y = 500 + Math.cos(frame / 30) * 60;
  const b2x = 880 + Math.cos(frame / 28) * 90;
  const b2y = 1400 + Math.sin(frame / 22) * 70;
  return (
    <AbsoluteFill
      style={{ background: `linear-gradient(${angle}deg, ${PALETTE.bgFrom}, ${PALETTE.bgTo})` }}
    >
      <div
        style={{
          position: "absolute", left: b1x - 300, top: b1y - 300, width: 600, height: 600,
          borderRadius: "50%", background: PALETTE.blob, filter: "blur(60px)",
        }}
      />
      <div
        style={{
          position: "absolute", left: b2x - 350, top: b2y - 350, width: 700, height: 700,
          borderRadius: "50%", background: PALETTE.blob, filter: "blur(70px)",
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.22) 3px, transparent 3px)",
          backgroundSize: "48px 48px",
          backgroundPosition: `0 ${-frame * 0.6}px`,
          opacity: 0.6,
        }}
      />
    </AbsoluteFill>
  );
};

export function Header({ week, episode, hideFrom }: { week: number; episode: number; hideFrom: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame >= hideFrom) return null;
  const inS = spring({ frame, fps, config: { damping: 14 } });
  const titleS = spring({ frame: frame - 4, fps, config: { damping: 10, stiffness: 160 } });
  const progress = Math.min(1, frame / (hideFrom - 1));
  return (
    <>
      <div
        style={{
          position: "absolute", top: 140, left: 70, display: "flex", alignItems: "center", gap: 22,
          opacity: inS, transform: `translateY(${(1 - inS) * -40}px)`,
        }}
      >
        <div
          style={{
            width: 104, height: 104, borderRadius: 28, background: "#FFFFFF",
            display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden",
            boxShadow: "0 10px 30px rgba(0,0,0,0.18)",
          }}
        >
          <Img src={staticFile("brand/chrono-ia-logo.png")} style={{ width: 150, height: 150 }} />
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 50, color: INK, letterSpacing: 3 }}>
          CHRONO IA
        </div>
      </div>
      <div
        style={{
          position: "absolute", top: 262, left: 70, right: 70, height: 16, borderRadius: 8,
          background: PALETTE.barTrack, overflow: "hidden",
        }}
      >
        <div style={{ width: `${progress * 100}%`, height: "100%", borderRadius: 8, background: PALETTE.barFill }} />
      </div>
      <div style={{ position: "absolute", top: 310, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            background: "#FFFFFF", color: INK, fontFamily: FONT, fontWeight: 900, fontSize: 48,
            padding: "20px 40px", borderRadius: 26, boxShadow: "0 14px 0 rgba(0,0,0,0.18)",
            transform: `scale(${titleS}) rotate(-2deg)`, whiteSpace: "nowrap",
          }}
        >
          {`Semaine ${week} · ${episode}/7`}
        </div>
      </div>
    </>
  );
}

type Word = { text: string; start: number; end: number };
type Chunk = { words: Word[]; end: number };

const CHUNKS: Chunk[] = (() => {
  const words = (captions as { text: string; startMs: number; endMs: number }[]).map((w) => ({
    text: w.text.trim(),
    start: w.startMs,
    end: w.endMs,
  }));
  const chunks: Chunk[] = [];
  let cur: Word[] = [];
  for (let i = 0; i < words.length; i++) {
    cur.push(words[i]);
    const next = words[i + 1];
    const gap = next ? next.start - words[i].end : Infinity;
    const endsSentence = /[.!?,]$/.test(words[i].text);
    if (!next || cur.length >= 3 || gap > 400 || endsSentence) {
      const end = next ? next.start : words[i].end + 500;
      chunks.push({ words: cur, end });
      cur = [];
    }
  }
  return chunks;
})();

export const CAPTION_TOP = 1230;

export function Captions({ hideFrom }: { hideFrom: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame * 1000) / fps;
  if (frame >= hideFrom) return null;
  const chunk = CHUNKS.find((c) => ms >= c.words[0].start && ms < c.end);
  if (!chunk) return null;
  const chunkStartFrame = (chunk.words[0].start * fps) / 1000;
  const longest = Math.max(...chunk.words.map((w) => w.text.length));
  const fontSize = Math.min(104, 940 / (longest * 0.8));
  const inS = spring({ frame: frame - chunkStartFrame, fps, config: { damping: 14, stiffness: 220 } });
  return (
    <div
      style={{
        position: "absolute", top: CAPTION_TOP, left: 50, right: 50, display: "flex", flexWrap: "wrap",
        justifyContent: "center", alignItems: "center", gap: "6px 18px",
        transform: `translateY(${(1 - inS) * 30}px)`, opacity: inS,
      }}
    >
      {chunk.words.map((w, i) => {
        const wStartFrame = (w.start * fps) / 1000;
        const next = chunk.words[i + 1];
        const nextStartFrame = next ? (next.start * fps) / 1000 : Infinity;
        const active = frame >= wStartFrame && frame < nextStartFrame;
        const pop = spring({ frame: frame - wStartFrame, fps, config: { damping: 10, stiffness: 260 } });
        const scale = active ? interpolate(pop, [0, 1], [1.3, 1]) : 1;
        const extraMargin = (scale - 1) * 150;
        return (
          <span
            key={i}
            style={{
              fontFamily: FONT, fontWeight: 900, fontSize, lineHeight: 1.15,
              padding: "4px 18px", borderRadius: 18,
              background: active ? PALETTE.hiBg : "transparent",
              color: active ? PALETTE.hiText : "#FFFFFF",
              WebkitTextStroke: active ? "0px" : "14px #111111",
              paintOrder: "stroke fill",
              transform: `scale(${scale}) rotate(${active ? -2 : 0}deg)`,
              margin: `0 ${extraMargin}px`,
              display: "inline-block",
              boxShadow: active ? "0 10px 0 rgba(0,0,0,0.25)" : "none",
              textShadow: active ? "none" : "0 8px 0 rgba(0,0,0,0.25)",
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
}

export function usePunchZoom(hideFrom: number): number {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return useMemo(() => {
    if (frame >= hideFrom) return 1;
    const chunk = CHUNKS.find((c) => {
      const startFrame = (c.words[0].start * fps) / 1000;
      return frame >= startFrame && frame < startFrame + 10;
    });
    if (!chunk) return 1;
    const startFrame = (chunk.words[0].start * fps) / 1000;
    return interpolate(frame, [startFrame, startFrame + 4, startFrame + 10], [1, 1.06, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }, [frame, fps, hideFrom]);
}
