import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";

import { Background, FONT, Header, INK, PALETTE, CAPTION_TOP } from "../../shared/style";
import beats from "./beats.json";

// Shooting script: real screen recordings drive every beat except the two
// text cards (2, 10). Each beat's length comes from its own recorded voice
// clip (public/voice/m2/beatN.mp3) — timings below are measured, not
// estimated (see docs/scripts-apprendre-claude.md). No captions.json exists
// yet for this module (faster-whisper hasn't run on public/voice/m2/), so
// unlike m1 this composition does NOT render <Captions> — style.tsx's
// Captions is wired to m1's own captions.json, and showing m1's subtitle
// text over m2's audio would be wrong. Add Captions here once m2 has its
// own transcript. Until the 6 recordings arrive, every capture-driven beat
// shows a neutral "waiting for footage" placeholder.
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
// the caption band so neither can ever overlap it (even though Captions
// isn't rendered yet here, the geometry must stay compatible for when it is).
const CONTENT_BOTTOM = 1180;
if (!(CONTENT_BOTTOM < CAPTION_TOP)) {
  throw new Error(
    `apprendre-claude-m2 layout: content bottom (${CONTENT_BOTTOM}) does not clear the caption top (${CAPTION_TOP}).`,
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
      <Audio src={staticFile(`voice/m2/beat${beat}.mp3`)} />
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
// box once. No Claude icon overlay on this module — per the brief, that
// overlay belongs to module 1 beat 3 only.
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

// BEAT 2 — "Résumer" sans précision donne un texte fade.
function TextCard1() {
  const parts = [
    { text: "«" }, { text: "Résume" }, { text: "»" }, { text: "donne" },
    { text: "un", hot: true }, { text: "texte", hot: true }, { text: "fade.", hot: true },
    { text: "Trois" }, { text: "précisions", hot: true }, { text: "suffisent.", hot: true },
  ];
  return <HighlightText parts={parts} fontSize={48} bottom={meta.height - CONTENT_BOTTOM} />;
}

// BEAT 10 — ce que couvre le plan gratuit pour le dépôt de fichiers.
function TextCard2() {
  const parts = [
    { text: "Dépôt" }, { text: "de" }, { text: "fichiers" }, { text: ":" },
    { text: "plan", hot: true }, { text: "gratuit." , hot: true },
    { text: "Limite" }, { text: "de" }, { text: "taille," }, { text: "messages" }, { text: "par" }, { text: "jour." },
  ];
  return <HighlightText parts={parts} fontSize={48} bottom={meta.height - CONTENT_BOTTOM} />;
}

export default function ApprendreClaudeM2() {
  return (
    <AbsoluteFill>
      <Background />
      {beats.map((_, i) => (
        <BeatAudio key={i} beat={i + 1} />
      ))}

      <TransitionSeries>
        {/* 1. b1 — capture 1 : le PDF déposé dans la conversation, zoom sur le compteur de pages. */}
        <TransitionSeries.Sequence durationInFrames={beats[0].frames60}>
          <FastExit durationInFrames={beats[0].frames60}>
            <CaptureBox>
              <RecordingPlaceholder label="Capture 1" note="PDF déposé dans la conversation — zoom sur le compteur de pages" />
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

        {/* 3. b3 — capture 1, pan lent. */}
        <TransitionSeries.Sequence durationInFrames={beats[2].frames60}>
          <FastExit durationInFrames={beats[2].frames60}>
            <CaptureBox>
              <RecordingPlaceholder label="Capture 1" note="pan lent sur la même capture" />
            </CaptureBox>
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 4. b4 — capture 1 : clic sur le bouton plus, cadre rouge, puis aperçu qui apparaît. */}
        <TransitionSeries.Sequence durationInFrames={beats[3].frames60}>
          <FastExit durationInFrames={beats[3].frames60}>
            <CaptureBox>
              <RecordingPlaceholder label="Capture 1" note="clic sur le bouton plus, cadre rouge autour, puis aperçu qui apparaît" />
            </CaptureBox>
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 5. b5 — capture 2 : la réponse faible qui défile ×3. */}
        <TransitionSeries.Sequence durationInFrames={beats[4].frames60}>
          <FastExit durationInFrames={beats[4].frames60}>
            <CaptureBox>
              <RecordingPlaceholder label="Capture 2" note="réponse faible qui défile ×3" />
            </CaptureBox>
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 6. b6 — capture 3 : frappe ×2, trois ajouts soulignés en rouge (longueur, public, contrainte). */}
        <TransitionSeries.Sequence durationInFrames={beats[5].frames60}>
          <FastExit durationInFrames={beats[5].frames60}>
            <CaptureBox>
              <RecordingPlaceholder label="Capture 3" note="frappe ×2 — longueur, public, contrainte soulignés en rouge au fur et à mesure" />
            </CaptureBox>
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 7. b7 — capture 4. */}
        <TransitionSeries.Sequence durationInFrames={beats[6].frames60}>
          <FastExit durationInFrames={beats[6].frames60}>
            <CaptureBox>
              <RecordingPlaceholder label="Capture 4" note="(contenu exact à préciser au tournage)" />
            </CaptureBox>
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 8. b7b — capture 6 : le tableau se construit ligne par ligne, cadre rouge sur les 3 colonnes demandées. */}
        <TransitionSeries.Sequence durationInFrames={beats[7].frames60}>
          <FastExit durationInFrames={beats[7].frames60}>
            <CaptureBox>
              <RecordingPlaceholder label="Capture 6" note="tableau qui se construit ligne par ligne — cadre rouge sur les 3 colonnes demandées" />
            </CaptureBox>
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 9. b8 — capture 5 : zoom sur les numéros de page cités dans la réponse. */}
        <TransitionSeries.Sequence durationInFrames={beats[8].frames60}>
          <FastExit durationInFrames={beats[8].frames60}>
            <CaptureBox>
              <RecordingPlaceholder label="Capture 5" note="zoom sur les numéros de page cités dans la réponse" />
            </CaptureBox>
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 10. b9 — text card 2/2. */}
        <TransitionSeries.Sequence durationInFrames={beats[9].frames60}>
          <TextCard2 />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <Header week={1} episode={2} hideFrom={meta.durationInFrames} />
    </AbsoluteFill>
  );
}
