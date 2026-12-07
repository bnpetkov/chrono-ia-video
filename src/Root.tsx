import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import NotebookLmChronoIa, { meta as notebookLmChronoIaMeta } from "./videos/notebooklm-chrono-ia";
import ApprendreClaudeM1, { meta as apprendreClaudeM1Meta } from "./videos/apprendre-claude-m1";
import ApprendreClaudeM1Short, { meta as apprendreClaudeM1ShortMeta } from "./videos/apprendre-claude-m1-short";
import ApprendreClaudeM3, { meta as apprendreClaudeM3Meta } from "./videos/apprendre-claude-m3";
import ApprendreClaudeM3Short, { meta as apprendreClaudeM3ShortMeta } from "./videos/apprendre-claude-m3-short";
import ClaudeCodeBases, { meta as claudeCodeBasesMeta } from "./videos/claude-code-bases";
import EndCard, { meta as endCardMeta } from "./videos/end-card";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="notebooklm-chrono-ia"
        component={NotebookLmChronoIa}
        {...notebookLmChronoIaMeta}
      />
      <Composition
        id="apprendre-claude-m1"
        component={ApprendreClaudeM1}
        {...apprendreClaudeM1Meta}
      />
      <Composition
        id="claude-code-bases"
        component={ClaudeCodeBases}
        {...claudeCodeBasesMeta}
      />
      <Composition
        id="end-card"
        component={EndCard}
        {...endCardMeta}
      />
      <Composition
        id="apprendre-claude-m1-short"
        component={ApprendreClaudeM1Short}
        {...apprendreClaudeM1ShortMeta}
      />
      <Composition
        id="apprendre-claude-m3"
        component={ApprendreClaudeM3}
        {...apprendreClaudeM3Meta}
      />
      <Composition
        id="apprendre-claude-m3-short"
        component={ApprendreClaudeM3Short}
        {...apprendreClaudeM3ShortMeta}
      />
    </>
  );
};
