import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";

import { Background, FONT, Header, Captions, INK, PALETTE } from "./style";
import beats from "./beats.json";

// v3 standalone rebuild (replaces v2 + the v3 addendum): 10 beats, Chrono IA
// identity (not Anthropic's), vouvoiement. On-screen text is a closed list —
// see the shooting script. Beats with no authorized on-screen text (1, 3, 7,
// 8) wait for their real screen recording; everything else is final.
const TRANSITION_FRAMES = 8;
const last = beats[beats.length - 1];

export const meta = {
  durationInFrames: last.start_frame60 + last.frames60,
  fps: 60,
  width: 1080,
  height: 1920,
};

const ACCENT = PALETTE.barFill; // #E3123A
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const MONTSERRAT = `${FONT}, -apple-system, BlinkMacSystemFont, sans-serif`;
const TRANSITION = linearTiming({ durationInFrames: TRANSITION_FRAMES });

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
      <Audio src={staticFile(`voice/claude-code/beat${beat}.mp3`)} />
    </Sequence>
  );
}

function Stage({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        position: "absolute", top: 460, bottom: 720, left: 0, right: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}
    >
      {children}
    </div>
  );
}

// Neutral placeholder for a beat that has no authorized on-screen text — it
// needs the real recording. Not a terminal/UI mockup.
function RecordingPlaceholder({ label, note }: { label: string; note: string }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 16 } });
  const drift = interpolate(frame, [0, 600], [1, 1.04], { extrapolateRight: "clamp" });
  return (
    <Stage>
      <div
        style={{
          width: 880, aspectRatio: "16/9", borderRadius: 28, background: "#14161a",
          border: "3px dashed rgba(255,255,255,0.25)", display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center", gap: 18, padding: 40, textAlign: "center",
          opacity: s, transform: `scale(${interpolate(s, [0, 1], [0.92, 1]) * drift})`,
        }}
      >
        <div style={{ fontSize: 44 }}>🎥</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 32, color: "#FFFFFF" }}>{label}</div>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 22, color: "rgba(255,255,255,0.6)" }}>{note}</div>
      </div>
    </Stage>
  );
}

// Dark monospace panel with a type-in animation, for the exact closed-list
// command strings. Tagged as a preview, not the final recorded footage.
function TerminalCard({ lines, frameOffset = 0 }: { lines: { text: string; dim?: boolean }[]; frameOffset?: number }) {
  const frame = useCurrentFrame() - frameOffset;
  const blink = Math.floor(frame / 20) % 2 === 0;
  let cursorRow = lines.length - 1;
  let charsShown = 0;
  const CHARS_PER_FRAME = 1.2;
  for (let i = 0; i < lines.length; i++) {
    const startFrame = i * 22;
    const shown = Math.max(0, Math.min(lines[i].text.length, Math.round((frame - startFrame) * CHARS_PER_FRAME)));
    if (frame < startFrame) { cursorRow = i - 1; break; }
    cursorRow = i;
    charsShown = shown;
  }
  return (
    <Stage>
      <div style={{ position: "relative", width: 980, borderRadius: 24, background: "#0d1117", padding: "44px 40px", boxShadow: "0 24px 60px rgba(0,0,0,0.35)", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: 14, right: 20, fontFamily: MONTSERRAT, fontWeight: 700, fontSize: 16, color: "rgba(255,255,255,0.35)" }}>
          aperçu — enregistrement à venir
        </div>
        {lines.map((l, i) => {
          const visible = i < cursorRow ? l.text.length : i === cursorRow ? charsShown : 0;
          if (visible === 0 && i !== 0) return <div key={i} style={{ height: 36 }} />;
          return (
            <div key={i} style={{ fontFamily: MONO, fontSize: 23, lineHeight: 2.1, color: l.dim ? "rgba(255,255,255,0.45)" : "#E6EDF3", whiteSpace: "pre" }}>
              {!l.dim && <span style={{ color: ACCENT }}>$ </span>}
              {l.text.slice(0, visible)}
              {i === cursorRow && visible === l.text.length - 0 && blink && i === lines.length - 1 ? "▌" : ""}
            </div>
          );
        })}
      </div>
    </Stage>
  );
}

// BEAT 2 — the plan requirement, up front.
function PlanBeat() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const plans = ["Pro", "Max", "Ultra", "Team", "Enterprise", "Console"];
  const shake = frame > 90 && frame < 130 ? Math.sin(frame * 1.8) * 2 : 0;
  const strike = interpolate(frame, [90, 130], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const headS = spring({ frame, fps, config: { damping: 14 } });
  return (
    <Stage>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 40, transform: `translateX(${shake}px)` }}>
        <div style={{ position: "relative", fontFamily: MONTSERRAT, fontWeight: 900, fontSize: 64, color: INK, opacity: headS }}>
          Gratuit
          <div
            style={{
              position: "absolute", left: 0, top: "50%", height: 6, background: ACCENT, borderRadius: 3,
              width: `${strike * 100}%`, transform: "translateY(-50%) rotate(-2deg)",
            }}
          />
        </div>
        <div style={{ fontFamily: MONTSERRAT, fontWeight: 700, fontSize: 28, color: INK, opacity: interpolate(frame, [100, 130], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
          ne marchera pas chez vous
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 18, maxWidth: 820 }}>
          {plans.map((p, i) => {
            const s = spring({ frame: frame - 20 - i * 10, fps, config: { damping: 12, stiffness: 200 } });
            return (
              <div
                key={p}
                style={{
                  fontFamily: MONTSERRAT, fontWeight: 800, fontSize: 36, color: "#FFFFFF",
                  background: ACCENT, padding: "16px 28px", borderRadius: 16,
                  opacity: s, transform: `scale(${interpolate(s, [0, 1], [0.6, 1])})`,
                  boxShadow: "0 8px 0 rgba(0,0,0,0.2)",
                }}
              >
                {p}
              </div>
            );
          })}
        </div>
      </div>
    </Stage>
  );
}

// BEAT 6 — /init writes CLAUDE.md.
function InitBeat() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const items = ["commandes de build", "instructions de test", "conventions du projet"];
  const fileS = spring({ frame: frame - 120, fps, config: { damping: 14 } });
  return (
    <>
      <div style={{ opacity: interpolate(frame, [0, 100, 110], [1, 1, 0], { extrapolateRight: "clamp" }) }}>
        <TerminalCard lines={[{ text: "claude", dim: true }, { text: "/init" }]} />
      </div>
      {frame >= 100 && (
        <Stage>
          <div
            style={{
              width: 820, borderRadius: 24, background: "#FFFFFF", padding: "44px 48px",
              boxShadow: "0 20px 50px rgba(0,0,0,0.2)", opacity: fileS,
              transform: `translateY(${(1 - fileS) * 30}px)`,
            }}
          >
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 32, color: INK, marginBottom: 28, display: "flex", alignItems: "center", gap: 14 }}>
              📄 CLAUDE.md
            </div>
            {items.map((it, i) => {
              const s = spring({ frame: frame - 140 - i * 24, fps, config: { damping: 13, stiffness: 200 } });
              return (
                <div key={it} style={{ display: "flex", alignItems: "center", gap: 16, opacity: s, transform: `translateX(${(1 - s) * -20}px)`, marginBottom: 18 }}>
                  <div style={{ width: 10, height: 10, borderRadius: "50%", background: ACCENT }} />
                  <div style={{ fontFamily: MONTSERRAT, fontWeight: 700, fontSize: 30, color: INK }}>{it}</div>
                </div>
              );
            })}
            {frame > 220 && (
              <div
                style={{
                  position: "absolute", top: 20, right: -20, background: ACCENT, color: "#fff",
                  fontFamily: MONTSERRAT, fontWeight: 900, fontSize: 24, padding: "10px 20px",
                  borderRadius: 12, transform: `rotate(10deg) scale(${spring({ frame: frame - 220, fps, config: { damping: 10 } })})`,
                  boxShadow: "0 8px 0 rgba(0,0,0,0.2)",
                }}
              >
                écrit ✓
              </div>
            )}
          </div>
        </Stage>
      )}
    </>
  );
}

// BEAT 9 — five commands, dealt in from the right.
function CommandDeck() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cmds = ["claude", "/init", "/plan", "/compact", "/clear"];
  return (
    <Stage>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {cmds.map((c, i) => {
          const s = spring({ frame: frame - i * 20, fps, config: { damping: 14, stiffness: 160 } });
          return (
            <div
              key={c}
              style={{
                fontFamily: MONO, fontWeight: 800, fontSize: 40, color: "#FFFFFF",
                background: "#0d1117", padding: "20px 36px", borderRadius: 16, width: 460,
                opacity: s, transform: `translateX(${(1 - s) * 400}px) rotate(${(1 - s) * 2}deg)`,
                boxShadow: "0 10px 0 rgba(0,0,0,0.25)", borderLeft: `6px solid ${ACCENT}`,
              }}
            >
              {c}
            </div>
          );
        })}
      </div>
    </Stage>
  );
}

// BEAT 10 — best practice + CTA.
function Outro() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logoS = spring({ frame, fps, config: { damping: 13 } });
  const btnS = spring({ frame: frame - 60, fps, config: { damping: 11, stiffness: 180 } });
  return (
    <Stage>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
        <div
          style={{
            width: 160, height: 160, borderRadius: 40, background: "#FFFFFF", display: "flex",
            alignItems: "center", justifyContent: "center", boxShadow: "0 16px 40px rgba(0,0,0,0.2)",
            opacity: logoS, transform: `scale(${logoS}) rotate(${(1 - logoS) * 30}deg)`, overflow: "hidden",
          }}
        >
          <img src={staticFile("brand/chrono-ia-logo.png")} style={{ width: 230, height: 230 }} />
        </div>
        <div style={{ fontFamily: MONTSERRAT, fontWeight: 800, fontSize: 32, color: INK, textAlign: "center", maxWidth: 760, opacity: logoS }}>
          Petites demandes vérifiables. Vous gardez le contrôle.
        </div>
        <div
          style={{
            fontFamily: MONTSERRAT, fontWeight: 900, fontSize: 40, color: "#FFFFFF", background: ACCENT,
            padding: "22px 52px", borderRadius: 999, opacity: btnS,
            transform: `scale(${interpolate(btnS, [0, 1], [0.7, 1])})`, boxShadow: "0 12px 0 rgba(0,0,0,0.2)",
          }}
        >
          Abonnez-vous ✨
        </div>
      </div>
    </Stage>
  );
}

export default function ClaudeCodeBases() {
  return (
    <AbsoluteFill>
      <Background />
      {beats.map((_, i) => (
        <BeatAudio key={i} beat={i + 1} />
      ))}

      <TransitionSeries>
        {/* 1. Accroche — recording 3. */}
        <TransitionSeries.Sequence durationInFrames={beats[0].frames60}>
          <FastExit durationInFrames={beats[0].frames60}>
            <RecordingPlaceholder label="Enregistrement 3" note="terminal qui s'ouvre, zoom lent, curseur clignotant" />
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 2. Le prérequis, tout de suite. */}
        <TransitionSeries.Sequence durationInFrames={beats[1].frames60}>
          <FastExit durationInFrames={beats[1].frames60}>
            <PlanBeat />
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 3. Ce que c'est — recording 6 x4. */}
        <TransitionSeries.Sequence durationInFrames={beats[2].frames60}>
          <FastExit durationInFrames={beats[2].frames60}>
            <RecordingPlaceholder label="Enregistrement 6 (x4)" note="vue large, le spinner de Claude Code reste visible" />
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 4. Installation. */}
        <TransitionSeries.Sequence durationInFrames={beats[3].frames60}>
          <FastExit durationInFrames={beats[3].frames60}>
            <TerminalCard
              lines={[
                { text: "curl -fsSL https://claude.ai/install.sh | bash" },
                { text: "irm https://claude.ai/install.ps1 | iex", dim: true },
                { text: "npm -> Node.js 22+ (option avancée)", dim: true },
              ]}
            />
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 5. Ouvrir la session. */}
        <TransitionSeries.Sequence durationInFrames={beats[4].frames60}>
          <FastExit durationInFrames={beats[4].frames60}>
            <TerminalCard lines={[{ text: "claude" }, { text: "claude --version", dim: true }]} />
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 6. /init et CLAUDE.md. */}
        <TransitionSeries.Sequence durationInFrames={beats[5].frames60}>
          <FastExit durationInFrames={beats[5].frames60}>
            <InitBeat />
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 7. Permissions — recording 5. */}
        <TransitionSeries.Sequence durationInFrames={beats[6].frames60}>
          <FastExit durationInFrames={beats[6].frames60}>
            <RecordingPlaceholder label="Enregistrement 5" note="zoom 1.35, hésitation du curseur vers Refuser puis Autoriser" />
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 8. La boucle de travail — recording 6, pas de texte autorisé. */}
        <TransitionSeries.Sequence durationInFrames={beats[7].frames60}>
          <FastExit durationInFrames={beats[7].frames60}>
            <RecordingPlaceholder label="Enregistrement 6" note="lecture des fichiers → cause → correctif proposé → attente de validation" />
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 9. Les cinq commandes. */}
        <TransitionSeries.Sequence durationInFrames={beats[8].frames60}>
          <FastExit durationInFrames={beats[8].frames60}>
            <CommandDeck />
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 10. Bonne pratique + CTA. */}
        <TransitionSeries.Sequence durationInFrames={beats[9].frames60}>
          <Outro />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <Header title="CLAUDE CODE" hideFrom={meta.durationInFrames} />
      <Captions hideFrom={meta.durationInFrames} />
    </AbsoluteFill>
  );
}
