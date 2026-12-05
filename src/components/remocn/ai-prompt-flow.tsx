"use client";

import { Button } from "@/components/remocn/button";
import { Input } from "@/components/remocn/input";
import { Skeleton } from "@/components/remocn/skeleton";
import { SkeletonBlock } from "@/components/remocn/skeleton-block";
import { Toast } from "@/components/remocn/toast";
import { useButtonTransition } from "@/components/remocn/use-button-transition";
import { useInputTransition } from "@/components/remocn/use-input-transition";
import { useSkeletonTransition } from "@/components/remocn/use-skeleton-transition";
import { useToastTransition } from "@/components/remocn/use-toast-transition";
import { type RemocnTheme, useRemocnTheme } from "@/lib/remocn-ui";

export interface AiPromptFlowProps {
  prompt?: string;
  buttonLabel?: string;
  answerLines?: string[];
  toastTitle?: string;
  theme?: Partial<RemocnTheme>;
}

const STAGE_W = 1080;
const PROMPT_W = 918;
const PROMPT_LEFT = (STAGE_W - PROMPT_W) / 2;
const PROMPT_TOP = 0;
const PROMPT_H = 84;

const BTN_W = 300;
const BTN_LEFT = (STAGE_W - BTN_W) / 2;
const BTN_TOP = 130;
const BTN_H = 84;

const ANSWER_W = 918;
const ANSWER_LEFT = (STAGE_W - ANSWER_W) / 2;
const ANSWER_TOP = 270;

const DEFAULT_ANSWER = [
  "The thread debates the Q3 roadmap: ship editor first,",
  "defer billing to Q4, and pull the migration forward so",
  "infra is unblocked before the team scales next quarter.",
];

export function AiPromptFlow({
  prompt = "Summarize this thread",
  buttonLabel = "Generate",
  answerLines = DEFAULT_ANSWER,
  toastTitle = "Response ready",
  theme,
}: AiPromptFlowProps) {
  const resolved = useRemocnTheme(theme);
  const opts = { theme };

  const inputStyle = useInputTransition(
    [
      { at: 0, state: "active", duration: 1 },
      { at: 0, state: "typing", duration: 50 },
    ],
    opts,
  );

  const buttonStyle = useButtonTransition(
    [
      { at: 52, state: "hover", duration: 6 },
      { at: 58, state: "press", duration: 4 },
      { at: 62, state: "loading", duration: 4 },
      { at: 120, state: "success", duration: 6 },
    ],
    opts,
  );

  const skeletonStyle = useSkeletonTransition(
    [
      { at: 64, state: "loading", duration: 1 },
      { at: 120, state: "loaded", duration: 10 },
    ],
    {},
  );

  const toastStyle = useToastTransition(
    [
      { at: 130, state: "visible", duration: 6 },
      { at: 140, state: "hidden", duration: 5 },
    ],
    {},
  );

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        background: "transparent",
      }}
    >
      {}
      <div
        style={{
          position: "absolute",
          left: PROMPT_LEFT - 50,
          top: -40,
          width: PROMPT_W + 100,
          height: 700,
          background: "#FFFFFF",
          borderRadius: 32,
          boxShadow: "0 24px 50px rgba(0,0,0,0.25)",
        }}
      />

      {}
      <div
        style={{
          position: "absolute",
          left: PROMPT_LEFT,
          top: PROMPT_TOP,
          width: PROMPT_W,
          height: PROMPT_H,
        }}
      >
        <Input
          placeholder="Posez une question…"
          value={prompt}
          style={inputStyle}
          theme={theme}
          size="xl"
          fullWidth
        />
      </div>

      {}
      <div
        style={{
          position: "absolute",
          left: BTN_LEFT,
          top: BTN_TOP,
          width: BTN_W,
          height: BTN_H,
        }}
      >
        <Button label={buttonLabel} style={buttonStyle} theme={theme} size="xl" />
      </div>

      {}
      <div
        style={{
          position: "absolute",
          left: ANSWER_LEFT,
          top: ANSWER_TOP,
          width: ANSWER_W,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <Skeleton
          style={skeletonStyle}
          theme={theme}
          placeholder={
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 14,
                width: ANSWER_W,
              }}
            >
              {answerLines.map((_, i) => (
                <SkeletonBlock
                  key={i}
                  width={i === answerLines.length - 1 ? "70%" : "100%"}
                  height={44}
                  baseColor={resolved.muted}
                />
              ))}
            </div>
          }
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 20,
              width: ANSWER_W,
              fontFamily:
                "ChronoMontserrat, -apple-system, BlinkMacSystemFont, sans-serif",
              fontWeight: 600,
              fontSize: 46,
              lineHeight: 1.3,
              letterSpacing: "-0.01em",
              color: resolved.foreground,
            }}
          >
            {answerLines.map((line, i) => (
              <span key={i}>{line}</span>
            ))}
          </div>
        </Skeleton>
      </div>

      {}
      <div style={{ position: "absolute", right: 40, bottom: 60 }}>
        <Toast
          title={toastTitle}
          variant="success"
          style={toastStyle}
          theme={theme}
        />
      </div>
    </div>
  );
}
