import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";

import { Background, FONT, Header, Captions, INK, PALETTE, CAPTION_TOP } from "../../shared/style";
import beats from "./beats.json";

// v2 shooting script: real screen recordings drive every beat except the two
// text cards (2, 8). Each beat's length comes from its own edge-tts clip
// (public/voice/m1/beatN.mp3, -10% rate) — see build order in the brief. Until
// the 7 recordings arrive, recording-driven beats show a neutral
// "waiting for footage" placeholder (NOT a mockup of the Claude UI), so the
// timing/overlay skeleton below is final and only the recording content
// still needs to drop in.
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

// Beat 8 split and the two text cards all live in this band: just below the
// header, stopping well above the caption band so neither can ever overlap it.
const CONTENT_TOP = 460;
const CONTENT_BOTTOM = 1180;
if (!(CONTENT_BOTTOM < CAPTION_TOP)) {
  throw new Error(
    `apprendre-claude-m1 layout: content bottom (${CONTENT_BOTTOM}) does not clear the caption top (${CAPTION_TOP}).`,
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
      <Audio src={staticFile(`voice/m1/beat${beat}.mp3`)} />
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
// box once, and optionally overlays the Claude icon above whatever fills it —
// placeholder today, the real screen recording once it lands — so the logo
// survives that swap instead of living inside the placeholder itself.
function CaptureBox({ children, logo }: { children: React.ReactNode; logo?: boolean }) {
  return (
    <Stage>
      <div style={{ position: "relative", width: 920, height: "82%", borderRadius: 28, overflow: "hidden" }}>
        {children}
        {logo && (
          <Img
            src={staticFile("brand/claude-icon.svg")}
            style={{ position: "absolute", bottom: 28, right: 28, width: 64, height: 64, opacity: 0.9 }}
          />
        )}
      </div>
    </Stage>
  );
}

// Placeholder for a beat that needs a real screen recording. Not a mockup of
// Claude's UI — just a neutral panel naming the still-missing shot, with a
// slow pan/scale so nothing holds fully static per the animation spec. Fills
// whatever CaptureBox it's placed in.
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

// BEAT 6b — two cautions, over the tail of recording 5: a struck-out
// password placeholder stamped "jamais" in red.
function CautionStamp() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const strike = interpolate(frame, [20, 55], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const stampS = spring({ frame: frame - 55, fps, config: { damping: 10, stiffness: 200 } });
  return (
    <Stage>
      <div
        style={{
          width: 920, height: "82%", borderRadius: 28, background: "#1b1b1b",
          border: "3px dashed rgba(255,255,255,0.25)", display: "flex", alignItems: "center",
          justifyContent: "center", position: "relative",
        }}
      >
        <div style={{ position: "absolute", top: 18, left: 24, fontFamily: MONTSERRAT, fontWeight: 700, fontSize: 18, color: "rgba(255,255,255,0.4)" }}>
          🎥 Enregistrement 5 (suite)
        </div>
        <div
          style={{
            position: "relative", width: 560, background: "#2a2a2a", borderRadius: 16,
            padding: "22px 28px", opacity: interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" }),
          }}
        >
          <div style={{ position: "relative", fontFamily: MONTSERRAT, fontWeight: 700, fontSize: 30, color: "#FFFFFF" }}>
            mot de passe : ••••••••••
            <div
              style={{
                position: "absolute", left: 0, top: "50%", height: 5, background: ACCENT, borderRadius: 3,
                width: `${strike * 100}%`, transform: "translateY(-50%)",
              }}
            />
          </div>
          {frame > 55 && (
            <div
              style={{
                position: "absolute", top: -30, right: -24, background: ACCENT, color: "#fff",
                fontFamily: MONTSERRAT, fontWeight: 900, fontSize: 34, padding: "10px 22px",
                borderRadius: 12, transform: `rotate(-10deg) scale(${stampS})`,
                boxShadow: "0 10px 0 rgba(0,0,0,0.25)", border: "3px solid #fff",
              }}
            >
              JAMAIS
            </div>
          )}
        </div>
      </div>
    </Stage>
  );
}

// BEAT 2 — Promesse: short distilled card, key clauses in red.
function PromiseCard() {
  const parts = [
    { text: "Sans" }, { text: "ces" }, { text: "trois" }, { text: "réglages," },
    { text: "l'outil" }, { text: "déçoit.", hot: true },
    { text: "3", hot: true }, { text: "minutes", hot: true }, { text: ":" }, { text: "compte" }, { text: "prêt," },
    { text: "première" }, { text: "vraie" }, { text: "question." },
  ];
  return <HighlightText parts={parts} fontSize={48} bottom={meta.height - CONTENT_BOTTOM} />;
}

// BEAT 8 — Bonne pratique: four key words appear one by one, in red.
function BestPracticeCard() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = ["destinataire", "but", "ton", "longueur"];
  const headS = spring({ frame, fps, config: { damping: 14 } });
  return (
    <Stage bottom={meta.height - CONTENT_BOTTOM}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
        <div
          style={{
            fontFamily: MONTSERRAT, fontWeight: 900, fontSize: 40, color: INK,
            opacity: headS, transform: `translateY(${(1 - headS) * -16}px)`,
          }}
        >
          La règle à retenir :
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 20 }}>
          {words.map((w, i) => {
            const s = spring({ frame: frame - 14 - i * 16, fps, config: { damping: 11, stiffness: 220 } });
            return (
              <div
                key={w}
                style={{
                  fontFamily: MONTSERRAT, fontWeight: 900, fontSize: 46, color: "#FFFFFF",
                  background: ACCENT, padding: "16px 30px", borderRadius: 18,
                  opacity: s, transform: `scale(${interpolate(s, [0, 1], [0.6, 1])})`,
                  boxShadow: "0 10px 0 rgba(0,0,0,0.2)",
                }}
              >
                {w}
              </div>
            );
          })}
        </div>
      </div>
    </Stage>
  );
}

export default function ApprendreClaudeM1() {
  return (
    <AbsoluteFill>
      <Background />
      {beats.map((_, i) => (
        <BeatAudio key={i} beat={i + 1} />
      ))}

      <TransitionSeries>
        {/* 1. Accroche — recording 1, slow zoom toward center. */}
        <TransitionSeries.Sequence durationInFrames={beats[0].frames60}>
          <FastExit durationInFrames={beats[0].frames60}>
            <CaptureBox>
              <RecordingPlaceholder label="Enregistrement 1" note="claude.ai, page d'accueil — zoom lent vers le centre" />
            </CaptureBox>
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 2. Promesse — text card 1/2. */}
        <TransitionSeries.Sequence durationInFrames={beats[1].frames60}>
          <FastExit durationInFrames={beats[1].frames60}>
            <PromiseCard />
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 3. Ce que c'est — recording 1, slow pan + official Claude icon bottom right. */}
        <TransitionSeries.Sequence durationInFrames={beats[2].frames60}>
          <FastExit durationInFrames={beats[2].frames60}>
            <CaptureBox logo>
              <RecordingPlaceholder label="Enregistrement 1" note="pan lent" />
            </CaptureBox>
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 4. Étape 1 — créer le compte (recordings 2 puis 3). */}
        <TransitionSeries.Sequence durationInFrames={beats[3].frames60}>
          <FastExit durationInFrames={beats[3].frames60}>
            <CaptureBox>
              <RecordingPlaceholder label="Enregistrements 2 → 3" note="création de compte x2, puis zoom 1.35 cadre rouge sur le nom du plan" />
            </CaptureBox>
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 5. Étape 2 — la langue (recording 4). */}
        <TransitionSeries.Sequence durationInFrames={beats[4].frames60}>
          <FastExit durationInFrames={beats[4].frames60}>
            <CaptureBox>
              <RecordingPlaceholder label="Enregistrement 4" note="réglages → langue → français, suivre le curseur réel" />
            </CaptureBox>
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 6. Étape 3 — instructions permanentes + 2 précautions (recording 5). */}
        <TransitionSeries.Sequence durationInFrames={beats[5].frames60}>
          <FastExit durationInFrames={beats[5].frames60}>
            <CaptureBox>
              <RecordingPlaceholder label="Enregistrement 5" note="frappe x2 dans le champ d'instructions, puis tampon « jamais » sur un mot de passe barré" />
            </CaptureBox>
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 6b. Deux précautions — suite de l'enregistrement 5, tampon « jamais ». */}
        <TransitionSeries.Sequence durationInFrames={beats[6].frames60}>
          <FastExit durationInFrames={beats[6].frames60}>
            <CautionStamp />
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 7. La première question — vertical split, vague vs. précis. */}
        <TransitionSeries.Sequence durationInFrames={beats[7].frames60}>
          <FastExit durationInFrames={beats[7].frames60}>
            {/* height, not bottom: AbsoluteFill's own default style already sets
                height:100%, and top+height+bottom together is an over-constrained
                box where the browser silently drops `bottom` and keeps `height`. */}
            <AbsoluteFill style={{ top: CONTENT_TOP, height: CONTENT_BOTTOM - CONTENT_TOP, display: "flex", flexDirection: "column" }}>
              <div style={{ position: "relative", flex: 1, background: "#1b1b1b", borderBottom: "2px solid rgba(255,255,255,0.15)" }}>
                <div style={{ position: "absolute", top: 16, left: 16, background: "#6b6b6b", color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 24, padding: "6px 16px", borderRadius: 10 }}>
                  Vague
                </div>
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "rgba(255,255,255,0.5)", fontFamily: FONT, fontSize: 22, textAlign: "center", padding: 20 }}>
                  🎥 Enregistrement 6 — « aide-moi à écrire un email »
                </div>
              </div>
              <div style={{ position: "relative", flex: 1, background: "#1b1b1b" }}>
                <div style={{ position: "absolute", top: 16, left: 16, background: ACCENT, color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 24, padding: "6px 16px", borderRadius: 10 }}>
                  Précis
                </div>
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "rgba(255,255,255,0.5)", fontFamily: FONT, fontSize: 22, textAlign: "center", padding: 20 }}>
                  🎥 Enregistrement 7 — prompt précis (prof de droit)
                </div>
              </div>
            </AbsoluteFill>
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 8. Bonne pratique — text card 2/2. */}
        <TransitionSeries.Sequence durationInFrames={beats[8].frames60}>
          <FastExit durationInFrames={beats[8].frames60}>
            <BestPracticeCard />
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 9. Plan et transition — recording 3, zoom on the plan mention. */}
        <TransitionSeries.Sequence durationInFrames={beats[9].frames60}>
          <RecordingPlaceholder label="Enregistrement 3" note="zoom sur la mention du plan — transition vers le module suivant" />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <Header week={1} episode={1} hideFrom={meta.durationInFrames} />
      <Captions hideFrom={meta.durationInFrames} />
    </AbsoluteFill>
  );
}
