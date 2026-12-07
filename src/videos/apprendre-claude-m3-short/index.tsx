import { Series } from "remotion";

import ApprendreClaudeM3, { meta as moduleMeta } from "../apprendre-claude-m3";
import EndCard, { meta as endCardMeta } from "../end-card";

// The short: module + end card, for standalone publishing (YouTube Short,
// TikTok, Instagram). The bare apprendre-claude-m3 composition stays
// card-free, same split as apprendre-claude-m1 / apprendre-claude-m2.
export const meta = {
  durationInFrames: moduleMeta.durationInFrames + endCardMeta.durationInFrames,
  fps: moduleMeta.fps,
  width: moduleMeta.width,
  height: moduleMeta.height,
};

export default function ApprendreClaudeM3Short() {
  return (
    <Series>
      <Series.Sequence durationInFrames={moduleMeta.durationInFrames}>
        <ApprendreClaudeM3 />
      </Series.Sequence>
      <Series.Sequence durationInFrames={endCardMeta.durationInFrames}>
        <EndCard />
      </Series.Sequence>
    </Series>
  );
}
