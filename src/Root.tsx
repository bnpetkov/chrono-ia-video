import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import NotebookLmChronoIa, { meta as notebookLmChronoIaMeta } from "./videos/notebooklm-chrono-ia";
import ApprendreClaudeM1, { meta as apprendreClaudeM1Meta } from "./videos/apprendre-claude-m1";
import ClaudeCodeBases, { meta as claudeCodeBasesMeta } from "./videos/claude-code-bases";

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
    </>
  );
};
