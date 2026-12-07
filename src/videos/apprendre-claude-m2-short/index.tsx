import { Series } from "remotion";

import ApprendreClaudeM2, { meta as moduleMeta } from "../apprendre-claude-m2";
import EndCard, { meta as endCardMeta } from "../end-card";

// The short: module + end card, for standalone publishing (YouTube Short,
// TikTok, Instagram). The bare apprendre-claude-m2 composition stays
// card-free, same split as apprendre-claude-m1 / apprendre-claude-m1-short.
export const meta = {
  durationInFrames: moduleMeta.durationInFrames + endCardMeta.durationInFrames,
  fps: moduleMeta.fps,
  width: moduleMeta.width,
  height: moduleMeta.height,
};

export default function ApprendreClaudeM2Short() {
  return (
    <Series>
      <Series.Sequence durationInFrames={moduleMeta.durationInFrames}>
        <ApprendreClaudeM2 />
      </Series.Sequence>
      <Series.Sequence durationInFrames={endCardMeta.durationInFrames}>
        <EndCard />
      </Series.Sequence>
    </Series>
  );
}
