import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";

import { MaskRevealUp } from "@/components/remocn/mask-reveal-up";
import { FileDropzone } from "@/components/remocn/file-dropzone";
import { AiPromptFlow } from "@/components/remocn/ai-prompt-flow";
import { NowPlaying } from "@/components/remocn/now-playing";
import { AiAnswerSources } from "@/components/remocn/ai-answer-sources";
import { UrlBarCta } from "@/components/remocn/url-bar-cta";

import { Background, FONT, Header, Captions, INK, PALETTE, useMontserrat, usePunchZoom, DocToPodcast, NotebookLmIntroVisual } from "./style";
import beats from "./beats.json";

// Each beat's own edge-tts clip (public/voice/beatN.mp3) and its real duration
// in beats.json drive every frame number below — nothing here is a guessed
// total. TRANSITION_FRAMES frames of crossfade are shared between two
// neighbouring beats, so a beat's own Sequence is placed `frames60` long,
// starting `start_frame60` frames into the composition (both from beats.json),
// and the composition's own length is simply where the last beat ends.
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

const OUTRO_START_FRAME = beats[7].start_frame60;

// Layered on top of the plain crossfade: a scene's own content fades itself
// to 0 by the midpoint of the transition it is leaving through (4 of the 8
// frames), instead of lingering, ghost-like, across the whole crossfade the
// way fade()'s own 1->0 over all 8 frames would.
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
      {/* BROKEN ON PURPOSE — do not repoint to voice/m1/. This path already
          read module 1's narration before the restructure (voice/m1/beat8.mp3
          is byte-for-byte this path's old beat8: 195,408 bytes, 32.568s), and
          this episode's own beats.json (8 beats) matches none of those
          durations (8 vs 10 files; e.g. beat1 4.0s script vs 4.39s audio,
          beat8 3.48s script vs 32.57s audio). This episode's own voice-over
          was lost before we touched anything. It cannot be re-rendered until
          its voice is regenerated from its own beats.json into voice/notebooklm-chrono-ia/. */}
      <Audio src={staticFile(`voice/beat${beat}.mp3`)} />
    </Sequence>
  );
}

function Sfx({ frame, file, volume = 0.07 }: { frame: number; file: string; volume?: number }) {
  return (
    <Sequence from={frame} layout="none">
      <Audio src={staticFile(`sfx/${file}`)} volume={volume} />
    </Sequence>
  );
}

// Synthesized (no copyrighted samples) sound effects, mixed ~20dB below the
// voice: a whoosh on every scene transition, a pop on every sticker/check/
// button appearance, a click while the prompt box is being "typed" into.
function SfxLayer() {
  // A beat's own Sequence starts exactly where the crossfade into it begins.
  const transitionFrames = beats.slice(1).map((b) => b.start_frame60);
  return (
    <>
      {transitionFrames.map((f, i) => (
        <Sfx key={`whoosh-${i}`} frame={f} file="whoosh.wav" />
      ))}
      {/* Hook: "GRATUIT" sticker slam. */}
      <Sfx frame={beats[0].start_frame60 + Math.round(beats[0].frames60 * 0.62)} file="pop.wav" />
      {/* Upload: the three files checking off. */}
      <Sfx frame={beats[2].start_frame60 + 220} file="pop.wav" />
      <Sfx frame={beats[2].start_frame60 + 232} file="pop.wav" />
      <Sfx frame={beats[2].start_frame60 + 244} file="pop.wav" />
      {/* Summary: typing clicks, then the button/answer success pop. */}
      <Sfx frame={beats[3].start_frame60 + 10} file="click.wav" volume={0.05} />
      <Sfx frame={beats[3].start_frame60 + 35} file="click.wav" volume={0.05} />
      <Sfx frame={beats[3].start_frame60 + 60} file="click.wav" volume={0.05} />
      <Sfx frame={beats[3].start_frame60 + 85} file="click.wav" volume={0.05} />
      <Sfx frame={beats[3].start_frame60 + 240} file="pop.wav" />
      {/* NotebookLM Q&A: the streamed-answer card appearing. */}
      <Sfx frame={beats[5].start_frame60 + 150} file="pop.wav" />
    </>
  );
}

// Every mockup scene centers its content in this band: below the header
// (ends ~420px) and well above the captions (start at 1230px).
function Stage({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        position: "absolute", top: 480, left: 0, right: 0, bottom: 720,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}
    >
      {children}
    </div>
  );
}

function CitationCover() {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });
  const answer = "Dans les chloroplastes des cellules végétales.";
  const words = answer.split(" ");
  const wordsShown = Math.floor(interpolate(frame, [6, 46], [0, words.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const cardT = interpolate(frame, [40, 60], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    // The vendored sources sheet opens on its own, unreachable timing lane
    // (English labels, "1 sources" / "Cited in this answer"). Rather than
    // fight that, this plain band covers its whole footprint and streams the
    // real answer in French instead, like a fresh NotebookLM reply.
    <div
      style={{
        position: "absolute", inset: 0,
        background: PALETTE.bgFrom,
        display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "stretch",
        gap: 36, padding: "0 70px",
      }}
    >
      <div
        style={{
          opacity: t,
          width: "100%", maxWidth: 940, minWidth: 0,
          fontFamily: MONTSERRAT, fontWeight: 800, fontSize: 46, color: INK,
          textAlign: "center", lineHeight: 1.3,
        }}
      >
        {words.map((w, i) => (
          <span key={i} style={{ opacity: i < wordsShown ? 1 : 0 }}>
            {w}{" "}
          </span>
        ))}
      </div>
      <div
        style={{
          opacity: cardT,
          transform: `translateY(${(1 - cardT) * 16}px)`,
          alignSelf: "center",
          width: 918,
          maxWidth: "90%",
          background: "#FFFFFF",
          borderRadius: 32,
          boxShadow: "0 24px 50px rgba(0,0,0,0.25)",
          padding: "40px 44px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 22,
        }}
      >
        <div style={{ fontFamily: MONTSERRAT, fontWeight: 800, fontSize: 36, color: INK, opacity: 0.55 }}>
          1 source citée
        </div>
        <div
          style={{
            background: "#F5F5F0",
            borderRadius: 20,
            padding: "26px 30px",
            textAlign: "center",
            fontFamily: MONTSERRAT,
            fontSize: 36,
            lineHeight: 1.4,
            color: INK,
          }}
        >
          <span style={{ color: ACCENT, fontWeight: 800 }}>Cours_Bio_Chap3.pdf</span>
          <span style={{ fontWeight: 600 }}>
            {" "}· page 4 : « La photosynthèse se déroule dans les chloroplastes des cellules végétales. »
          </span>
        </div>
      </div>
    </div>
  );
}

function SubscribeButton({ delay = 0 }: { delay?: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const in_ = spring({ frame: frame - delay, fps, config: { damping: 10, stiffness: 160 } });
  const pulse = 1 + Math.sin((frame - delay) / 10) * 0.05;
  return (
    <div
      style={{
        transform: `scale(${in_ * pulse}) rotate(${interpolate(in_, [0, 1], [8, 0])}deg)`,
        background: ACCENT,
        color: "#FFFFFF",
        fontFamily: MONTSERRAT,
        fontWeight: 900,
        fontSize: 48,
        minWidth: 360,
        minHeight: 110,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 56px",
        borderRadius: 999,
        border: `6px solid ${INK}`,
        boxShadow: "0 10px 0 rgba(0,0,0,0.25)",
      }}
    >
      S'abonner
    </div>
  );
}

export default function NotebookLmChronoIa() {
  useMontserrat();
  const punch = usePunchZoom(OUTRO_START_FRAME);

  return (
    <AbsoluteFill>
      <Background />

      {beats.map((b) => (
        <BeatAudio key={b.beat} beat={b.beat} />
      ))}
      <SfxLayer />

      <AbsoluteFill style={{ transform: `scale(${punch})` }}>
        <TransitionSeries>
          {/* 1. Hook — a visual (doc -> podcast), captions alone carry the words. */}
          <TransitionSeries.Sequence durationInFrames={beats[0].frames60}>
            <FastExit durationInFrames={beats[0].frames60}>
              <Stage>
                <DocToPodcast durationInFrames={beats[0].frames60} />
              </Stage>
            </FastExit>
          </TransitionSeries.Sequence>

          <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

          {/* 2. Intro — text plus a visual: the NotebookLM wordmark zooms in
              slowly while PDF/link/YouTube source chips fly in over the
              scene, so there is motion roughly every 2s, not static text. */}
          <TransitionSeries.Sequence durationInFrames={beats[1].frames60}>
            <FastExit durationInFrames={beats[1].frames60}>
              <Stage>
                {/* MaskRevealUp is itself `position:absolute,inset:0`, so each
                    half gets its own positioned box instead of a flex gap. */}
                <div style={{ position: "relative", width: "100%", height: "100%" }}>
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 300 }}>
                    <MaskRevealUp
                      text={"NotebookLM, c'est l'outil\ngratuit de Google qui lit\nvos documents à votre place."}
                      color={INK}
                      fontSize={44}
                      fontWeight={900}
                    />
                  </div>
                  <div style={{ position: "absolute", top: 300, left: 0, right: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <NotebookLmIntroVisual durationInFrames={beats[1].frames60} />
                  </div>
                </div>
              </Stage>
            </FastExit>
          </TransitionSeries.Sequence>

          <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

          {/* 3. Upload */}
          <TransitionSeries.Sequence durationInFrames={beats[2].frames60}>
            <FastExit durationInFrames={beats[2].frames60}>
            <Stage>
              <FileDropzone
                title="Importer vos sources"
                destination="Mon cours"
                theme="light"
                background="transparent"
                accent={ACCENT}
                fontFamily={MONTSERRAT}
                scale={0.83}
                prompt="Déposez vos fichiers ici ou"
                releaseLabel="Relâchez pour importer"
                hint="PDF, notes, liens ou vidéos YouTube"
                files={[
                  { name: "Cours_Bio_Chap3.pdf", size: 2_400_000 },
                  { name: "Notes_TP_photosynthese.docx", size: 180_000 },
                  { name: "Vidéo YouTube - La photosynthèse expliquée", size: 45_000_000 },
                ]}
              />
            </Stage>
            </FastExit>
          </TransitionSeries.Sequence>

          <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

          {/* 4. Summary */}
          <TransitionSeries.Sequence durationInFrames={beats[3].frames60}>
            <FastExit durationInFrames={beats[3].frames60}>
            <Stage>
              <AiPromptFlow
                prompt="Résume mes sources en points clés"
                buttonLabel="Résumer"
                toastTitle="Résumé prêt"
                answerLines={[
                  "La photosynthèse transforme la lumière en énergie chimique",
                  "Elle se déroule dans les chloroplastes",
                  "Ingrédients : lumière, eau et CO2",
                  "Résultat : glucose + oxygène",
                ]}
                theme={{
                  background: "#FFFFFF",
                  card: "#FFFFFF",
                  primary: ACCENT,
                  primaryForeground: "#FFFFFF",
                  accent: ACCENT,
                  accentForeground: "#FFFFFF",
                  ring: ACCENT,
                  foreground: INK,
                }}
              />
            </Stage>
            </FastExit>
          </TransitionSeries.Sequence>

          <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

          {/* 5. Podcast */}
          <TransitionSeries.Sequence durationInFrames={beats[4].frames60}>
            <FastExit durationInFrames={beats[4].frames60}>
            <Stage>
              <NowPlaying
                title="Vos notes, en podcast"
                artist="NotebookLM"
                playlist="Audio Overview"
                tint={ACCENT}
                accent={ACCENT}
                ink={INK}
                background="transparent"
                fontFamily={MONTSERRAT}
                scale={0.57}
                nowPlayingLabel="En cours de lecture"
                pausedLabel="En pause"
                lyrics={[
                  "Léa : Aujourd'hui, on parle de photosynthèse !",
                  "Marc : En gros, la plante transforme la lumière en sucre.",
                  "Léa : Et ça se passe où, exactement ?",
                  "Marc : Dans les chloroplastes, de petites usines vertes.",
                ]}
              />
            </Stage>
            </FastExit>
          </TransitionSeries.Sequence>

          <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

          {/* 6. Q&A + source citation — the vendored sources panel opens with
              English labels on an unreachable timing lane, so it is covered by
              a plain French citation card instead of being fought. */}
          <TransitionSeries.Sequence durationInFrames={beats[5].frames60}>
            <FastExit durationInFrames={beats[5].frames60}>
            <AbsoluteFill>
              <div style={{ position: "absolute", top: 480, left: 0, right: 0, height: 720, overflow: "hidden" }}>
                <AiAnswerSources
                  brand="NotebookLM"
                  query="Où se déroule la photosynthèse ?"
                  theme="light"
                  background="transparent"
                  accent={ACCENT}
                  fontFamily={MONTSERRAT}
                  placeholder="Posez une question"
                  searchLabel="Recherche dans vos sources"
                  followUpPlaceholder="Posez une autre question"
                  related={[]}
                  scale={0.75}
                  sources={[
                    {
                      site: "Cours_Bio_Chap3.pdf",
                      title: "Chapitre 3 - page 4",
                      snippet: "La photosynthèse se déroule dans les chloroplastes des cellules végétales.",
                    },
                  ]}
                  answer={[{ type: "p", text: "Dans les chloroplastes des cellules végétales [0]" }]}
                />
              </div>
              <Sequence from={150}>
                <CitationCover />
              </Sequence>
            </AbsoluteFill>
            </FastExit>
          </TransitionSeries.Sequence>

          <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

          {/* 7. CTA — the browser window is natively taller than our safe band,
              so it is cropped to it (top 480 - bottom 1200) instead of shrunk
              small enough to never need cropping. */}
          <TransitionSeries.Sequence durationInFrames={beats[6].frames60}>
            <FastExit durationInFrames={beats[6].frames60}>
            <div style={{ position: "absolute", top: 480, left: 0, right: 0, height: 720, overflow: "hidden" }}>
            <UrlBarCta
              url="notebooklm.google.com"
              theme="light"
              background="transparent"
              accent={ACCENT}
              fontFamily={MONTSERRAT}
              scale={0.59}
              suggestionTitle="NotebookLM - l'outil gratuit de Google"
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  height: "100%",
                  gap: 28,
                  padding: "220px 64px 0",
                  textAlign: "center",
                }}
              >
                <div style={{ fontFamily: MONTSERRAT, fontSize: 58, fontWeight: 900, color: INK, lineHeight: 1.2 }}>
                  Un seul document suffit pour commencer.
                </div>
                <div style={{ fontFamily: MONTSERRAT, fontSize: 34, fontWeight: 600, color: INK, opacity: 0.8 }}>
                  Importez-le ce soir et laissez l'outil travailler pour vous.
                </div>
                <div
                  style={{
                    backgroundColor: ACCENT,
                    color: "#FFFFFF",
                    fontFamily: MONTSERRAT,
                    fontSize: 34,
                    fontWeight: 800,
                    padding: "22px 50px",
                    borderRadius: 999,
                    border: `4px solid ${INK}`,
                  }}
                >
                  Importer un document
                </div>
              </div>
            </UrlBarCta>
            </div>
            </FastExit>
          </TransitionSeries.Sequence>

          <TransitionSeries.Transition presentation={fade()} timing={TRANSITION} />

          {/* 8. Outro — yellow background (the global gradient already is),
              logo + exact subscribe line, no header, no captions. */}
          <TransitionSeries.Sequence durationInFrames={beats[7].frames60}>
            <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
                <Img src={staticFile("brand/chrono-ia-logo.png")} style={{ width: 432, height: 432 }} />
                <div
                  style={{
                    fontFamily: MONTSERRAT,
                    fontWeight: 900,
                    fontSize: 64,
                    color: INK,
                    textAlign: "center",
                    lineHeight: 1.2,
                    maxWidth: 920,
                  }}
                >
                  Abonnez-vous pour plus d'outils et astuces IA.
                </div>
                <SubscribeButton delay={10} />
              </div>
            </AbsoluteFill>
          </TransitionSeries.Sequence>
        </TransitionSeries>

        <Header title="OUTIL IA GRATUIT #1" hideFrom={OUTRO_START_FRAME} />
        <Captions hideFrom={OUTRO_START_FRAME} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
