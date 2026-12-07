import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";

import { Background, FONT, Header, INK, PALETTE, CAPTION_TOP } from "../../shared/style";
import beats from "./beats.json";

// Shooting script: real screen recordings drive every beat except the two
// text cards (2, 8). Each beat's length comes from its own recorded voice
// clip (public/voice/m3/beatN.mp3) — timings below are measured, not
// estimated (see docs/scripts-apprendre-claude.md). No captions.json exists
// yet for this module, same situation as m2: style.tsx's Captions is wired
// to m1's own transcript, so it isn't rendered here. Until the 5 recordings
// arrive, every capture-driven beat shows a neutral "waiting for footage"
// placeholder. Council-reviewed before building (2026-12-07) — go, with
// capture-1 filming notes folded into the placeholder labels below.
const TRANSITION_FRAMES = 8;
const last = beats[beats.length - 1];

export const meta = {
  durationInFrames: last.start_frame60 + last.frames60,
  fps: 60,
  width: 1080,
  height: 1920,
};

const ACCENT = PALETTE.barFill; // #E3123A
const MONTSERRAT = `${FONT}, -apple-system, BlinkMacSystemFont, sans-serif`;
const TRANSITION = linearTiming({ durationInFrames: TRANSITION_FRAMES });

// Text cards live in this band: just below the header, stopping well above
// the caption band so neither can ever overlap it (kept compatible with
// Captions even though it isn't rendered here yet).
const CONTENT_BOTTOM = 1180;
if (!(CONTENT_BOTTOM < CAPTION_TOP)) {
  throw new Error(
    `apprendre-claude-m3 layout: content bottom (${CONTENT_BOTTOM}) does not clear the caption top (${CAPTION_TOP}).`,
  );
}

function FastExit({ durationInFrames, children }: { durationInFrames: number; children: React.ReactNode }) {
  const frame = useCurrentFrame();
  const opacity = interpolate(
    frame,
    [durationInFrames - TRANSITION_FRAMES, durationInFrames - TRANSITION_FRAMES / 2],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
}

function BeatAudio({ beat }: { beat: number }) {
  const b = beats[beat - 1];
  return (
    <Sequence from={b.start_frame60} durationInFrames={b.frames60} layout="none">
      <Audio src={staticFile(`voice/m3/beat${beat}.mp3`)} />
    </Sequence>
  );
}

// Below the header (ends ~420px), above the captions (start 1230px).
function Stage({ children, bottom = 720 }: { children: React.ReactNode; bottom?: number }) {
  return (
    <div
      style={{
        position: "absolute", top: 460, bottom, left: 0, right: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}
    >
      {children}
    </div>
  );
}

// The capture area for a recording-driven beat: sizes/positions the 920x82%
// box once. No Claude icon overlay on this module — that belongs to module
// 1 beat 3 only.
function CaptureBox({ children }: { children: React.ReactNode }) {
  return (
    <Stage>
      <div style={{ position: "relative", width: 920, height: "82%", borderRadius: 28, overflow: "hidden" }}>
        {children}
      </div>
    </Stage>
  );
}

// Placeholder for a beat that needs a real screen recording. Not a mockup of
// Claude's UI — just a neutral panel naming the still-missing shot, with a
// slow pan/scale so nothing holds fully static per the animation spec.
function RecordingPlaceholder({ label, note }: { label: string; note: string }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 16 } });
  const drift = interpolate(frame, [0, 600], [1, 1.04], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        width: "100%", height: "100%", borderRadius: 28, background: "#1b1b1b",
        border: "3px dashed rgba(255,255,255,0.25)", display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", gap: 18, padding: 40, textAlign: "center",
        opacity: s, transform: `scale(${interpolate(s, [0, 1], [0.92, 1]) * drift})`,
      }}
    >
      <div style={{ fontSize: 44 }}>🎥</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 32, color: "#FFFFFF" }}>{label}</div>
      <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 22, color: "rgba(255,255,255,0.6)" }}>{note}</div>
    </div>
  );
}

// Word-by-word reveal with per-word color, for the two text-card beats.
function HighlightText({ parts, fontSize = 46, bottom }: { parts: { text: string; hot?: boolean }[]; fontSize?: number; bottom?: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Stage bottom={bottom}>
      <div style={{ width: 840, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0.35em 0.4em" }}>
        {parts.map((p, i) => {
          const s = spring({ frame: frame - i * 4, fps, config: { damping: 14, stiffness: 180 } });
          return (
            <span
              key={i}
              style={{
                fontFamily: MONTSERRAT, fontWeight: 800, fontSize, lineHeight: 1.25,
                color: p.hot ? ACCENT : INK,
                opacity: s, transform: `translateY(${(1 - s) * 18}px)`,
                display: "inline-block",
              }}
            >
              {p.text}
            </span>
          );
        })}
      </div>
    </Stage>
  );
}

// BEAT 2 — chaque réponse peut citer sa source, vérifiable en dix secondes.
function TextCard1() {
  const parts = [
    { text: "Chaque" }, { text: "réponse" }, { text: "peut" }, { text: "citer" },
    { text: "sa", hot: true }, { text: "source.", hot: true },
    { text: "Vérifiable" }, { text: "en" }, { text: "dix", hot: true }, { text: "secondes.", hot: true },
  ];
  return <HighlightText parts={parts} fontSize={48} bottom={meta.height - CONTENT_BOTTOM} />;
}

// BEAT 8 — la règle : cliquer la source avant de la recopier.
// Council-reviewed wording (2026-12-07): "réponse non vérifiée" over "pas de
// réponse vérifiée" to avoid a double-negative-reading ambiguity in French.
function TextCard2() {
  const parts = [
    { text: "Chiffre," }, { text: "date," }, { text: "prix" }, { text: ":" },
    { text: "cliquez", hot: true }, { text: "sur" }, { text: "la" }, { text: "source.", hot: true },
    { text: "Sans" }, { text: "source," }, { text: "réponse", hot: true }, { text: "non", hot: true }, { text: "vérifiée.", hot: true },
  ];
  return <HighlightText parts={parts} fontSize={44} bottom={meta.height - CONTENT_BOTTOM} />;
}

export default function ApprendreClaudeM3() {
  return (
    <AbsoluteFill>
      <Background />
      {beats.map((_, i) => (
        <BeatAudio key={i} beat={i + 1} />
      ))}

      <TransitionSeries>
        {/* 1. b1 — capture 1 : zoom serré sur les pastilles de sources numérotées. */}
        <TransitionSeries.Sequence durationInFrames={beats[0].frames60}>
          <FastExit durationInFrames={beats[0].frames60}>
            <CaptureBox>
              <RecordingPlaceholder label="Capture 1" note="zoom serré sur les pastilles de sources numérotées" />
            </CaptureBox>
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 2. b2 — text card 1/2. */}
        <TransitionSeries.Sequence durationInFrames={beats[1].frames60}>
          <FastExit durationInFrames={beats[1].frames60}>
            <TextCard1 />
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 3. b3 — capture 1, panoramique (contexte large, pas le zoom du beat 1). */}
        <TransitionSeries.Sequence durationInFrames={beats[2].frames60}>
          <FastExit durationInFrames={beats[2].frames60}>
            <CaptureBox>
              <RecordingPlaceholder label="Capture 1" note="panoramique sur la réponse — plan large, différent du zoom du beat 1" />
            </CaptureBox>
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 4. b4 — capture 1 en entier ×2, cadre rouge sur l'indicateur de recherche. */}
        <TransitionSeries.Sequence durationInFrames={beats[3].frames60}>
          <FastExit durationInFrames={beats[3].frames60}>
            <CaptureBox>
              <RecordingPlaceholder label="Capture 1 (×2)" note="question → déclenchement de la recherche → pastilles de sources, cadre rouge sur l'indicateur" />
            </CaptureBox>
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 5. b5 — capture 2 : clic sur une pastille, page source, surbrillance rouge. */}
        <TransitionSeries.Sequence durationInFrames={beats[4].frames60}>
          <FastExit durationInFrames={beats[4].frames60}>
            <CaptureBox>
              <RecordingPlaceholder label="Capture 2" note="clic sur une pastille, page source ouverte, zoom + surbrillance rouge sur le passage cité" />
            </CaptureBox>
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 6. b6 — capture 3 : prompt exigeant les sources, frappe ×2. */}
        <TransitionSeries.Sequence durationInFrames={beats[5].frames60}>
          <FastExit durationInFrames={beats[5].frames60}>
            <CaptureBox>
              <RecordingPlaceholder label="Capture 3" note="frappe ×2 — prompt qui exige la source pour chaque affirmation chiffrée" />
            </CaptureBox>
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 7. b6b — capture 5 : réponse sans source, puis relance et réponse sourcée. */}
        <TransitionSeries.Sequence durationInFrames={beats[6].frames60}>
          <FastExit durationInFrames={beats[6].frames60}>
            <CaptureBox>
              <RecordingPlaceholder label="Capture 5" note="réponse factuelle sans source (cadre rouge vide), puis « vérifie ça sur le web » et la réponse sourcée, en contraste" />
            </CaptureBox>
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 8. b7 — capture 4 : split vertical, sources contradictoires. */}
        <TransitionSeries.Sequence durationInFrames={beats[7].frames60}>
          <FastExit durationInFrames={beats[7].frames60}>
            <AbsoluteFill style={{ top: 460, height: CONTENT_BOTTOM - 460, display: "flex", flexDirection: "column" }}>
              <div style={{ position: "relative", flex: 1, background: "#1b1b1b", borderBottom: "2px solid rgba(255,255,255,0.15)" }}>
                <div style={{ position: "absolute", top: 16, left: 16, background: "#6b6b6b", color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 24, padding: "6px 16px", borderRadius: 10 }}>
                  Source A
                </div>
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "rgba(255,255,255,0.5)", fontFamily: FONT, fontSize: 22, textAlign: "center", padding: 20 }}>
                  🎥 Capture 4 (haut) — première source
                </div>
              </div>
              <div style={{ position: "relative", flex: 1, background: "#1b1b1b" }}>
                <div style={{ position: "absolute", top: 16, left: 16, background: ACCENT, color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 24, padding: "6px 16px", borderRadius: 10 }}>
                  Source B
                </div>
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "rgba(255,255,255,0.5)", fontFamily: FONT, fontSize: 22, textAlign: "center", padding: 20 }}>
                  🎥 Capture 4 (bas) — source contradictoire
                </div>
              </div>
            </AbsoluteFill>
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 9. b8 — text card 2/2. */}
        <TransitionSeries.Sequence durationInFrames={beats[8].frames60}>
          <FastExit durationInFrames={beats[8].frames60}>
            <TextCard2 />
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 10. b9 — capture 1, plan large, transition vers le module suivant. */}
        <TransitionSeries.Sequence durationInFrames={beats[9].frames60}>
          <CaptureBox>
            <RecordingPlaceholder label="Capture 1" note="plan large — transition vers le module suivant" />
          </CaptureBox>
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <Header week={1} episode={3} hideFrom={meta.durationInFrames} />
    </AbsoluteFill>
  );
}
