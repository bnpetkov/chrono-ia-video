import { AbsoluteFill, Audio, Series, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";

import { Background, PALETTE, FONT, getMeta, Captions, ProgressBar } from "../../shared/chrono-style";
import EndCard, { meta as endCardMeta } from "../end-card";
import beats from "./beats.json";
import captionWords from "./captions.json";

// Starter skeleton for the new 3-minute Chrono IA format (165-180s,
// ~400-450 mots FR) — 5 example beats showing the Dark Tech patterns
// (CaptureBox, text card) to copy/extend for a real episode. Not padded to
// full length: as with every other composition here, final length comes
// from each beat's actual voice-off clip (public/voice/chrono-ia-3min/
// beatN.mp3), not from a fixed template duration. captions.json here is a
// 5-word stub too — replace both with the real faster-whisper output once
// the episode is recorded (see CLAUDE.md pipeline step 2).
const TRANSITION_FRAMES = 8;
const TRANSITION = linearTiming({ durationInFrames: TRANSITION_FRAMES });
const last = beats[beats.length - 1];
const { width, height, fps } = getMeta("portrait");

// The beats-only body, before the shared end card (same split as
// apprendre-claude-m1 / apprendre-claude-m1-short): ProgressBar and Captions
// only run during this part, since frame resets to 0 for each Series.Sequence.
const coreMeta = {
  durationInFrames: last.start_frame60 + last.frames60,
  fps,
  width,
  height,
};

// Full composition: beats + shared end card, like apprendre-claude-m1-short.
export const meta = {
  durationInFrames: coreMeta.durationInFrames + endCardMeta.durationInFrames,
  fps,
  width,
  height,
};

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
      <Audio src={staticFile(`voice/chrono-ia-3min/beat${beat}.mp3`)} />
    </Sequence>
  );
}

// Below where a header would sit, above the caption safe zone (1230).
const CONTENT_TOP = 460;
const CONTENT_BOTTOM = 1180;

function Stage({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        position: "absolute", top: CONTENT_TOP, bottom: height - CONTENT_BOTTOM, left: 0, right: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}
    >
      {children}
    </div>
  );
}

// Dark Tech capture frame for real screen recordings — per the updated
// editorial rule, this plus text/infographic cards are the only visuals;
// no AI-generated imagery. Swap the placeholder child for the actual clip
// once it's recorded (public/captures/chrono-ia-3min/).
function CaptureBox({ children }: { children: React.ReactNode }) {
  return (
    <Stage>
      <div
        style={{
          position: "relative", width: 920, height: "82%", borderRadius: 20, overflow: "hidden",
          border: `1px solid ${PALETTE.cardBorder}`, boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
        }}
      >
        {children}
      </div>
    </Stage>
  );
}

function RecordingPlaceholder({ label, note }: { label: string; note: string }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 16 } });
  return (
    <div
      style={{
        width: "100%", height: "100%", background: PALETTE.cardBg, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", gap: 16, padding: 40, textAlign: "center", opacity: s,
      }}
    >
      <div style={{ fontSize: 40 }}>🎥</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, color: PALETTE.text }}>{label}</div>
      <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 20, color: PALETTE.textDim }}>{note}</div>
    </div>
  );
}

function TextCard({ title, lines }: { title: string; lines: string[] }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headS = spring({ frame, fps, config: { damping: 14 } });
  return (
    <Stage>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30, width: 880 }}>
        <div
          style={{
            fontFamily: FONT, fontWeight: 900, fontSize: 52, color: PALETTE.accent, textAlign: "center",
            opacity: headS, transform: `translateY(${(1 - headS) * -16}px)`,
          }}
        >
          {title}
        </div>
        {lines.map((line, i) => {
          const s = spring({ frame: frame - 10 - i * 10, fps, config: { damping: 13, stiffness: 200 } });
          return (
            <div
              key={line}
              style={{
                fontFamily: FONT, fontWeight: 700, fontSize: 38, color: PALETTE.text, textAlign: "center",
                opacity: s, transform: `translateY(${(1 - s) * 18}px)`,
              }}
            >
              {line}
            </div>
          );
        })}
      </div>
    </Stage>
  );
}

function ChronoIa3MinCore() {
  return (
    <AbsoluteFill>
      <Background />
      {beats.map((_, i) => (
        <BeatAudio key={i} beat={i + 1} />
      ))}

      <TransitionSeries>
        {/* 1. Accroche — capture réelle. */}
        <TransitionSeries.Sequence durationInFrames={beats[0].frames60}>
          <FastExit durationInFrames={beats[0].frames60}>
            <CaptureBox>
              <RecordingPlaceholder label="Enregistrement 1" note="accroche — remplacer par la capture réelle" />
            </CaptureBox>
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 2. Promesse — carte texte. */}
        <TransitionSeries.Sequence durationInFrames={beats[1].frames60}>
          <FastExit durationInFrames={beats[1].frames60}>
            <TextCard title="Ce que vous allez voir" lines={["Trois réglages concrets", "en moins de 3 minutes"]} />
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 3. Démonstration — capture réelle. */}
        <TransitionSeries.Sequence durationInFrames={beats[2].frames60}>
          <FastExit durationInFrames={beats[2].frames60}>
            <CaptureBox>
              <RecordingPlaceholder label="Enregistrement 2" note="démonstration — remplacer par la capture réelle" />
            </CaptureBox>
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 4. Astuce — carte texte / infographie. */}
        <TransitionSeries.Sequence durationInFrames={beats[3].frames60}>
          <FastExit durationInFrames={beats[3].frames60}>
            <TextCard title="À retenir" lines={["Un réglage, un bénéfice", "testez-le dès maintenant"]} />
          </FastExit>
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

        {/* 5. Transition vers la fermeture. */}
        <TransitionSeries.Sequence durationInFrames={beats[4].frames60}>
          <CaptureBox>
            <RecordingPlaceholder label="Enregistrement 3" note="transition — remplacer par la capture réelle" />
          </CaptureBox>
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <ProgressBar durationInFrames={coreMeta.durationInFrames} />
      <Captions words={captionWords} hideFrom={coreMeta.durationInFrames} orientation="portrait" />
    </AbsoluteFill>
  );
}

export default function ChronoIa3Min() {
  return (
    <Series>
      <Series.Sequence durationInFrames={coreMeta.durationInFrames}>
        <ChronoIa3MinCore />
      </Series.Sequence>
      <Series.Sequence durationInFrames={endCardMeta.durationInFrames}>
        <EndCard variant="dark-tech" />
      </Series.Sequence>
    </Series>
  );
}
