#!/usr/bin/env python3
"""Transcribe public/voice/mN/beat*.mp3 with faster-whisper (word timestamps),
then correct any misheard word against the known-correct script text in
docs/scripts-apprendre-claude.md (we know what the voice says; the ASR model
doesn't). Writes one captions.json per module, same shape as m1's.

Run inside .venv-whisper (faster-whisper is not installed globally):
    .venv-whisper/bin/python scripts/transcribe-modules.py [module ...]
"""
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parent.parent

# Ground truth: the exact VO text per beat, in file order (file1..fileN),
# transcribed verbatim from docs/scripts-apprendre-claude.md v2.7. This is
# what corrects the ASR output — the voice is known, the transcriber isn't.
SCRIPTS = {
    "m2": [
        "Quinze pages à lire. Vous avez dix minutes.",
        "Claude peut les résumer. Mais si vous demandez juste résume, vous allez obtenir un texte fade, que vous devrez relire en entier. Voilà comment demander correctement.",
        "Vous pouvez coller un texte directement dans la conversation, ou déposer un fichier : un PDF, un document Word, un article. Claude le lit en entier, et travaille dessus. Résumé, reformulation, comparaison, extraction des points clés.",
        "On dépose le fichier avec le bouton plus, en bas de la zone de saisie. L'aperçu s'affiche : le document est bien pris en compte.",
        "Première tentative, celle que tout le monde fait : résume ce document. Regardez le résultat. Ce n'est pas faux. Mais c'est plat, c'est long, et ça ne vous dit pas quoi en faire.",
        "Deuxième tentative. On ajoute trois choses : la longueur, le public visé, et ce qu'il faut absolument garder. Résume ce document en cinq points, pour quelqu'un qui doit le présenter à l'oral demain et qui n'y connaît rien, et garde les chiffres exacts. Et là, la réponse est directement utilisable.",
        "Et vous n'êtes pas obligé de repartir de zéro. Vous pouvez corriger un seul point : le point trois est trop technique, réécris-le simplement. Claude garde tout le reste. C'est une conversation, pas un distributeur.",
        "Et parfois, ce que vous voulez n'est pas un résumé du tout. Vous voulez trois informations précises, noyées dans quarante pages. Demandez-les directement : donne-moi uniquement les dates, les montants et le nom des parties, sous forme de tableau. Vous obtenez un tableau, pas un texte à relire. C'est souvent plus utile qu'un résumé, et beaucoup plus rapide à vérifier. Même logique pour comparer : collez deux versions d'un document et demandez ce qui a changé entre les deux. Claude ne se fatigue pas sur ce genre de travail. Vous, si.",
        "Un avertissement, et il est important. Un résumé supprime de l'information : c'est son travail. Si le document compte pour un examen, un contrat ou une décision, relisez les passages d'origine sur les points qui vous engagent. Demandez d'ailleurs la pagination : indique le numéro de page pour chaque point. Vous retrouvez la source en dix secondes.",
        "Le dépôt de fichiers fonctionne sur le plan gratuit, avec une limite de taille et un nombre de messages par jour. Prochain point : comment savoir si ce que Claude affirme est vrai.",
    ],
    "m3": [
        "Une IA qui se trompe avec assurance, c'est le pire des cas.",
        "Voilà comment obtenir d'où vient chaque information, et comment la vérifier en dix secondes.",
        "Par défaut, Claude répond à partir de ce qu'il a appris pendant son entraînement. Ça veut dire deux choses. Il ne connaît pas les événements les plus récents. Et il peut se tromper sans le signaler. La recherche web corrige ça : Claude va chercher sur internet, et cite les pages qu'il a utilisées.",
        "On pose une question qui dépend de l'actualité : des horaires, un tarif, une règle qui a changé cette année. Regardez : la recherche se déclenche, et la réponse arrive avec des sources numérotées à côté des affirmations.",
        "Deuxième étape, et c'est celle qu'on saute toujours : cliquez. La page s'ouvre. Vérifiez que la phrase citée dit bien ce que la réponse affirme. Dans la grande majorité des cas, oui. Dans certains cas, non. Et ce sont précisément ceux-là qui vous coûteraient cher.",
        "Vous pouvez aussi l'imposer dès le départ. Ajoutez à votre question : cherche sur le web, et donne-moi la source pour chaque affirmation chiffrée. Claude n'invente plus de chiffre sans pouvoir le rattacher à une page.",
        "Maintenant, le cas qu'il faut savoir repérer. Vous posez une question factuelle, la réponse arrive, elle est fluide, elle est détaillée, et il n'y a aucune source. Ça ne veut pas dire que c'est faux. Ça veut dire que personne n'a vérifié. Une IA ne signale pas ses propres hésitations : elle écrit une information incertaine exactement du même ton qu'une information solide. Prenez donc l'habitude de regarder s'il y a des sources avant même de lire ce qui est écrit. Et s'il n'y en a pas sur un point qui compte, relancez simplement : vérifie ça sur le web, et donne-moi la page.",
        "Et si deux sources se contredisent ? Ne tranchez pas au hasard. Demandez : ces deux sources ne disent pas la même chose, compare-les, et dis-moi laquelle est la plus récente et la plus officielle.",
        "La règle : pour un chiffre, une date, un prix ou une règle de droit, cliquez sur la source avant de le recopier quelque part. Une réponse sans source n'est pas une réponse vérifiée.",
        "La recherche web est disponible sur le plan gratuit. On a des réponses fiables. Reste à ne pas réexpliquer son contexte à chaque fois. C'est le prochain point.",
    ],
    "m4": [
        "Vous réexpliquez le même contexte pour la dixième fois cette semaine.",
        "Il y a un endroit prévu exactement pour ça. Et bien utilisé, c'est ce qui change le plus votre usage au quotidien.",
        "Un Project, c'est un espace qui regroupe trois choses autour d'un même sujet. Vos conversations. Vos fichiers de référence. Et des instructions permanentes. Tout ce que vous y mettez est automatiquement connu dans chaque nouvelle conversation ouverte dans ce Project.",
        "On le crée depuis le menu de gauche. On lui donne un nom clair : le nom du cours, du client, du dossier en cours. Un sujet, un Project.",
        "Ensuite, le champ d'instructions. C'est le cœur du système. Écrivez-y ce qui reste vrai pour tout le projet. Par exemple, pour un cours : je suis étudiant en deuxième année de droit à Genève, réponds en français, cite toujours l'article de loi concerné, et signale-moi quand une règle est spécifique à la Suisse. Ça, vous ne le réécrirez plus jamais.",
        "Puis les fichiers de référence. Le plan du cours, le cahier des charges, vos notes. Déposés une fois, disponibles dans toutes les conversations du Project.",
        "Et voilà le résultat. Nouvelle conversation, une question de six mots. La réponse tient déjà compte de tout ce qu'on a mis en place : la langue, le niveau, le pays, les documents. Plus un seul copier-coller de contexte.",
        "Et un Project, ça se corrige. Au bout de quelques jours, vous allez remarquer que vous répétez encore une chose : c'est justement celle qui manque dans vos instructions. Ajoutez-la, et elle ne reviendra plus. À l'inverse, retirez ce qui ne sert plus : des instructions trop longues finissent par se contredire entre elles. Une page bien écrite vaut mieux que cinq pages accumulées. Et gardez vraiment un Project par sujet. Si vous mélangez votre travail et vos cours dans le même, les instructions des deux vont se marcher dessus.",
        "Deux conseils, pour résumer. Un Project par sujet. Et relisez vos instructions régulièrement : ce qui manque, c'est ce que vous répétez encore.",
        "Les Projects existent sur le plan gratuit. Le nombre de projets et la taille des fichiers augmentent sur les plans payants : vérifiez les limites affichées dans votre compte. Prochain point : quand une réponse ne suffit plus, Claude peut construire l'outil.",
    ],
    "m5": [
        "Ça, ce n'est pas une image. C'est un outil qui fonctionne.",
        "Et il a été créé en une phrase, pendant la conversation, sans écrire une ligne de code.",
        "Quand vous demandez quelque chose qui se regarde ou se manipule, une page, un tableau de bord, une petite application, un document mis en forme, Claude l'affiche dans un panneau à côté de la conversation. Ça s'appelle un artifact. Vous l'utilisez tout de suite, et vous demandez des modifications sans rien recommencer.",
        "On demande précisément. Crée-moi un calculateur de moyenne : je saisis des notes sur six, avec un coefficient pour chacune, et il affiche la moyenne pondérée. Description du comportement voulu. Rien de technique.",
        "L'outil apparaît à droite. On le teste immédiatement, avec de vraies valeurs. Et surtout, avec un cas dont vous connaissez déjà la réponse. C'est le seul moyen de savoir si le calcul est juste avant de vous en servir pour de bon.",
        "Un détail ne va pas ? On ne redemande pas tout. On corrige ce point précis : arrondis à deux décimales, et affiche un message si la moyenne passe sous quatre. Claude modifie l'outil existant et garde le reste intact. Chaque aller-retour améliore la même chose, au lieu de repartir de zéro.",
        "Et quand le résultat ne marche pas ? Parce que ça arrive. La bonne réaction n'est pas de tout jeter, c'est de décrire le symptôme. Pas : ça ne marche pas. Mais : quand je saisis une note avec une virgule, le total affiche zéro. Vous décrivez ce que vous voyez, Claude corrige la cause. C'est exactement ce que vous diriez à un collègue. Et le calculateur n'est qu'un exemple. Dans le même panneau, vous pouvez demander une page de présentation pour une association, un petit quiz de révision, un tableau de suivi. Dès que quelque chose se regarde ou se clique, c'est un artifact.",
        "Et l'outil ne disparaît pas à la fin de la conversation. Vous pouvez y revenir plus tard, le partager par lien, ou le reprendre pour en faire une autre version.",
        "Deux règles. Décrivez le comportement attendu, pas la technique. Et vérifiez toujours le résultat sur un cas connu avant de faire confiance à l'outil pour un calcul qui compte.",
        "Les artifacts sont disponibles sur le plan gratuit. Même logique maintenant, mais pour un fichier complet, prêt à envoyer.",
    ],
    "m6": [
        "Pas du texte dans une fenêtre. Un vrai fichier, prêt à envoyer.",
        "À condition de dire à l'avance ce que vous voulez. Sinon, vous passerez plus de temps à remettre en forme qu'il ne vous en aurait fallu pour écrire.",
        "Claude peut produire un document mis en forme, un tableau avec ses formules, une présentation. Vous le téléchargez, et vous l'ouvrez normalement dans Word, Excel ou PowerPoint. Avec ses titres, ses styles et sa structure.",
        "L'erreur classique, c'est de demander fais-moi un rapport, puis de corriger pendant une heure. Faites l'inverse : donnez la structure d'abord. Fais-moi un document de deux pages, avec ces quatre sections, dans cet ordre, en vouvoiement, et un tableau récapitulatif à la fin.",
        "Mieux encore, et c'est le conseil le plus rentable de cette vidéo : demandez d'abord le plan seul. Propose-moi seulement le plan, je valide avant que tu rédiges. Trente secondes de vérification, qui vous épargnent une réécriture complète. Parce que corriger un plan de six lignes est infiniment plus rapide que corriger quatre pages.",
        "Une fois rédigé, on corrige section par section. La section deux est trop longue, ramène-la à un paragraphe. Le reste du document ne bouge pas.",
        "Le cas du tableau mérite un mot à part. Là, ne décrivez pas un contenu, décrivez des colonnes. Fais-moi un tableau avec une ligne par dépense, et les colonnes date, catégorie, montant, et une colonne qui calcule le total cumulé. Vous nommez les colonnes, vous dites quel calcul vous voulez, et vous récupérez un fichier qui calcule tout seul, au lieu d'un tableau mort.",
        "Puis on télécharge. Le fichier s'ouvre comme n'importe quel autre, et vous pouvez continuer à le modifier vous-même.",
        "Et à l'ouverture, vérifiez trois choses, toujours dans le même ordre. Que les titres sont bien des titres, et pas du texte en gras. Que les totaux se recalculent quand vous changez une valeur. Et que rien n'a été inventé : un nom, une date, un chiffre que vous n'avez jamais donné.",
        "Parce qu'un document qui a l'air professionnel se relit moins attentivement. C'est exactement le piège. Relisez le contenu, pas la mise en forme.",
        "Selon le format et la longueur, ces générations consomment vite le quota quotidien du plan gratuit. Ce qui nous amène à la dernière question de la semaine : quel plan vous correspond.",
    ],
    "m7": [
        "Gratuit, ou payant ?",
        "Je ne vais pas vous dire quoi prendre. Ce n'est pas à moi de juger votre budget ni votre usage. Je vais vous donner les trois questions qui décident à votre place.",
        "Précision d'abord : les offres changent régulièrement, et les limites exactes sont affichées dans votre compte. Donc ce qui suit, ce ne sont pas des chiffres. Ce sont des repères d'usage, qui resteront valables quand les prix auront bougé.",
        "Première question : à quelle fréquence vous butez sur la limite de messages. Si ça ne vous arrive jamais, la question est réglée, restez au gratuit, vous n'avez rien à gagner à payer. Si ça vous arrive en milieu d'après-midi, tous les jours, vous avez aussi votre réponse.",
        "Deuxième question : est-ce du confort, ou est-ce que c'est dans votre travail ? Dépanner un e-mail de temps en temps, préparer un résumé avant un examen : le gratuit suffit. Préparer vos cours chaque semaine, traiter vos dossiers, produire quelque chose qu'on attend de vous : là, le temps gagné se compare honnêtement au prix d'un abonnement.",
        "Troisième question : vos tâches sont-elles longues et complexes ? Sur une question courte, la différence entre les modèles se voit peu. Sur un raisonnement long, un gros document ou du code, elle se voit beaucoup. Si vos demandes tiennent en trois lignes, le modèle le plus avancé ne vous servira pas à grand-chose.",
        "La méthode que je recommande, et qui ne coûte rien : restez au gratuit pendant deux semaines, et notez chaque fois que vous êtes réellement bloqué. Si au bout de deux semaines la liste est vide, vous venez d'économiser un abonnement. Si elle est pleine, vous saurez exactement pourquoi vous payez, et pour quoi faire.",
        "Un dernier repère, pour ceux qui décident de payer. Ne commencez pas par l'offre la plus chère en vous disant que vous verrez bien. Prenez la première offre payante, utilisez-la un mois pour de vrai, et regardez si vous butez encore sur quelque chose. Monter est facile. Se rendre compte au bout de six mois qu'on payait le double de ce qu'il fallait, c'est plus agaçant. Et vérifiez dans votre compte comment on change d'offre et comment on arrête, avant de vous engager.",
        "Et vérifiez les prix et les limites sur le site officiel au moment où vous décidez. Les offres évoluent, et aucune vidéo n'est à jour éternellement, y compris celle-ci.",
        "C'est la fin de cette première semaine. La semaine prochaine : les agents et les Skills.",
    ],
}


def strip_punct(word: str) -> str:
    return re.sub(r"^[«»\"'“”(.,!?;:…]+|[»\"'“”).,!?;:…]+$", "", word)


def normalize(word: str) -> str:
    return strip_punct(word).lower()


def tokenize_script(text: str) -> list[str]:
    # Drop tokens that are pure punctuation (a standalone ":" from "fichier :
    # un PDF" etc.) — nothing is spoken for these, so they have no ASR
    # counterpart and would only produce spurious alignment mismatches.
    return [w for w in text.split() if strip_punct(w)]


def merge_elisions(words: list[str], starts: list[float], ends: list[float]):
    """faster-whisper's French tokenizer sometimes splits an elided or
    hyphenated word in two ("c'est" -> "c", "'est"; "donne-moi" -> "donne",
    "-moi"). Re-fuse those before alignment so word granularity matches the
    script's whitespace tokenization (and m1's existing captions.json, where
    these are already single tokens)."""
    out_words, out_starts, out_ends = [], [], []
    i = 0
    while i < len(words):
        if i + 1 < len(words) and (words[i + 1].startswith("'") or words[i + 1].startswith("-")):
            out_words.append(words[i] + words[i + 1])
            out_starts.append(starts[i])
            out_ends.append(ends[i + 1])
            i += 2
        else:
            out_words.append(words[i])
            out_starts.append(starts[i])
            out_ends.append(ends[i])
            i += 1
    return out_words, out_starts, out_ends


def decode_audio_ffmpeg(path: Path) -> np.ndarray:
    """Decode to mono 16kHz float32 PCM via the ffmpeg CLI, bypassing
    faster-whisper's own PyAV-based decode_audio (the installed PyAV build
    is incompatible with this Python 3.14 environment — av.open() dropped
    the metadata_errors kwarg faster-whisper still passes, and no prebuilt
    wheel exists yet for an older, compatible PyAV on Python 3.14)."""
    out = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", "16000", "-"],
        capture_output=True, check=True,
    )
    return np.frombuffer(out.stdout, dtype=np.float32)


def ffprobe_duration_ms(path: Path) -> float:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        capture_output=True, text=True, check=True,
    )
    return float(out.stdout.strip()) * 1000.0


def align_and_correct(asr_words, asr_starts, asr_ends, expected_words, beat_label, corrections_log):
    """Returns a list of {text, startMs, endMs} using expected_words as the
    ground-truth text and asr timing wherever the two sequences line up.
    """
    import difflib

    asr_norm = [normalize(w) for w in asr_words]
    exp_norm = [normalize(w) for w in expected_words]
    sm = difflib.SequenceMatcher(None, asr_norm, exp_norm, autojunk=False)
    result = []
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k, j in enumerate(range(j1, j2)):
                result.append({"text": strip_punct(expected_words[j]), "startMs": asr_starts[i1 + k], "endMs": asr_ends[i1 + k]})
        elif tag == "replace" and (i2 - i1) == (j2 - j1):
            for k, j in enumerate(range(j1, j2)):
                i = i1 + k
                corrected = strip_punct(expected_words[j])
                if normalize(asr_words[i]) != normalize(expected_words[j]):
                    corrections_log.append(f"{beat_label}: ASR heard \"{asr_words[i]}\" -> corrected to \"{corrected}\"")
                result.append({"text": corrected, "startMs": asr_starts[i], "endMs": asr_ends[i]})
        else:
            # Length mismatch (ASR split/merged/missed words): fall back to
            # spreading the expected words evenly across the ASR block's time
            # span (or, if ASR produced nothing here, across the gap between
            # neighbors). Flagged for manual review — timing is approximate.
            if i2 > i1:
                span_start, span_end = asr_starts[i1], asr_ends[i2 - 1]
            else:
                span_start = asr_ends[i1 - 1] if i1 > 0 else (asr_starts[0] if asr_starts else 0.0)
                span_end = asr_starts[i1] if i1 < len(asr_starts) else span_start + 500
            n = j2 - j1
            if n > 0:
                step = (span_end - span_start) / n
                for k, j in enumerate(range(j1, j2)):
                    result.append({
                        "text": strip_punct(expected_words[j]),
                        "startMs": span_start + k * step,
                        "endMs": span_start + (k + 1) * step,
                    })
                corrections_log.append(
                    f"{beat_label}: MANUAL REVIEW — ASR block {asr_words[i1:i2]!r} vs script block "
                    f"{expected_words[j1:j2]!r} (length mismatch, timing approximated)"
                )
            elif i2 > i1:
                corrections_log.append(
                    f"{beat_label}: MANUAL REVIEW — ASR produced extra word(s) {asr_words[i1:i2]!r} not in script, dropped"
                )
    return result


def transcribe_module(model: WhisperModel, module: str, out_path: Path, corrections_log: list[str]):
    voice_dir = ROOT / "public" / "voice" / module
    beat_files = sorted(voice_dir.glob("beat*.mp3"), key=lambda p: int(re.search(r"\d+", p.stem).group()))
    expected_texts = SCRIPTS[module]
    if len(beat_files) != len(expected_texts):
        raise SystemExit(f"{module}: {len(beat_files)} audio files but {len(expected_texts)} script entries")

    words_out = []
    offset_ms = 0.0
    for i, (beat_file, expected_text) in enumerate(zip(beat_files, expected_texts), start=1):
        duration_ms = ffprobe_duration_ms(beat_file)
        audio = decode_audio_ffmpeg(beat_file)
        segments, _ = model.transcribe(audio, language="fr", word_timestamps=True, beam_size=5)
        asr_words, asr_starts, asr_ends = [], [], []
        for seg in segments:
            for w in seg.words:
                asr_words.append(w.word.strip())
                asr_starts.append(w.start * 1000.0 + offset_ms)
                asr_ends.append(w.end * 1000.0 + offset_ms)
        asr_words, asr_starts, asr_ends = merge_elisions(asr_words, asr_starts, asr_ends)

        expected_words = tokenize_script(expected_text)
        beat_label = f"{module} beat{i}"
        corrected = align_and_correct(asr_words, asr_starts, asr_ends, expected_words, beat_label, corrections_log)
        words_out.extend(corrected)
        print(f"  {beat_label}: {len(asr_words)} ASR words -> {len(corrected)} output words ({duration_ms/1000:.1f}s)")
        offset_ms += duration_ms

    captions = [{"text": w["text"], "startMs": round(w["startMs"], 1), "endMs": round(w["endMs"], 1),
                 "timestampMs": None, "confidence": None} for w in words_out]
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(captions, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"  wrote {out_path} ({len(captions)} words, {offset_ms/1000:.1f}s total)")


def _self_check():
    words, starts, ends = merge_elisions(["c", "'est", "simple"], [0.0, 0.2, 0.5], [0.2, 0.5, 0.9])
    assert words == ["c'est", "simple"], words
    assert starts == [0.0, 0.5] and ends == [0.5, 0.9], (starts, ends)
    words2, _, _ = merge_elisions(["donne", "-moi", "ça"], [0.0, 0.3, 0.6], [0.3, 0.6, 0.9])
    assert words2 == ["donne-moi", "ça"], words2
    assert tokenize_script("un fichier : un PDF.") == ["un", "fichier", "un", "PDF."]
    assert strip_punct("PDF.") == "PDF"


_self_check()


def main():
    modules = sys.argv[1:] or list(SCRIPTS.keys())
    model = WhisperModel("small", device="cpu", compute_type="int8")
    corrections_log: list[str] = []
    for module in modules:
        # m2/m3 already have a composition folder; m4-m7 don't yet (on hold
        # per instruction), so their captions.json stages in public/voice/
        # until that module is built.
        composition_dir = ROOT / "src" / "videos" / f"apprendre-claude-{module}"
        out_path = (composition_dir / "captions.json") if composition_dir.is_dir() else (ROOT / "public" / "voice" / module / "captions.json")
        print(f"--- {module} -> {out_path.relative_to(ROOT)} ---")
        transcribe_module(model, module, out_path, corrections_log)

    print("\n=== corrections / manual review ===")
    if corrections_log:
        for line in corrections_log:
            print(line)
    else:
        print("none — every beat matched the script word-for-word")


if __name__ == "__main__":
    main()
