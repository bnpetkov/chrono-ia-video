// Ported from ~/chrono-style-test/src/StyleTest.tsx ("style-jaune"): same
// Background, header and caption look and motion, adapted to read this
// video's own captions.json instead of a fixed script, and to run once as
// global overlays instead of once per (here, 30fps) composition.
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

import captions from "./captions.json";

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

export function Header({ title, hideFrom }: { title: string; hideFrom: number }) {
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
          {title}
        </div>
      </div>
    </>
  );
}

type Word = { text: string; start: number; end: number };
type Chunk = { words: Word[]; end: number };

// Groups the word-level captions.json into short, punchy 1-3 word lines, the
// way StyleTest's hand-written CHUNKS reads: a new line opens on dead air
// over 400ms, on trailing punctuation, or after 3 words.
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
        position: "absolute", top: 1230, left: 50, right: 50, display: "flex", flexWrap: "wrap",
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
        // transform:scale doesn't reserve layout space, so the enlarged pill
        // can visually cover the previous word; reserve that extra width with
        // real margin (on top of the flex gap) instead.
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

const DocCard: React.FC = () => (
  <div
    style={{
      width: 400, height: 520, background: "#FFFFFF", borderRadius: 36, padding: 36,
      boxShadow: "0 24px 50px rgba(0,0,0,0.25)", display: "flex", flexDirection: "column", gap: 22,
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
      <div
        style={{
          background: PALETTE.hiBg, color: "#FFF", fontFamily: FONT, fontWeight: 900, fontSize: 32,
          padding: "10px 18px", borderRadius: 14,
        }}
      >
        PDF
      </div>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, color: INK }}>Biologie</div>
    </div>
    {[1, 0.92, 0.97, 0.7, 0.95, 0.85, 0.6].map((w, i) => (
      <div key={i} style={{ height: 20, width: `${w * 100}%`, background: "#E6E6EA", borderRadius: 10 }} />
    ))}
  </div>
);

const PodcastCard: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        width: 420, height: 420, borderRadius: "50%", background: "#FFFFFF",
        boxShadow: "0 24px 50px rgba(0,0,0,0.25)", display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", gap: 18,
      }}
    >
      <svg width="170" height="150" viewBox="0 0 190 170">
        <path d="M25 110 V90 a70 70 0 0 1 140 0 V110" fill="none" stroke={INK} strokeWidth="18" strokeLinecap="round" />
        <rect x="10" y="98" width="46" height="66" rx="16" fill={PALETTE.hiBg} />
        <rect x="134" y="98" width="46" height="66" rx="16" fill={PALETTE.hiBg} />
      </svg>
      <div style={{ display: "flex", alignItems: "center", gap: 10, height: 70 }}>
        {Array.from({ length: 9 }).map((_, i) => {
          const h = 16 + Math.abs(Math.sin(frame / 4 + i * 0.9)) * 52;
          return <div key={i} style={{ width: 12, height: h, borderRadius: 6, background: INK }} />;
        })}
      </div>
    </div>
  );
};

/** Hook visual: a document turns into a podcast, like StyleTest's
 * CenterVisual — ported here fps-aware (frame thresholds as fractions of
 * `durationInFrames`) since this video runs at 60fps, not StyleTest's 30. */
export function DocToPodcast({ durationInFrames }: { durationInFrames: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - 2, fps, config: { damping: 12 } });
  const splitAt = durationInFrames * 0.32;
  const podAt = durationInFrames * 0.36;
  const stickerAt = durationInFrames * 0.62;
  const split = spring({ frame: frame - splitAt, fps, config: { damping: 14, stiffness: 120 } });
  const pod = spring({ frame: frame - podAt, fps, config: { damping: 9, stiffness: 150 } });
  const sticker = spring({ frame: frame - stickerAt, fps, config: { damping: 8, stiffness: 200 } });
  const bob = Math.sin(frame / 10) * 10;

  const docX = interpolate(split, [0, 1], [0, -270]);
  const docScale = interpolate(split, [0, 1], [1, 0.62]);
  const docRot = interpolate(split, [0, 1], [-5, -10]);
  const docY = (1 - enter) * 500 + bob;

  const arrowStart = splitAt + 6;
  const arrow = interpolate(frame, [arrowStart, arrowStart + 14], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ transform: `translate(${docX}px, ${docY}px) scale(${docScale}) rotate(${docRot}deg)` }}>
          <DocCard />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <svg width="160" height="80" viewBox="0 0 160 80" style={{ transform: "translateX(-40px)", opacity: arrow }}>
          <path d={`M10 40 H${10 + 110 * arrow}`} stroke={INK} strokeWidth="16" strokeLinecap="round" />
          <path
            d="M110 15 L140 40 L110 65"
            fill="none" stroke={INK} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round"
            opacity={arrow > 0.8 ? 1 : 0}
          />
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ transform: `translate(210px, ${-bob}px) scale(${pod})` }}>
          <PodcastCard />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            transform: `translate(270px, -215px) scale(${interpolate(sticker, [0, 1], [2.6, 1])}) rotate(10deg)`,
            opacity: sticker > 0.02 ? 1 : 0,
            background: PALETTE.sticker, color: PALETTE.stickerText, fontFamily: FONT, fontWeight: 900, fontSize: 48,
            padding: "14px 26px", borderRadius: 20, border: `6px solid ${INK}`,
            boxShadow: "0 10px 0 rgba(0,0,0,0.25)",
          }}
        >
          GRATUIT
        </div>
      </AbsoluteFill>
    </div>
  );
}

const SourceChip: React.FC<{ color: string; label: string; x: number; y: number; rot: number; delay: number }> = ({
  color, label, x, y, rot, delay,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const in_ = spring({ frame: frame - delay, fps, config: { damping: 11, stiffness: 140 } });
  const bob = Math.sin((frame - delay) / 14) * 8;
  return (
    <div
      style={{
        position: "absolute",
        left: x, top: y + bob,
        opacity: in_,
        transform: `translate(-50%, -50%) scale(${in_}) rotate(${rot}deg)`,
        background: color, color: "#FFFFFF", fontFamily: FONT, fontWeight: 900, fontSize: 30,
        padding: "14px 22px", borderRadius: 18, border: `5px solid ${INK}`,
        boxShadow: "0 8px 0 rgba(0,0,0,0.22)", whiteSpace: "nowrap",
      }}
    >
      {label}
    </div>
  );
};

/** Intro visual: a NotebookLM wordmark card slowly zooms in while PDF, link
 * and YouTube source chips fly in one after another (roughly every 2s), so
 * the scene keeps moving instead of sitting on static text alone. */
export function NotebookLmIntroVisual({ durationInFrames }: { durationInFrames: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 13 } });
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.08]);
  return (
    <div style={{ position: "relative", width: 760, height: 460 }}>
      <SourceChip color="#E3123A" label="PDF" x={60} y={70} rot={-10} delay={18} />
      <SourceChip color="#1A73E8" label="🔗 lien" x={700} y={90} rot={8} delay={130} />
      <SourceChip color="#FF0000" label="▶ YouTube" x={660} y={400} rot={-6} delay={245} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            opacity: enter,
            transform: `scale(${enter * zoom})`,
            background: "#FFFFFF", borderRadius: 32, padding: "40px 56px",
            display: "flex", alignItems: "center", gap: 24,
            boxShadow: "0 24px 50px rgba(0,0,0,0.25)",
          }}
        >
          <div
            style={{
              width: 88, height: 88, borderRadius: 22, background: INK,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            <div style={{ width: 36, height: 36, borderRadius: "50%", border: `7px solid ${PALETTE.hiBg}`, borderBottomColor: "transparent" }} />
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 52, color: INK }}>NotebookLM</div>
        </div>
      </AbsoluteFill>
    </div>
  );
}

/** A quick 1 -> 1.06 -> 1 punch on every new caption line, like StyleTest's
 * camera punch on key words — generalised from fixed frame numbers to
 * whichever chunk is starting now. */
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
