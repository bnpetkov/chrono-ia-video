# Scripts — Apprendre Claude (Semaine 1, modules 1–7)

Single source of truth for beat structure and timing of the 7 "Apprendre
Claude" modules. The voice in `public/voice/m1..m7` matches the beat map
and timings below.

**Important — what this file does and does not contain:**
- Beat structure, file→beat map, and per-beat timing (measured from the
  actual recorded mp3s): **present for all 7 modules.**
- Full verbatim script text: **only for Module 1**, reconstructed word-for-word
  from `src/videos/apprendre-claude-m1/captions.json` (the faster-whisper
  transcript already generated for that module). No earlier draft of this
  text was available to the assistant that wrote this file.
- Full verbatim script text for **Modules 2–7: missing.** No `captions.json`
  exists yet for these modules (their Remotion compositions haven't been
  built), and no earlier script draft was found on this server. See the
  "Modules 2–7" section at the bottom for the two ways to fill this in.

---

## Beat naming convention

Every module script is built from up to 9 base beats (`b1`…`b9`), plus one
or two substantially longer "explainer" beats inserted after `b6` and/or
`b7` — `b6b` and `b7b`. These are separate recorded mp3 files, generated in
sequence, so **file N is simply the Nth beat of the script** in the order
below.

| Module | File → beat map | Files |
|---|---|---|
| M1 | f1‑f10 = b1…b10 (no b6b/b7b split in this module) | 10 |
| M2 | f1‑f7=b1…b7, **f8=b7b**, f9=b8, f10=b9 | 10 |
| M3 | f1‑f6=b1…b6, **f7=b6b**, f8=b7, f9=b8, f10=b9 | 10 |
| M4 | f1‑f7=b1…b7, **f8=b7b**, f9=b8, f10=b9 | 10 |
| M5 | f1‑f6=b1…b6, **f7=b6b**, f8=b7, f9=b8, f10=b9 | 10 |
| M6 | f1‑f6=b1…b6, **f7=b6b**, f8=b7, **f9=b7b**, f10=b8, f11=b9 | 11 |
| M7 | f1‑f7=b1…b7, **f8=b7b**, f9=b8, f10=b9 | 10 |

M6 is the only module with both `b6b` and `b7b` (9 base beats + 2 = 11
files). The `b6b`/`b7b` file is always the longest in its module — that's
the consistency check used to confirm the map above against the measured
durations (M2 f8=36.7 s, M3 f7=38.1 s, M4 f8=34.7 s, M5 f7=41.8 s, M6
f7=25.3 s, M7 f8=30.2 s).

---

## Timing rule (verified against `apprendre-claude-m1/beats.json`)

Two separate adjustments turn a beat's raw voice duration into its built
`frames60` / `start_frame60` (60 fps project standard):

1. **+9 frame tail pad** on every beat: `frames60 = round(voice_ms/1000×60) + 9`
   (confirmed uniform across all 10 beats of M1 — no exceptions).
2. **−8 frame transition overlap** between consecutive beats (`TRANSITION_FRAMES`
   in the `TransitionSeries` crossfade): `start_frame60(N+1) = start_frame60(N) + frames60(N) − 8`.

Net effect on total duration ≈ `+9×n_beats − 8×(n_beats−1)` frames versus
the raw audio sum — for M1 that's +0.3 s (172.512 s raw → 172.8 s built).

### Per-module timing (measured from the recorded mp3s, + predicted built totals)

**Module 1** — raw sum 172.512 s → built **172.800 s** (10368 frames) — *already built, `beats.json` matches exactly.*

| beat | duration | frames60 | start_frame60 |
|---|---|---|---|
| b1 | 4.392 s | 273 | 0 |
| b2 | 12.672 s | 769 | 265 |
| b3 | 18.864 s | 1141 | 1026 |
| b4 | 20.640 s | 1247 | 2159 |
| b5 | 20.304 s | 1227 | 3398 |
| b6 | 23.208 s | 1401 | 4617 |
| b7 | 17.880 s | 1082 | 6010 |
| b8 | 32.568 s | 1963 | 7084 |
| b9 | 13.440 s | 815 | 9039 |
| b10 | 8.544 s | 522 | 9846 |

**Module 2** — raw sum **166.536 s** → predicted built **166.833 s** (10010 frames)

| beat | duration | frames60 | start_frame60 |
|---|---|---|---|
| b1 | 4.344 s | 270 | 0 |
| b2 | 11.880 s | 722 | 262 |
| b3 | 18.072 s | 1093 | 976 |
| b4 | 9.288 s | 566 | 2061 |
| b5 | 13.680 s | 830 | 2619 |
| b6 | 21.360 s | 1291 | 3441 |
| b7 | 15.720 s | 952 | 4724 |
| b7b | 36.672 s | 2209 | 5668 |
| b8 | 23.952 s | 1446 | 7869 |
| b9 | 11.568 s | 703 | 9307 |

**Module 3** — raw sum **156.864 s** → predicted built **157.150 s** (9429 frames)

| beat | duration | frames60 | start_frame60 |
|---|---|---|---|
| b1 | 4.296 s | 267 | 0 |
| b2 | 5.760 s | 355 | 259 |
| b3 | 20.424 s | 1234 | 606 |
| b4 | 14.856 s | 900 | 1832 |
| b5 | 20.736 s | 1253 | 2724 |
| b6 | 14.352 s | 870 | 3969 |
| b6b | 38.088 s | 2294 | 4831 |
| b7 | 13.488 s | 818 | 7117 |
| b8 | 12.480 s | 758 | 7927 |
| b9 | 12.384 s | 752 | 8677 |

**Module 4** — raw sum 159.792 s → predicted built **160.117 s** (9607 frames)

| beat | duration | frames60 | start_frame60 |
|---|---|---|---|
| b1 | 4.680 s | 290 | 0 |
| b2 | 8.376 s | 512 | 282 |
| b3 | 19.056 s | 1152 | 786 |
| b4 | 11.376 s | 692 | 1930 |
| b5 | 25.200 s | 1521 | 2614 |
| b6 | 12.144 s | 738 | 4127 |
| b7 | 16.680 s | 1010 | 4857 |
| b7b | 34.704 s | 2091 | 5859 |
| b8 | 11.496 s | 699 | 7942 |
| b9 | 16.080 s | 974 | 8633 |

**Module 5** — raw sum 159.816 s → predicted built **160.100 s** (9606 frames)

| beat | duration | frames60 | start_frame60 |
|---|---|---|---|
| b1 | 5.496 s | 339 | 0 |
| b2 | 6.336 s | 389 | 331 |
| b3 | 20.760 s | 1255 | 712 |
| b4 | 16.224 s | 982 | 1959 |
| b5 | 16.512 s | 1000 | 2933 |
| b6 | 20.640 s | 1247 | 3925 |
| b6b | 41.808 s | 2517 | 5164 |
| b7 | 10.608 s | 645 | 7673 |
| b8 | 12.432 s | 755 | 8310 |
| b9 | 9.000 s | 549 | 9057 |

**Module 6** — 11 beats, raw sum 158.112 s → predicted built **158.450 s** (9507 frames)

| beat | duration | frames60 | start_frame60 |
|---|---|---|---|
| b1 | 6.024 s | 370 | 0 |
| b2 | 9.360 s | 571 | 362 |
| b3 | 15.816 s | 958 | 925 |
| b4 | 18.360 s | 1111 | 1875 |
| b5 | 22.152 s | 1338 | 2978 |
| b6 | 11.328 s | 689 | 4308 |
| b6b | 25.296 s | 1527 | 4989 |
| b7 | 7.968 s | 487 | 6508 |
| b7b | 19.200 s | 1161 | 6987 |
| b8 | 10.896 s | 663 | 8140 |
| b9 | 11.712 s | 712 | 8795 |

**Module 7** — raw sum 156.216 s → predicted built **156.500 s** (9390 frames)

| beat | duration | frames60 | start_frame60 |
|---|---|---|---|
| b1 | 2.544 s | 162 | 0 |
| b2 | 11.016 s | 670 | 154 |
| b3 | 15.792 s | 957 | 816 |
| b4 | 18.072 s | 1093 | 1765 |
| b5 | 21.624 s | 1306 | 2850 |
| b6 | 20.424 s | 1234 | 4148 |
| b7 | 19.608 s | 1185 | 5374 |
| b7b | 30.168 s | 1819 | 6551 |
| b8 | 10.704 s | 651 | 8362 |
| b9 | 6.264 s | 385 | 9005 |

"Predicted built" totals assume the same +9/−8 frame rule as M1; they will
only be exact once each module's own `beats.json` is actually built.

---

## Module 1 — full script (verbatim, reconstructed from `captions.json`)

Reconstructed by bucketing the word-level transcript into each beat's raw
`voice_ms` window from `beats.json`. **Punctuation was stripped by the
transcription** (faster-whisper word list has no punctuation marks) — the
wording below is exact, but commas/periods should be re-checked by ear
against the mp3 if exact punctuation matters for subtitling.

**b1** — Trois réglages à faire avant votre toute première question à Claude

**b2** — Si vous les sautez vous allez trouver l'outil décevant Et ce ne sera pas la faute de l'outil En trois minutes on configure le compte correctement et on pose une première vraie question

**b3** — Claude est un assistant IA développé par Anthropic On y accède depuis un navigateur sur claude point a i ou depuis l'application mobile La création du compte se fait avec une simple adresse e-mail Pas de carte bancaire pas d'essai qui se transforme en abonnement

**b4** — Étape une Vous entrez votre adresse vous recevez un code à six chiffres vous le collez Vous arrivez directement dans la conversation Et notez ce détail en bas de l'écran le nom du plan Tant qu'il indique gratuit vous ne payez rien et rien ne se déclenchera sans que vous le demandiez

**b5** — Étape deux et c'est celle que presque tout le monde oublie Ouvrez les réglages en cliquant sur votre initiale en haut à droite Vous y trouvez la langue Réglez-la en français une bonne fois pour toutes Sinon vous allez recevoir la moitié de vos réponses en anglais sans comprendre pourquoi

**b6** — Étape trois la plus utile des trois Toujours dans les réglages cherchez la zone où vous décrivez comment vous voulez qu'on vous réponde Écrivez-y ce que vous répéteriez sinon à chaque conversation Par exemple réponds-moi en français va droit au but et dis-moi quand tu n'es pas sûr Vous l'écrivez une fois c'est appliqué partout

**b7** — Deux précautions quand même N'y mettez aucune donnée sensible mot de passe numéro de compte rien de tout ça Et si pour une conversation précise vous voulez autre chose dites-le simplement dans le message la consigne du moment passe devant celle des réglages

**b8** — Maintenant la première question Et c'est là que tout se joue Regardez la différence En haut aide-moi à écrire un e-mail La réponse est générique vous allez devoir tout refaire En bas aide-moi à écrire un e-mail à mon professeur de droit pour demander un délai de trois jours sur un travail à rendre ton poli cinq lignes maximum Même outil Deux secondes de plus à écrire Et une réponse utilisable telle quelle

**b9** — La règle à retenir donnez le destinataire le but le ton et la longueur Quatre informations C'est ce qui sépare une réponse décevante d'une réponse que vous envoyez sans la retoucher

**b10** — Tout ce qu'on vient de faire est inclus dans le plan gratuit Maintenant qu'on a les bases voyons ce que ça donne sur un long document

---

## Modules 2–7 — script text: missing, two ways to fill this in

1. **Paste the original text**, if it still exists somewhere (another
   session, a doc, a notes file) — drop it in and this file gets updated,
   no need to redo the recordings.
2. **Transcribe the existing mp3s with faster-whisper**, per the project's
   own pipeline (CLAUDE.md step 2). This reconstructs the real spoken words
   (like Module 1 above) straight from `public/voice/m2..m7`, no guessing.
   Not done automatically here because it needs installing the
   `faster-whisper` Python package plus a speech model, then transcribing
   ~16 minutes of audio across 6 modules — flagging it first rather than
   running it unasked, per the project's "heavy task" rule. Say the word
   and it runs.

Until one of those happens, the beat-by-beat text for M2–M7 is not in this
document — only their structure and timing are.
