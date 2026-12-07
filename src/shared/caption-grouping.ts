// Pure, framework-free caption chunker shared by style.tsx (fixed to
// apprendre-claude-m1's captions.json) and chrono-style.tsx (generic, any
// episode's captions.json), so the grouping rule lives in exactly one place.
// See docs/scripts-apprendre-claude.md section 4 for the rule this
// implements, and the LLM Council pass that reviewed it (2026-12-07).

// Words that grammatically cling to what follows them — a caption card must
// never start on one of these; the previous card's last word joins it
// instead. Matches the literal list in docs/scripts-apprendre-claude.md;
// faster-whisper already fuses elisions into the next token ("l'écran" is
// one token, never "l'" + "écran"), so "d'"/"l'" here are inert by design,
// not a bug — see the file-level note, not expanded to startsWith() matching
// to stay exactly in scope with the written rule.
const STICKY_WORDS = new Set([
  "de", "du", "des", "d'", "le", "la", "les", "l'", "à", "au", "aux", "en",
  "et", "un", "une", "ce", "ces", "son", "sa", "ses", "votre", "vos", "qui",
  "que", "pour", "sur", "dans", "par", "avec",
]);

const GAP_THRESHOLD_MS = 350;

function normalizeToken(text: string): string {
  return text
    .trim()
    .replace(/’/g, "'")
    .replace(/^[«»""'(]+|[»""').,!?;:…]+$/gu, "")
    .toLowerCase();
}

function isSticky(text: string): boolean {
  return STICKY_WORDS.has(normalizeToken(text));
}

function endsSentence(text: string): boolean {
  return /[.!?…]$/.test(text.trim());
}

export type CaptionChunk<W> = { words: W[]; end: number };

export function groupCaptionWords<W extends { text: string }>(
  words: W[],
  getStart: (w: W) => number,
  getEnd: (w: W) => number,
): CaptionChunk<W>[] {
  // Pass 1: greedy ~3-word chunks, breaking early on a real pause.
  const chunks: W[][] = [];
  let cur: W[] = [];
  for (let i = 0; i < words.length; i++) {
    cur.push(words[i]);
    const next = words[i + 1];
    const gap = next ? getStart(next) - getEnd(words[i]) : Infinity;
    if (!next || cur.length >= 3 || gap > GAP_THRESHOLD_MS || endsSentence(words[i].text)) {
      chunks.push(cur);
      cur = [];
    }
  }

  // Pass 2: a chunk never starts on a sticky word — pull the previous
  // chunk's last word forward instead, unless that would cross a real pause
  // or a sentence boundary (an LLM Council finding: without this guard the
  // shift can splice two sentences together across a breath).
  for (let i = 1; i < chunks.length; i++) {
    while (chunks[i].length > 0 && isSticky(chunks[i][0].text) && chunks[i - 1].length > 1) {
      const prev = chunks[i - 1];
      const prevLast = prev[prev.length - 1];
      const boundaryGap = getStart(chunks[i][0]) - getEnd(prevLast);
      if (boundaryGap > GAP_THRESHOLD_MS || endsSentence(prevLast.text)) break;
      chunks[i].unshift(prev.pop()!);
    }
  }

  // Pass 3: recompute each chunk's display-end from the (possibly now
  // different) following chunk's first word, after boundaries have settled.
  return chunks.map((cw, i) => {
    const next = chunks[i + 1];
    const end = next ? getStart(next[0]) : getEnd(cw[cw.length - 1]) + 500;
    return { words: cw, end };
  });
}

// Self-check, run once at module load: the real module-1 regression this
// rule fixes, plus the pause guard the council flagged.
{
  const w = (text: string, start: number, durMs = 150) => ({ text, start, end: start + durMs });
  const incident = [
    w("donnée", 0), w("sensible", 150), w("mot", 300), w("de", 450),
    w("passe", 600), w("numéro", 750), w("de", 900), w("compte", 1050), w("rien", 1200),
  ];
  const incidentResult = groupCaptionWords(incident, (x) => x.start, (x) => x.end).map((c) =>
    c.words.map((x) => x.text).join(" "),
  );
  const has = (phrase: string) => incidentResult.some((c) => c.includes(phrase));
  if (!has("mot de passe") || !has("numéro de compte")) {
    throw new Error(`groupCaptionWords regression (incident case): got [${incidentResult.join(" | ")}]`);
  }

  const pauseCase = [
    w("C'est", 0), w("très", 200), w("simple.", 400),
    w("Et", 1300, 150), w("on", 1500), w("continue", 1650),
  ];
  const pauseResult = groupCaptionWords(pauseCase, (x) => x.start, (x) => x.end).map((c) =>
    c.words.map((x) => x.text).join(" "),
  );
  if (pauseResult.some((c) => c.includes("simple. Et"))) {
    throw new Error(`groupCaptionWords regression (pause guard): got [${pauseResult.join(" | ")}]`);
  }
}
