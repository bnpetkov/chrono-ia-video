import { AbsoluteFill, Audio, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

import { Background, FONT, INK, PALETTE } from "../../shared/style";

// Shared end card: 5s of channel habillage + a subscribe prompt, appended
// only to the -short composition of each module (see apprendre-claude-m1-short).
// Never inside a bare module — the week's 7 modules get assembled into one
// film, and that film must not carry 6 extra subscribe prompts in its middle.
export const meta = {
  durationInFrames: 300,
  fps: 60,
  width: 1080,
  height: 1920,
};

const ACCENT = PALETTE.barFill;

export default function EndCard() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logoS = spring({ frame, fps, config: { damping: 14 } });
  const titleS = spring({ frame: frame - 6, fps, config: { damping: 12 } });
  const btnS = spring({ frame: frame - 24, fps, config: { damping: 11, stiffness: 200 } });
  const pulse = 1 + Math.sin(frame / 10) * 0.04;

  return (
    <AbsoluteFill>
      <Background />
      <Audio src={staticFile("voice/shared/endcard.mp3")} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 56 }}>
        <div
          style={{
            width: 240, height: 240, borderRadius: 60, background: "#FFFFFF",
            display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden",
            boxShadow: "0 20px 50px rgba(0,0,0,0.22)",
            opacity: logoS, transform: `scale(${logoS})`,
          }}
        >
          <Img src={staticFile("brand/chrono-ia-logo.png")} style={{ width: 340, height: 340 }} />
        </div>
        <div
          style={{
            fontFamily: FONT, fontWeight: 900, fontSize: 58, color: INK, letterSpacing: 3,
            opacity: titleS, transform: `translateY(${(1 - titleS) * 20}px)`,
          }}
        >
          CHRONO IA
        </div>
        <div
          style={{
            display: "flex", alignItems: "center", gap: 18,
            background: ACCENT, color: "#FFFFFF", fontFamily: FONT, fontWeight: 900, fontSize: 42,
            padding: "24px 48px", borderRadius: 26, boxShadow: "0 12px 0 rgba(0,0,0,0.22)",
            opacity: btnS, transform: `scale(${interpolate(btnS, [0, 1], [0.7, 1]) * pulse})`,
          }}
        >
          🔔 S'ABONNER
        </div>
        <div
          style={{
            fontFamily: FONT, fontWeight: 900, fontSize: 58, color: "#FFFFFF",
            WebkitTextStroke: "8px #111111", paintOrder: "stroke fill",
            textShadow: "0 8px 0 rgba(0,0,0,0.25)", textAlign: "center",
            opacity: btnS, transform: `translateY(${(1 - btnS) * 20}px)`,
          }}
        >
          Abonnez-vous pour la suite
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
