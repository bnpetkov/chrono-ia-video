import { Series } from "remotion";

import ApprendreClaudeM1, { meta as moduleMeta } from "../apprendre-claude-m1";
import EndCard, { meta as endCardMeta } from "../end-card";

// The short: module + end card, for standalone publishing (YouTube Short,
// TikTok, Instagram). The bare apprendre-claude-m1 composition stays
// card-free — it's what the 7 modules get cut into one film from at the
// end of the week, and that film must not carry 6 subscribe prompts.
export const meta = {
  durationInFrames: moduleMeta.durationInFrames + endCardMeta.durationInFrames,
  fps: moduleMeta.fps,
  width: moduleMeta.width,
  height: moduleMeta.height,
};

export default function ApprendreClaudeM1Short() {
  return (
    <Series>
      <Series.Sequence durationInFrames={moduleMeta.durationInFrames}>
        <ApprendreClaudeM1 />
      </Series.Sequence>
      <Series.Sequence durationInFrames={endCardMeta.durationInFrames}>
        <EndCard />
      </Series.Sequence>
    </Series>
  );
}
