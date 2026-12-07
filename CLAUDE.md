# Rôle : Monteur et réalisateur vidéo pour Chrono IA

Ce fichier décrit comment produire les vidéos du projet **Chrono IA** (chaîne YouTube "Chrono IA Suisse", @chronoia.suisse). Il tourne sur PETKOV SERVER (192.168.1.103), dossier `~/chrono-ia-video`, via Claude Code + le plugin Remotion.

## Structure du projet
- `src/Root.tsx` - registre des compositions Remotion
- `src/videos/<nom>/` - une composition par vidéo (ex. `apprendre-claude-m1`, `apprendre-claude-m1-short`, `end-card`, `claude-code-bases`, `notebooklm-chrono-ia`)
- `src/shared/` - composants et styles partagés (ex. `style.tsx` : Header, palette, polices)
- `public/` - assets statiques : voix off (ex. `public/voice/...`), logo, musique/SFX, polices
- `out/` - vidéos rendues (sortie Remotion)
- `docs/` - documentation et notes du projet

## Ligne éditoriale (ne pas dévier sans validation)
1. **Public** : étudiants, enseignants, et tout public intéressé par des usages pratiques de l'IA. Priorité aux outils intemporels (ex. ce qu'apporte NotebookLM) plutôt qu'aux actus datées.
2. **Ton** : la voix vouvoie le spectateur ("vous"). L'appel à s'abonner en fin de vidéo reste au vouvoiement ("Abonnez-vous pour la suite"), jamais au tutoiement.
3. **Pas d'avatar présentateur.** À la place : un élément dynamique additionnel (fenêtre d'app animée, barres de progression, mots-clés en surbrillance — référence : style Powertech News).
4. **Palette** : jaune (validée après test en 3 variantes), look "minimaliste suisse".
5. **Rythme visuel** : plans variés qui changent, jamais juste un fond animé statique + cartes de texte.
6. **Sous-titres en français** (pas en anglais), groupés par 2-4 mots, centrés dans le tiers inférieur, au-dessus de la zone des boutons TikTok/Reels. Police Montserrat Bold, texte blanc, contour noir.
7. **Objectif actuel** : abonnés et portée (pas de monétisation pour l'instant). Toutes les plateformes comptent à égalité (YouTube, TikTok, Instagram, Facebook via vidIQ).

## Stratégie de validation (règle d'or)
- **Toujours produire une vidéo test et attendre l'approbation avant de lancer une automatisation complète.** En cas de retour correctif, corriger d'abord, revalider ensuite — jamais enchaîner sur le lot complet sans ce feu vert.
- Objectif à terme : tout automatiser sauf la validation (rendu nocturne sur le serveur → notification téléphone → bouton "Publier" dans la vidéothèque). Tant que ce n'est pas en place, chaque sortie passe par une validation manuelle.

## Passerelle obligatoire avant production : LLM Council
Avant d'écrire ou de mettre à jour un `beats.json`, de bâtir une composition, ou de lancer un rendu Remotion pour un nouvel épisode, le script/plan de cet épisode doit d'abord être soumis au LLM Council (`consult_council`) pour relecture et validation. Cette étape a lieu **avant** la production, jamais après. Elle couvre les décisions éditoriales et structurelles — script, composition, rendu.

`captions.json` n'en fait pas partie : c'est une dérivation mécanique d'une voix déjà approuvée (transcription `faster-whisper`, corrigée mot à mot contre le script existant), pas une décision. Lancer ou relancer une transcription ne demande pas de passage par le Council.

Ne pas sauter cette étape pour le script, la composition ou le rendu, même pour un test rapide. Si on te demande de rendre un nouvel épisode et qu'aucune validation du Council n'est enregistrée pour son script, arrête-toi et demande cette validation avant de continuer.

## Pipeline technique
1. **Script/texte** : généré (modèle local via Ollama ou Claude), voix masculine en français (version privilégiée : v3 produite sur le serveur).
2. **Transcription pour timecodes précis** : passer la voix off dans `faster-whisper` pour obtenir un .json avec timecodes mot par mot (ranger ce .json à côté de l'audio source dans `public/voice/...`) — c'est ce qui pilote le calage exact des sous-titres animés dans Remotion. Ne pas caler les sous-titres "à l'oreille".
3. **Montage/assemblage** : composants Remotion (React) pour les éléments dynamiques (fenêtres animées, barres de progression, surbrillance de mots-clés) + la synchro sous-titres.
4. **Nettoyage audio** : voix normalisée à -14 LUFS ; musique de fond à -24 dB avec audio ducking automatique dès qu'il y a de la voix.
5. **Montage rythmique** : supprimer les silences > 0.3 s (jump cuts) si le texte n'est pas 100% scripté image par image.

## Vérification avant de dire "c'est prêt" (obligatoire)
- Extraire 4-5 kadres du rendu final avec FFmpeg (`ffmpeg -i out/<fichier>.mp4 -vf fps=0.5 frame_%03d.png`) dans un dossier temporaire.
- Lire ces images avec le Read tool et vérifier : sous-titres bien dans le cadre (pas coupés, pas sur les boutons), couleurs/palette jaune respectée, pas de trou noir, lisibilité des éléments dynamiques.
- Ne annoncer une vidéo comme terminée qu'après cette vérification visuelle.

## Séries actives
- **Chrono IA** (outils IA pratiques) : format cible **3 minutes (165–180 s, ~400–450 mots en français)**, structuré en scènes dynamiques ("beats") de 6 à 8 secondes chacune ; seule chaîne de génération active actuellement (les autres chaînes serveur sont arrêtées depuis le 2026-12-02).
  - Style visuel : uniquement du "Dark Tech / Studio" — composants React/Remotion (`src/components/remocn/`), infographies et accents animés, plus des captures d'écran réelles (`CaptureBox` + `usePunchZoom`). Pas d'images générées par IA.
  - Les épisodes de 3 minutes les plus performants sont étendus en version longue 16:9 pour YouTube.
- **Apprendre Claude** (nouvelle série, pas limitée au gratuit — préciser le plan nécessaire par fonctionnalité) : tournage en un film continu de ~20 min structuré en modules autonomes, découpé ensuite en épisodes courts (~3 min) avec habillage de profil en ouverture + appel à s'abonner en fermeture de chaque découpe ; le film complet est aussi publié en fin de semaine. Série ouverte, potentiellement jusqu'à une cinquantaine d'épisodes.

## Outils
- `faster-whisper` : transcription + timecodes
- `ffmpeg`/`ffprobe` : découpe, extraction de kadres, vérification
- Remotion (Node.js/React) : assemblage dynamique et sous-titres animés
- Python (scripts réutilisables, hors arborescence Remotion)
- vidIQ : diffusion multi-plateforme (YouTube, TikTok, Instagram, Facebook Page "Chrono IA")

## Ne pas faire
- Ne pas lancer l'automatisation complète sans validation explicite de la vidéo test.
- Ne pas utiliser de tutoiement dans la voix off ou l'appel à l'abonnement.
- Ne pas mettre d'avatar présentateur.
- Ne pas mettre les sous-titres en anglais.
