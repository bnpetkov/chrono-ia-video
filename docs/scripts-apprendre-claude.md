# Apprendre Claude — Scripts de tournage, Semaine 1 (7 modules × ~3 min)

**Version 2.7 — 2026-12-07.** Deux règles ajoutées : passage obligatoire par le LLM Council avant toute production (section 8), et découpage des sous-titres par groupe de sens (section 4). Durées de construction vérifiées pour les sept modules de la Semaine 1. Semaine 2 et module 8 ajoutés par ailleurs ; non mesurés.

La série est ouverte : elle ne s'arrête pas à sept. La numérotation porte donc la semaine, et chaque Short se termine par une carte d'abonnement qui ne fait pas partie du module. Les sept voix off sont générées et mesurées ; les durées du tableau de la section 1 sont des **durées réelles**, pas des estimations. Le module 1 est validé en production à 2:52,8.

**Les timecodes écrits dans les beats sont indicatifs.** La référence est la durée mesurée de chaque fichier audio par ffprobe, jamais le timecode noté ici.

---

## RÈGLES DE PRODUCTION (à lire avant de construire quoi que ce soit)

### 1. Voix, débit, durée

**Voix de la chaîne : `fr-FR-RemyMultilingualNeural` à `--rate=-10%`.** Fixée. Elle ne change pas d'un épisode à l'autre : le film long enchaîne les 7 modules, un changement de voix s'entendrait immédiatement.

**Débit de référence : 145 mots/minute.** Mesuré, pas estimé : le module 1 fait 416 mots comptés et a rendu 172,8 secondes, soit 144,4 mots/minute. Pour information, la même voix au débit par défaut lit à ~189 mots/minute, trop vite pour un tutoriel.

- Cible par module : **2 min 30 minimum**, idéalement 2 min 40 à 3 min 05.
- **Compter les mots par script, jamais à l'œil.** C'est l'erreur qui a coûté deux cycles de reconstruction.
- **La durée de la composition se calcule depuis la durée réelle du fichier audio**, jamais codée en dur. Générer la voix, mesurer avec ffprobe, fixer `durationInFrames`.
- Si un module sort hors de la fenêtre, le signaler. Ne jamais compenser en changeant le débit de la voix.

#### Comment la durée construite se calcule

La durée d'un module n'est pas la somme des mp3. Deux règles s'appliquent, relevées dans `apprendre-claude-m1/beats.json` et valables pour tous les modules :

- `frames60` d'un beat = `round(durée_s × 60) + 9` — un tail pad fixe de 9 images, soit 0,15 s, sur chaque beat sans exception.
- `start_frame60` du beat suivant = `start_frame60 + frames60 − 8` — un chevauchement de 8 images, `TRANSITION_FRAMES`, pour le fondu de `TransitionSeries`.

D'où la formule du total, vérifiée contre les 10 368 images réelles du module 1 :

    total_images = Σ round(durée_s × 60) + nombre_de_beats + 8

Le pad et le chevauchement se compensent presque : l'écart entre somme brute et durée construite n'est que de trois dixièmes de seconde. Ne pas le confondre avec un « +1,5 s par module ».

| Module | Beats | Somme des mp3 | Module construit | Short (+ carte 5 s) | État |
|---|---|---|---|---|---|
| 1 | 10 | 172,512 s | **2:52,8** (10 368 im.) | 2:57,8 | rendu, validé |
| 2 | 10 | 166,536 s | **2:46,8** (10 010 im.) | 2:51,8 | voix prête, à construire |
| 3 | 10 | 156,864 s | **2:37,2** (9 429 im.) | 2:42,2 | voix prête, à construire |
| 4 | 10 | 159,792 s | **2:40,1** (9 607 im.) | 2:45,1 | voix prête, à construire |
| 5 | 10 | 159,816 s | **2:40,1** (9 606 im.) | 2:45,1 | voix prête, à construire |
| 6 | 11 | 158,112 s | **2:38,4** (9 507 im.) | 2:43,4 | voix prête, à construire |
| 7 | 10 | 156,216 s | **2:36,5** (9 390 im.) | 2:41,5 | voix prête, à construire |
| 8 | 8 | — | non mesurée | — | script à valider, voix à générer |

**Avec la carte de fin, les sept Shorts de la Semaine 1 tiennent entre 2:41 et 2:58.** Tous au-dessus du seuil de 2:30, aucun au-dessus de 3:00. Les modules 3 et 7, qui paraissaient courts sur la seule voix, ne le sont plus une fois la carte ajoutée : la question est réglée, il n'y a pas de texte à rallonger.

Film long, Semaine 1 : les sept modules enchaînés **sans** carte de fin, soit environ **18 min 52**.

Le débit réel varie de 140 à 157 mots/minute selon la densité de ponctuation du module : les phrases courtes multiplient les pauses. Pour convertir un ajout de texte en secondes, compter **2,6 mots par seconde** (le cas le plus rapide observé), afin de ne jamais surestimer le gain.

Les fichiers de voix sont dans `public/voice/m<N>/beat<K>.mp3`.

### 2. Images : captures réelles, pas de maquettes redessinées
Une interface Claude reconstruite avec des composants React ne ressemble pas à Claude : pas de logo, mauvaises polices, proportions fausses. Résultat : ça fait amateur.

- **Enregistrer l'écran réel de claude.ai** pour chaque démonstration. Chaque module a sa liste de captures.
- Enregistrer en 1920×1080, puis recadrer et zoomer sur la zone active pour le 1080×1920.
- **Ne pas redessiner d'interface Claude** avec les composants remotion. Ils servent à l'habillage — titres, badges, barre de progression — pas à simuler le produit.
- Tant qu'une capture manque, laisser un emplacement neutre et le signaler. Ne jamais inventer un texte d'écran pour combler.

### 3. Logos et marques
- **Ne pas redessiner le logo Claude ou Anthropic en SVG.** Fichiers officiels depuis le press kit d'Anthropic (anthropic.com → Newsroom → « Media assets »), intégrés comme images.
- Règles d'usage : anthropic.com/legal/trademark-guidelines. Usage éditorial et pédagogique, logo non modifié, aucune suggestion de partenariat.
- Les captures réelles contiennent déjà l'interface et son identité : c'est la source la plus propre.
- La marque d'un produit tiers ne prend jamais la place du logo Chrono IA.

### 4. Animation
Maximum **2 écrans de texte pur par module**. Aucun plan ne reste plus de 3 secondes sans qu'un élément change d'état — pas seulement un mouvement de caméra : quelque chose apparaît, se coche, se barre, se remplit.

| Procédé | Spécification |
|---|---|
| Zoom d'attention | `scale` 1.0 → 1.35 centré sur l'élément dont parle la voix, 600 ms, easing out |
| Panoramique | Translation lente et continue pendant les plans longs |
| Frappe au clavier | Accélérer la capture réelle ×2 ou ×3 — ne pas animer lettre par lettre |
| Curseur | Le curseur réel de la capture. Ne pas en dessiner un artificiel |
| Annotation | Cadre ou flèche rouge Chrono IA **par-dessus** la capture, apparition 300 ms |
| Réponse qui s'écrit | Garder le streaming réel, accéléré ×3 |
| Transition entre beats | Coupe franche ou glissement latéral 250 ms. Jamais de fondu long |
| Comparaison | Split vertical haut/bas, les deux moitiés visibles en même temps |
| Sous-titres | 2 à 4 mots par carte, bas de l'écran, synchronisés au mot — **découpés par groupe de sens, jamais par simple comptage** (voir ci-dessous) |
| Habillage fixe | Logo Chrono IA + barre de progression en haut |
| Parallaxe de fond | Le fond dérive de 2-3 px dans le sens inverse du contenu |

**Découpage des sous-titres : par groupe de sens, pas par comptage.**

Le module 1 a révélé le défaut. La transcription disait bien « mot de passe, numéro de compte ». Le découpage par nombre de mots affichait, lui :

    104,95 s   donnée sensible [mot]
    105,40 s   de [passe] numéro
    105,95 s   de passe [numéro]
    106,55 s   de [compte] rien

Ni « mot de passe » ni « numéro de compte » n'apparaissait entier. Un relecteur a lu « mot de compte » et a cru à une faute de frappe : le texte était juste, c'est le découpage qui le hachait. Deux règles dans le découpeur de `src/shared/style.tsx` :

- **Une carte ne commence jamais par un mot qui s'accroche à ce qui précède** : de, du, des, d', le, la, les, l', à, au, aux, en, et, un, une, ce, ces, son, sa, ses, votre, vos, qui, que, pour, sur, dans, par, avec. Si la carte suivante devait commencer par l'un d'eux, le mot précédent la rejoint. Cette seule règle corrige l'exemple ci-dessus.
- **Couper de préférence là où la voix marque une pause** : plus de 350 ms entre deux mots dans `captions.json`. La transcription n'a pas de ponctuation ; les pauses sont les seules frontières de phrase dont on dispose.

La cible reste 3 mots, la fourchette 2 à 4, mais la première règle l'emporte sur le compte.

**Son :** un « ding » court sur chaque succès, un souffle léger sur les transitions, lit musical sous la voix. **À éviter :** fondus longs, textes sans raison, plan fixe pendant que la voix continue, effets de particules.

### 5. Véracité
Revérifier le jour du tournage, sur claude.com et le centre d'aide officiel, quel plan est nécessaire pour chaque fonction montrée. Ne jamais présenter une fonction payante comme gratuite, ni l'inverse. Ne jamais afficher un chiffre de limite : les offres changent, la vidéo reste. Toute commande ou tout nom de fonction affiché est vérifié dans la documentation officielle le jour du tournage, et la source notée.

### 6. Ce qui ne se décide pas au niveau de l'épisode
Voix, débit, police, palette, habillage, vouvoiement, carte de fin. Conventions de chaîne. Si l'une pose problème sur un épisode : le signaler et attendre, ne pas la changer localement.

**Le vouvoiement vaut partout, carte de fin comprise.** Pas de tutoiement sur le dernier plan : ce serait le seul endroit de toute la vidéo où la chaîne change de registre.

### 7. Numérotation, carte de fin, découpage

**La série est ouverte.** Elle continue au-delà de la semaine 1. La numérotation porte donc la semaine, jamais un numéro d'épisode absolu : « Semaine 1 · 1/7 », « Semaine 2 · 1/6 ». La semaine reste une unité finie que le spectateur peut terminer ; un « #37 » nu dirait seulement à un nouveau venu qu'il est irrattrapablement en retard.

**Carte de fin — composant construit, pas une note de montage.** 5 secondes, habillage de chaîne, bouton S'abonner.
VO : « Abonnez-vous pour la suite. » (~1,5 s), puis musique seule.

Elle est **ajoutée à la version Short uniquement** et **retirée du film long**. Si elle vivait à l'intérieur du module, le film de 20 minutes contiendrait des appels à l'abonnement en son milieu. C'est pour cette raison qu'elle est une composition à part, et non les dernières secondes du module.

**Découpage.** Le film long enchaîne les modules de la semaine avec les transitions indiquées, sans aucune carte de fin intermédiaire : une seule, à la toute fin. Pour chaque Short : couper à la limite du module, habillage de chaîne en ouverture, carte de fin en fermeture.

### 8. Rien n'entre en production sans passer par le LLM Council

Avant toute construction et avant tout rendu — script à valider, composition à bâtir, correction de fond — le dossier passe d'abord par le LLM Council.

Ce qu'il reçoit : le script du module, la liste des captures, les durées mesurées, et ce qui change par rapport au module précédent. Ce qu'on en attend : les erreurs de fond, les affirmations non vérifiées, et les endroits où le montage trahirait le texte.

Le calcul est simple : un rendu complet coûte trente-trois minutes et une relecture en coûte quelques-unes. Les trois cycles de reconstruction du module 1 — géométrie du split, chemins audio, découpage des sous-titres — auraient tous pu être vus avant le premier rendu.

Hors périmètre : `captions.json`. Transcrire une voix déjà approuvée et corriger le résultat mot à mot contre le script existant n'est pas une décision éditoriale, c'est une dérivation mécanique — elle ne repasse pas par le Council.

---

# MODULE 1 — Premiers pas : configurer son compte
*416 mots. Validé en production à 2:52,8.*

### Captures
1. Ouverture de claude.ai sur navigateur, page d'accueil.
2. Création de compte : saisie de l'adresse, écran du code à six chiffres, validation, arrivée dans la conversation.
3. Bas de la zone de saisie, où le nom du plan est affiché.
4. Clic sur l'initiale en haut à droite → Réglages → section langue → sélection du français.
5. Réglages → zone des instructions personnelles → frappe d'une instruction.
6. Conversation A : question vague « aide-moi à écrire un e-mail » + réponse complète.
7. Conversation B : la question précise (texte au beat 7) + réponse complète.

### Script

**BEAT 1 — Accroche · 0:00–0:05** *(12 mots)*
Écran : capture 1, claude.ai qui s'ouvre. Zoom lent vers le centre.
VO : « Trois réglages à faire avant votre toute première question à Claude. »

**BEAT 2 — Promesse · 0:05–0:20** *(36 mots)*
Écran : carte de texte Chrono IA (1 sur 2). Mots clés surlignés en rouge.
VO : « Si vous les sautez, vous allez trouver l'outil décevant. Et ce ne sera pas la faute de l'outil. En trois minutes : on configure le compte correctement, et on pose une première vraie question. »

**BEAT 3 — Ce que c'est · 0:20–0:40** *(49 mots)*
Écran : capture 1 en panoramique lent. Logo officiel Claude en incrustation discrète, coin bas droit.
VO : « Claude est un assistant IA développé par Anthropic. On y accède depuis un navigateur, sur claude point a i, ou depuis l'application mobile. La création du compte se fait avec une simple adresse e-mail. Pas de carte bancaire, pas d'essai qui se transforme en abonnement. »

**BEAT 4 — Étape 1, créer le compte · 0:40–1:05** *(61 mots)*
Écran : capture 2, accélérée ×2. Puis capture 3, zoom 1.35 sur le nom du plan, cadre rouge.
VO : « Étape une. Vous entrez votre adresse, vous recevez un code à six chiffres, vous le collez. Vous arrivez directement dans la conversation. Et notez ce détail, en bas de l'écran : le nom du plan. Tant qu'il indique gratuit, vous ne payez rien, et rien ne se déclenchera sans que vous le demandiez. »

**BEAT 5 — Étape 2, la langue · 1:05–1:28** *(55 mots)*
Écran : capture 4. Suivre le curseur réel. Zoom sur le menu au moment de la sélection.
VO : « Étape deux, et c'est celle que presque tout le monde oublie. Ouvrez les réglages, en cliquant sur votre initiale en haut à droite. Vous y trouvez la langue. Réglez-la en français une bonne fois pour toutes. Sinon vous allez recevoir la moitié de vos réponses en anglais, sans comprendre pourquoi. »

**BEAT 6 — Étape 3, les instructions permanentes · 1:28–1:53** *(61 mots)*
Écran : capture 5, frappe accélérée ×2. L'instruction reste lisible trois secondes après la frappe.
VO : « Étape trois, la plus utile des trois. Toujours dans les réglages, cherchez la zone où vous décrivez comment vous voulez qu'on vous réponde. Écrivez-y ce que vous répéteriez sinon à chaque conversation. Par exemple : réponds-moi en français, va droit au but, et dis-moi quand tu n'es pas sûr. Vous l'écrivez une fois, c'est appliqué partout. »

**BEAT 6b — Les deux précautions · 1:53–2:12** *(45 mots)*
Écran : rester sur la capture 5, puis un placeholder de mot de passe barré et un tampon rouge « JAMAIS ».
VO : « Deux précautions quand même. N'y mettez aucune donnée sensible : mot de passe, numéro de compte, rien de tout ça. Et si pour une conversation précise vous voulez autre chose, dites-le simplement dans le message : la consigne du moment passe devant celle des réglages. »

**BEAT 7 — La première question · 2:12–2:44** *(78 mots)*
Écran : split vertical. Moitié haute, capture 6. Moitié basse, capture 7. Badge gris « Vague » en haut, badge rouge « Précis » en bas. Les deux réponses défilent en même temps, ×3.
VO : « Maintenant, la première question. Et c'est là que tout se joue. Regardez la différence. En haut : aide-moi à écrire un e-mail. La réponse est générique, vous allez devoir tout refaire. En bas : aide-moi à écrire un e-mail à mon professeur de droit, pour demander un délai de trois jours sur un travail à rendre, ton poli, cinq lignes maximum. Même outil. Deux secondes de plus à écrire. Et une réponse utilisable telle quelle. »

**BEAT 8 — Bonne pratique · 2:44–2:59** *(36 mots)*
Écran : carte de texte Chrono IA (2 sur 2). Les quatre mots apparaissent un par un, en rouge : destinataire, but, ton, longueur.
VO : « La règle à retenir : donnez le destinataire, le but, le ton et la longueur. Quatre informations. C'est ce qui sépare une réponse décevante d'une réponse que vous envoyez sans la retoucher. »

**BEAT 9 — Plan et transition · 2:59–3:12** *(33 mots)*
Écran : retour sur la capture 3, zoom sur la mention du plan.
VO : « Tout ce qu'on vient de faire est inclus dans le plan gratuit. Maintenant qu'on a les bases, voyons ce que ça donne sur un long document. »

---

# MODULE 2 — Résumer et retravailler un texte
*390 mots. Voix mesurée : 2:46,5.*

### Captures
1. Un PDF de dix à quinze pages déposé dans la conversation (bouton plus, sélection, aperçu).
2. Prompt faible : « Résume ce document. » + réponse complète.
3. Prompt fort (texte au beat 6) + réponse complète.
4. Relance de correction : « Le point trois est trop technique, réécris-le simplement. » + réponse.
5. Prompt avec pagination : « Indique le numéro de page pour chaque point. » + réponse.
6. Prompt d'extraction ciblée (texte au beat 7b) + la réponse sous forme de tableau.

### Script

**BEAT 1 — Accroche · 0:00–0:05** *(9 mots)*
Écran : capture 1, le PDF glissé dans la conversation. Zoom sur le compteur de pages.
VO : « Quinze pages à lire. Vous avez dix minutes. »

**BEAT 2 — Promesse · 0:05–0:17** *(29 mots)*
Écran : carte de texte (1 sur 2).
VO : « Claude peut les résumer. Mais si vous demandez juste résume, vous allez obtenir un texte fade, que vous devrez relire en entier. Voilà comment demander correctement. »

**BEAT 3 — Ce que c'est · 0:17–0:33** *(38 mots)*
Écran : capture 1 en panoramique.
VO : « Vous pouvez coller un texte directement dans la conversation, ou déposer un fichier : un PDF, un document Word, un article. Claude le lit en entier, et travaille dessus. Résumé, reformulation, comparaison, extraction des points clés. »

**BEAT 4 — Déposer le fichier · 0:33–0:46** *(28 mots)*
Écran : capture 1, le clic sur le bouton plus, cadre rouge autour du bouton, puis l'aperçu qui s'affiche.
VO : « On dépose le fichier avec le bouton plus, en bas de la zone de saisie. L'aperçu s'affiche : le document est bien pris en compte. »

**BEAT 5 — Le mauvais réflexe · 0:46–1:05** *(42 mots)*
Écran : capture 2. La réponse défile ×3. Surbrillance grise sur deux phrases creuses.
VO : « Première tentative, celle que tout le monde fait : résume ce document. Regardez le résultat. Ce n'est pas faux. Mais c'est plat, c'est long, et ça ne vous dit pas quoi en faire. »

**BEAT 6 — Le bon prompt · 1:05–1:31** *(62 mots)*
Écran : capture 3. Frappe ×2. Les trois ajouts soulignés en rouge au fur et à mesure : longueur, public, contrainte.
VO : « Deuxième tentative. On ajoute trois choses : la longueur, le public visé, et ce qu'il faut absolument garder. Résume ce document en cinq points, pour quelqu'un qui doit le présenter à l'oral demain et qui n'y connaît rien, et garde les chiffres exacts. Et là, la réponse est directement utilisable. »

**BEAT 7 — Affiner sans tout refaire · 1:31–1:48** *(40 mots)*
Écran : capture 4.
VO : « Et vous n'êtes pas obligé de repartir de zéro. Vous pouvez corriger un seul point : le point trois est trop technique, réécris-le simplement. Claude garde tout le reste. C'est une conversation, pas un distributeur. »

**BEAT 7b — Extraire plutôt que résumer · 1:48–2:25** *(89 mots)*
Écran : capture 6. Le tableau se construit ligne par ligne. Cadre rouge sur les trois colonnes demandées.
VO : « Et parfois, ce que vous voulez n'est pas un résumé du tout. Vous voulez trois informations précises, noyées dans quarante pages. Demandez-les directement : donne-moi uniquement les dates, les montants et le nom des parties, sous forme de tableau. Vous obtenez un tableau, pas un texte à relire. C'est souvent plus utile qu'un résumé, et beaucoup plus rapide à vérifier. Même logique pour comparer : collez deux versions d'un document et demandez ce qui a changé entre les deux. Claude ne se fatigue pas sur ce genre de travail. Vous, si. »

**BEAT 8 — L'avertissement · 2:25–2:50** *(60 mots)*
Écran : capture 5, zoom sur les numéros de page cités dans la réponse.
VO : « Un avertissement, et il est important. Un résumé supprime de l'information : c'est son travail. Si le document compte pour un examen, un contrat ou une décision, relisez les passages d'origine sur les points qui vous engagent. Demandez d'ailleurs la pagination : indique le numéro de page pour chaque point. Vous retrouvez la source en dix secondes. »

**BEAT 9 — Plan et transition · 2:50–3:02** *(37 mots)*
Écran : carte de texte (2 sur 2).
VO : « Le dépôt de fichiers fonctionne sur le plan gratuit, avec une limite de taille et un nombre de messages par jour. Prochain point : comment savoir si ce que Claude affirme est vrai. »

---

# MODULE 3 — Rechercher avec des sources vérifiables
*394 mots. Voix mesurée : 2:36,9.*

### Captures
1. Question d'actualité posée, déclenchement visible de la recherche, réponse avec pastilles de sources numérotées.
2. Clic sur une pastille, ouverture de la page source, défilement jusqu'au passage concerné.
3. Prompt exigeant les sources (texte au beat 6) + réponse.
4. Prompt de comparaison de sources contradictoires (texte au beat 7) + réponse.
5. Une réponse factuelle sans aucune source, puis la relance « vérifie ça sur le web » et la réponse sourcée qui suit.

### Script

**BEAT 1 — Accroche · 0:00–0:05** *(12 mots)*
Écran : capture 1, zoom sur les pastilles de sources numérotées.
VO : « Une IA qui se trompe avec assurance, c'est le pire des cas. »

**BEAT 2 — Promesse · 0:05–0:12** *(16 mots)*
Écran : carte de texte (1 sur 2).
VO : « Voilà comment obtenir d'où vient chaque information, et comment la vérifier en dix secondes. »

**BEAT 3 — Ce que c'est · 0:12–0:36** *(57 mots)*
Écran : capture 1, panoramique sur la réponse.
VO : « Par défaut, Claude répond à partir de ce qu'il a appris pendant son entraînement. Ça veut dire deux choses. Il ne connaît pas les événements les plus récents. Et il peut se tromper sans le signaler. La recherche web corrige ça : Claude va chercher sur internet, et cite les pages qu'il a utilisées. »

**BEAT 4 — La recherche en action · 0:36–0:58** *(50 mots)*
Écran : capture 1 en entier, ×2, de la question jusqu'à l'apparition des sources. Cadre rouge sur l'indicateur de recherche.
VO : « On pose une question qui dépend de l'actualité : des horaires, un tarif, une règle qui a changé cette année. Regardez : la recherche se déclenche, et la réponse arrive avec des sources numérotées à côté des affirmations. »

**BEAT 5 — Cliquer, vraiment · 0:58–1:22** *(56 mots)*
Écran : capture 2. Zoom sur le passage de la page source, surbrillance rouge de la phrase correspondante.
VO : « Deuxième étape, et c'est celle qu'on saute toujours : cliquez. La page s'ouvre. Vérifiez que la phrase citée dit bien ce que la réponse affirme. Dans la grande majorité des cas, oui. Dans certains cas, non. Et ce sont précisément ceux-là qui vous coûteraient cher. »

**BEAT 6 — L'exiger dès le départ · 1:22–1:40** *(43 mots)*
Écran : capture 3, frappe ×2.
VO : « Vous pouvez aussi l'imposer dès le départ. Ajoutez à votre question : cherche sur le web, et donne-moi la source pour chaque affirmation chiffrée. Claude n'invente plus de chiffre sans pouvoir le rattacher à une page. »

**BEAT 6b — La réponse sans source · 1:40–2:23** *(104 mots)*
Écran : capture 5. D'abord la réponse sans source, plan fixe très court puis zoom sur l'absence de pastilles, cadre rouge vide. Puis la relance et la réponse sourcée, en contraste.
VO : « Maintenant, le cas qu'il faut savoir repérer. Vous posez une question factuelle, la réponse arrive, elle est fluide, elle est détaillée, et il n'y a aucune source. Ça ne veut pas dire que c'est faux. Ça veut dire que personne n'a vérifié. Une IA ne signale pas ses propres hésitations : elle écrit une information incertaine exactement du même ton qu'une information solide. Prenez donc l'habitude de regarder s'il y a des sources avant même de lire ce qui est écrit. Et s'il n'y en a pas sur un point qui compte, relancez simplement : vérifie ça sur le web, et donne-moi la page. »

**BEAT 7 — Sources contradictoires · 2:23–2:40** *(40 mots)*
Écran : capture 4, split vertical sur les deux sources comparées.
VO : « Et si deux sources se contredisent ? Ne tranchez pas au hasard. Demandez : ces deux sources ne disent pas la même chose, compare-les, et dis-moi laquelle est la plus récente et la plus officielle. »

**BEAT 8 — La règle · 2:40–2:55** *(38 mots)*
Écran : carte de texte (2 sur 2).
VO : « La règle : pour un chiffre, une date, un prix ou une règle de droit, cliquez sur la source avant de le recopier quelque part. Une réponse sans source n'est pas une réponse vérifiée. »

**BEAT 9 — Plan et transition · 2:55–3:05** *(31 mots)*
Écran : capture 1, plan large.
VO : « La recherche web est disponible sur le plan gratuit. On a des réponses fiables. Reste à ne pas réexpliquer son contexte à chaque fois. C'est le prochain point. »

---

# MODULE 4 — Organiser son travail avec les Projects
*396 mots. Voix mesurée : 2:39,8.*

### Captures
1. Liste des conversations en vrac dans la barre latérale.
2. Création d'un Project : menu Projects, nouveau, saisie du nom.
3. Saisie des instructions permanentes du Project (texte au beat 5).
4. Dépôt d'un ou deux fichiers de référence dans le Project.
5. Nouvelle conversation dans le Project, question très courte, réponse déjà contextualisée.
6. Retour dans les instructions du Project quelques jours plus tard : ajout d'une ligne, suppression d'une autre.

### Script

**BEAT 1 — Accroche · 0:00–0:06** *(12 mots)*
Écran : capture 1, défilement rapide de la liste de conversations.
VO : « Vous réexpliquez le même contexte pour la dixième fois cette semaine. »

**BEAT 2 — Promesse · 0:06–0:17** *(24 mots)*
Écran : carte de texte (1 sur 2).
VO : « Il y a un endroit prévu exactement pour ça. Et bien utilisé, c'est ce qui change le plus votre usage au quotidien. »

**BEAT 3 — Ce que c'est · 0:17–0:39** *(52 mots)*
Écran : capture 2, plan large sur la structure d'un Project.
VO : « Un Project, c'est un espace qui regroupe trois choses autour d'un même sujet. Vos conversations. Vos fichiers de référence. Et des instructions permanentes. Tout ce que vous y mettez est automatiquement connu dans chaque nouvelle conversation ouverte dans ce Project. »

**BEAT 4 — Créer · 0:39–0:55** *(38 mots)*
Écran : capture 2, suivre le curseur, zoom sur le champ du nom.
VO : « On le crée depuis le menu de gauche. On lui donne un nom clair : le nom du cours, du client, du dossier en cours. Un sujet, un Project. »

**BEAT 5 — Les instructions permanentes · 0:55–1:30** *(80 mots)*
Écran : capture 3, frappe ×2. L'instruction reste à l'écran quatre secondes.
VO : « Ensuite, le champ d'instructions. C'est le cœur du système. Écrivez-y ce qui reste vrai pour tout le projet. Par exemple, pour un cours : je suis étudiant en deuxième année de droit à Genève, réponds en français, cite toujours l'article de loi concerné, et signale-moi quand une règle est spécifique à la Suisse. Ça, vous ne le réécrirez plus jamais. »

**BEAT 6 — Les fichiers · 1:30–1:42** *(30 mots)*
Écran : capture 4, dépôt ×2.
VO : « Puis les fichiers de référence. Le plan du cours, le cahier des charges, vos notes. Déposés une fois, disponibles dans toutes les conversations du Project. »

**BEAT 7 — La preuve · 1:42–2:05** *(53 mots)*
Écran : capture 5. Zoom sur la question très courte, puis sur la réponse. Cadre rouge sur les éléments qui viennent des instructions.
VO : « Et voilà le résultat. Nouvelle conversation, une question de six mots. La réponse tient déjà compte de tout ce qu'on a mis en place : la langue, le niveau, le pays, les documents. Plus un seul copier-coller de contexte. »

**BEAT 7b — Faire vivre le Project · 2:05–2:42** *(89 mots)*
Écran : capture 6. Une ligne s'ajoute en vert, une autre se barre en rouge. Puis un plan sur deux Projects distincts côte à côte dans la barre latérale.
VO : « Et un Project, ça se corrige. Au bout de quelques jours, vous allez remarquer que vous répétez encore une chose : c'est justement celle qui manque dans vos instructions. Ajoutez-la, et elle ne reviendra plus. À l'inverse, retirez ce qui ne sert plus : des instructions trop longues finissent par se contredire entre elles. Une page bien écrite vaut mieux que cinq pages accumulées. Et gardez vraiment un Project par sujet. Si vous mélangez votre travail et vos cours dans le même, les instructions des deux vont se marcher dessus. »

**BEAT 8 — Bonne pratique · 2:42–2:52** *(24 mots)*
Écran : carte de texte (2 sur 2).
VO : « Deux conseils, pour résumer. Un Project par sujet. Et relisez vos instructions régulièrement : ce qui manque, c'est ce que vous répétez encore. »

**BEAT 9 — Plan et transition · 2:52–3:05** *(44 mots)*
Écran : capture 2, plan large.
VO : « Les Projects existent sur le plan gratuit. Le nombre de projets et la taille des fichiers augmentent sur les plans payants : vérifiez les limites affichées dans votre compte. Prochain point : quand une réponse ne suffit plus, Claude peut construire l'outil. »

---

# MODULE 5 — Créer un outil avec les Artifacts
*383 mots. Voix mesurée : 2:39,8.*

### Captures
1. Demande du calculateur (texte au beat 4) et apparition du panneau latéral.
2. Utilisation réelle de l'outil : saisie de notes et de coefficients, affichage du résultat.
3. Demande de modification (texte au beat 6) et mise à jour de l'outil.
4. Test d'un cas dont on connaît la réponse à l'avance.
5. Menu de partage ou de reprise de l'artifact.
6. Un artifact qui a un vrai défaut, la description du symptôme, et la correction qui suit.
7. Deux ou trois autres artifacts très différents, en plans courts : une page de présentation, un quiz, un tableau de suivi.

### Script

**BEAT 1 — Accroche · 0:00–0:06** *(12 mots)*
Écran : capture 2, les doigts tapent des valeurs, le résultat change en direct. Zoom sur le champ de résultat.
VO : « Ça, ce n'est pas une image. C'est un outil qui fonctionne. »

**BEAT 2 — Promesse · 0:06–0:14** *(18 mots)*
Écran : carte de texte (1 sur 2).
VO : « Et il a été créé en une phrase, pendant la conversation, sans écrire une ligne de code. »

**BEAT 3 — Ce que c'est · 0:14–0:40** *(62 mots)*
Écran : capture 1, plan large, conversation à gauche et panneau à droite.
VO : « Quand vous demandez quelque chose qui se regarde ou se manipule, une page, un tableau de bord, une petite application, un document mis en forme, Claude l'affiche dans un panneau à côté de la conversation. Ça s'appelle un artifact. Vous l'utilisez tout de suite, et vous demandez des modifications sans rien recommencer. »

**BEAT 4 — La demande · 0:40–1:00** *(44 mots)*
Écran : capture 1, frappe ×2, puis apparition du panneau.
VO : « On demande précisément. Crée-moi un calculateur de moyenne : je saisis des notes sur six, avec un coefficient pour chacune, et il affiche la moyenne pondérée. Description du comportement voulu. Rien de technique. »

**BEAT 5 — Le test · 1:00–1:25** *(55 mots)*
Écran : capture 2 puis capture 4. Cadre rouge sur le résultat au moment où il correspond au calcul attendu.
VO : « L'outil apparaît à droite. On le teste immédiatement, avec de vraies valeurs. Et surtout, avec un cas dont vous connaissez déjà la réponse. C'est le seul moyen de savoir si le calcul est juste avant de vous en servir pour de bon. »

**BEAT 6 — L'itération · 1:25–1:52** *(62 mots)*
Écran : capture 3. Split avant/après sur la zone modifiée uniquement.
VO : « Un détail ne va pas ? On ne redemande pas tout. On corrige ce point précis : arrondis à deux décimales, et affiche un message si la moyenne passe sous quatre. Claude modifie l'outil existant et garde le reste intact. Chaque aller-retour améliore la même chose, au lieu de repartir de zéro. »

**BEAT 6b — Quand ça ne marche pas · 1:52–2:35** *(104 mots)*
Écran : capture 6 d'abord — le défaut visible à l'écran, cadre rouge sur le symptôme, puis la frappe de la description et la correction. Puis capture 7 en montage rapide, trois artifacts différents en trois secondes chacun.
VO : « Et quand le résultat ne marche pas ? Parce que ça arrive. La bonne réaction n'est pas de tout jeter, c'est de décrire le symptôme. Pas : ça ne marche pas. Mais : quand je saisis une note avec une virgule, le total affiche zéro. Vous décrivez ce que vous voyez, Claude corrige la cause. C'est exactement ce que vous diriez à un collègue. Et le calculateur n'est qu'un exemple. Dans le même panneau, vous pouvez demander une page de présentation pour une association, un petit quiz de révision, un tableau de suivi. Dès que quelque chose se regarde ou se clique, c'est un artifact. »

**BEAT 7 — Le garder · 2:35–2:50** *(36 mots)*
Écran : capture 5.
VO : « Et l'outil ne disparaît pas à la fin de la conversation. Vous pouvez y revenir plus tard, le partager par lien, ou le reprendre pour en faire une autre version. »

**BEAT 8 — Bonne pratique · 2:50–3:02** *(32 mots)*
Écran : carte de texte (2 sur 2).
VO : « Deux règles. Décrivez le comportement attendu, pas la technique. Et vérifiez toujours le résultat sur un cas connu avant de faire confiance à l'outil pour un calcul qui compte. »

**BEAT 9 — Plan et transition · 3:02–3:10** *(24 mots)*
Écran : capture 1, plan large.
VO : « Les artifacts sont disponibles sur le plan gratuit. Même logique maintenant, mais pour un fichier complet, prêt à envoyer. »

---

# MODULE 6 — Générer un fichier prêt à l'emploi
*394 mots. Voix mesurée : 2:38,1.*

### Captures
1. Demande vague « fais-moi un rapport » + résultat mal structuré.
2. Demande structurée (texte au beat 4) + résultat.
3. Validation du plan seul avant rédaction (texte au beat 5) + plan proposé.
4. Correction d'une section unique + résultat.
5. Téléchargement du fichier, puis ouverture réelle dans Word.
6. Demande de tableau avec colonnes nommées (texte au beat 6b), puis le fichier ouvert dans Excel, où l'on change une valeur et le total se recalcule.

### Script

**BEAT 1 — Accroche · 0:00–0:06** *(12 mots)*
Écran : capture 5, le fichier qui se télécharge puis s'ouvre dans Word. Zoom sur la mise en forme.
VO : « Pas du texte dans une fenêtre. Un vrai fichier, prêt à envoyer. »

**BEAT 2 — Promesse · 0:06–0:18** *(30 mots)*
Écran : carte de texte (1 sur 2).
VO : « À condition de dire à l'avance ce que vous voulez. Sinon, vous passerez plus de temps à remettre en forme qu'il ne vous en aurait fallu pour écrire. »

**BEAT 3 — Ce que c'est · 0:18–0:36** *(43 mots)*
Écran : capture 5, panoramique sur le document ouvert.
VO : « Claude peut produire un document mis en forme, un tableau avec ses formules, une présentation. Vous le téléchargez, et vous l'ouvrez normalement dans Word, Excel ou PowerPoint. Avec ses titres, ses styles et sa structure. »

**BEAT 4 — L'erreur classique · 0:36–1:00** *(56 mots)*
Écran : capture 1, puis capture 2. Split vertical : en haut le résultat vague, en bas le résultat structuré.
VO : « L'erreur classique, c'est de demander fais-moi un rapport, puis de corriger pendant une heure. Faites l'inverse : donnez la structure d'abord. Fais-moi un document de deux pages, avec ces quatre sections, dans cet ordre, en vouvoiement, et un tableau récapitulatif à la fin. »

**BEAT 5 — Valider le plan d'abord · 1:00–1:29** *(66 mots)*
Écran : capture 3. Cadre rouge sur le plan proposé.
VO : « Mieux encore, et c'est le conseil le plus rentable de cette vidéo : demandez d'abord le plan seul. Propose-moi seulement le plan, je valide avant que tu rédiges. Trente secondes de vérification, qui vous épargnent une réécriture complète. Parce que corriger un plan de six lignes est infiniment plus rapide que corriger quatre pages. »

**BEAT 6 — Corriger par section · 1:29–1:42** *(33 mots)*
Écran : capture 4. Zoom sur la seule section modifiée.
VO : « Une fois rédigé, on corrige section par section. La section deux est trop longue, ramène-la à un paragraphe. Le reste du document ne bouge pas. »

**BEAT 6b — Le cas du tableau · 1:42–2:11** *(68 mots)*
Écran : capture 6, première partie. Les noms de colonnes apparaissent un par un en rouge pendant la frappe, puis le tableau se construit.
VO : « Le cas du tableau mérite un mot à part. Là, ne décrivez pas un contenu, décrivez des colonnes. Fais-moi un tableau avec une ligne par dépense, et les colonnes date, catégorie, montant, et une colonne qui calcule le total cumulé. Vous nommez les colonnes, vous dites quel calcul vous voulez, et vous récupérez un fichier qui calcule tout seul, au lieu d'un tableau mort. »

**BEAT 7 — Télécharger · 2:11–2:23** *(29 mots)*
Écran : capture 5, bouton de téléchargement en cadre rouge, puis ouverture du fichier.
VO : « Puis on télécharge. Le fichier s'ouvre comme n'importe quel autre, et vous pouvez continuer à le modifier vous-même. »

**BEAT 7b — Les trois vérifications · 2:23–2:47** *(55 mots)*
Écran : capture 6, deuxième partie. Trois coches qui apparaissent une par une pendant qu'on change une valeur et que le total se recalcule.
VO : « Et à l'ouverture, vérifiez trois choses, toujours dans le même ordre. Que les titres sont bien des titres, et pas du texte en gras. Que les totaux se recalculent quand vous changez une valeur. Et que rien n'a été inventé : un nom, une date, un chiffre que vous n'avez jamais donné. »

**BEAT 8 — L'avertissement · 2:47–2:58** *(28 mots)*
Écran : carte de texte (2 sur 2). Les trois mots en rouge : chiffres, noms, dates.
VO : « Parce qu'un document qui a l'air professionnel se relit moins attentivement. C'est exactement le piège. Relisez le contenu, pas la mise en forme. »

**BEAT 9 — Plan et transition · 2:58–3:10** *(39 mots)*
Écran : capture 5, plan large.
VO : « Selon le format et la longueur, ces générations consomment vite le quota quotidien du plan gratuit. Ce qui nous amène à la dernière question de la semaine : quel plan vous correspond. »

---

# MODULE 7 — Quel plan Claude choisir selon votre usage
*409 mots. Voix mesurée : 2:36,2.*

### Captures
1. Message de limite atteinte, si l'occasion se présente pendant la semaine de tournage (sinon, un plan sur le sélecteur de modèle).
2. Page officielle des plans sur claude.com, défilement lent — ne pas s'arrêter sur les prix, ils dateront.
3. Sélecteur de modèle dans la conversation.
4. Récapitulatif monté à partir d'un plan court de chacun des six modules précédents.
5. L'écran du compte où l'on voit comment changer ou arrêter une offre — sans montrer de montant.

### Script

**BEAT 1 — Accroche · 0:00–0:04** *(4 mots)*
Écran : capture 4, les six usages défilent vite, puis arrêt sur image.
VO : « Gratuit, ou payant ? »

**BEAT 2 — Promesse · 0:04–0:20** *(37 mots)*
Écran : carte de texte (1 sur 2).
VO : « Je ne vais pas vous dire quoi prendre. Ce n'est pas à moi de juger votre budget ni votre usage. Je vais vous donner les trois questions qui décident à votre place. »

**BEAT 3 — Le cadre · 0:20–0:38** *(46 mots)*
Écran : capture 2, défilement lent, sans arrêt sur les montants.
VO : « Précision d'abord : les offres changent régulièrement, et les limites exactes sont affichées dans votre compte. Donc ce qui suit, ce ne sont pas des chiffres. Ce sont des repères d'usage, qui resteront valables quand les prix auront bougé. »

**BEAT 4 — Question 1, la fréquence · 0:38–1:04** *(58 mots)*
Écran : capture 1, cadre rouge sur le message de limite.
VO : « Première question : à quelle fréquence vous butez sur la limite de messages. Si ça ne vous arrive jamais, la question est réglée, restez au gratuit, vous n'avez rien à gagner à payer. Si ça vous arrive en milieu d'après-midi, tous les jours, vous avez aussi votre réponse. »

**BEAT 5 — Question 2, confort ou travail · 1:04–1:35** *(68 mots)*
Écran : capture 4, les usages reclassés en deux colonnes : occasionnel et quotidien.
VO : « Deuxième question : est-ce du confort, ou est-ce que c'est dans votre travail ? Dépanner un e-mail de temps en temps, préparer un résumé avant un examen : le gratuit suffit. Préparer vos cours chaque semaine, traiter vos dossiers, produire quelque chose qu'on attend de vous : là, le temps gagné se compare honnêtement au prix d'un abonnement. »

**BEAT 6 — Question 3, la complexité · 1:35–2:01** *(60 mots)*
Écran : capture 3, zoom sur le sélecteur de modèle.
VO : « Troisième question : vos tâches sont-elles longues et complexes ? Sur une question courte, la différence entre les modèles se voit peu. Sur un raisonnement long, un gros document ou du code, elle se voit beaucoup. Si vos demandes tiennent en trois lignes, le modèle le plus avancé ne vous servira pas à grand-chose. »

**BEAT 7 — La méthode · 2:01–2:28** *(63 mots)*
Écran : carte de texte (2 sur 2), liste qui se remplit ligne par ligne.
VO : « La méthode que je recommande, et qui ne coûte rien : restez au gratuit pendant deux semaines, et notez chaque fois que vous êtes réellement bloqué. Si au bout de deux semaines la liste est vide, vous venez d'économiser un abonnement. Si elle est pleine, vous saurez exactement pourquoi vous payez, et pour quoi faire. »

**BEAT 7b — Commencer petit · 2:28–2:59** *(83 mots)*
Écran : capture 5. Une flèche qui monte d'un palier à l'autre, puis un cadre rouge sur l'endroit où l'on change ou arrête l'offre.
VO : « Un dernier repère, pour ceux qui décident de payer. Ne commencez pas par l'offre la plus chère en vous disant que vous verrez bien. Prenez la première offre payante, utilisez-la un mois pour de vrai, et regardez si vous butez encore sur quelque chose. Monter est facile. Se rendre compte au bout de six mois qu'on payait le double de ce qu'il fallait, c'est plus agaçant. Et vérifiez dans votre compte comment on change d'offre et comment on arrête, avant de vous engager. »

**BEAT 8 — Avertissement · 2:59–3:12** *(34 mots)*
Écran : capture 2, plan large.
VO : « Et vérifiez les prix et les limites sur le site officiel au moment où vous décidez. Les offres évoluent, et aucune vidéo n'est à jour éternellement, y compris celle-ci. »

**BEAT 9 — Clôture de semaine · fin** *(15 mots)*
Écran : habillage de fin Chrono IA, logo animé.
VO : « C'est la fin de cette première semaine. La semaine prochaine : les agents et les Skills. »
*L'appel à l'abonnement a été retiré d'ici : il est désormais sur la carte de fin, commune aux sept modules. Le garder aux deux endroits le dirait deux fois de suite.*

# Semaine 2 — Agents, Skills, personnalisation avancée

Plan validé des 6 modules dans `programme-apprendre-claude.md`. Mêmes règles de production que la Semaine 1 (section ci-dessus). Badge d'en-tête : « Semaine 2 · K/6 ».

# MODULE 8 — Qu'est-ce qu'un Skill et comment l'activer
*~400 mots (estimation — à recompter et mesurer avec edge-tts/ffprobe avant production, comme tous les modules).*

### Captures
1. Une conversation où la même instruction longue (ex. format d'une fiche de révision) est retapée dans deux messages successifs.
2. Le menu des Skills (dans les réglages, ou proposé pendant la conversation) : liste de Skills intégrés disponibles.
3. Activation d'un Skill pendant une conversation : une instruction courte suffit, le résultat arrive déjà structuré.
4. Split avant/après : à gauche l'instruction longue retapée (sans Skill), à droite l'instruction courte avec le Skill activé.
5. Un deuxième exemple de Skill intégré, différent du premier (ex. mise en forme d'un autre type de document), en plan court.

### Script

**BEAT 1 — Accroche · 0:00–0:05** *(10 mots)*
Écran : capture 1, le même texte long, encadré en rouge dans les deux messages.
VO : « Vous retapez la même instruction à chaque nouvelle conversation ? »

**BEAT 2 — Promesse · 0:05–0:16** *(23 mots)*
Écran : carte de texte (1 sur 2).
VO : « Il y a un moyen de l'enregistrer une fois, et de l'activer en un mot. Ça s'appelle un Skill. »

**BEAT 3 — Ce que c'est · 0:16–0:42** *(50 mots)*
Écran : capture 2, panoramique sur la liste des Skills.
VO : « Un Skill, c'est un ensemble d'instructions sauvegardé pour un type de tâche précis : comment présenter un document, comment structurer un tableau, comment répondre à un genre de question. Claude en propose déjà plusieurs, prêts à l'emploi. Et vous pouvez créer les vôtres — on verra comment dans la prochaine vidéo. »

**BEAT 4 — Où les trouver · 0:42–1:02** *(35 mots)*
Écran : capture 2, zoom sur un Skill de la liste, clic.
VO : « On les trouve dans les réglages, ou directement proposés par Claude pendant la conversation, quand la tâche s'y prête. Un clic suffit pour l'activer. »

**BEAT 5 — La différence · 1:02–1:38** *(62 mots)*
Écran : capture 4, split vertical.
VO : « Regardez la différence. Sans Skill, en haut : vous retapez le format voulu à chaque fois, la structure, le ton, les sections. Avec le Skill activé, en bas : une phrase suffit, par exemple, fais-moi une fiche de révision sur ce chapitre. Le format est déjà appliqué, vous n'avez plus à le redécrire. »

**BEAT 6 — Démonstration · 1:38–2:08** *(50 mots)*
Écran : capture 3, frappe ×2 puis apparition du résultat déjà structuré.
VO : « On l'active sur une vraie conversation. La demande reste courte. Et le résultat arrive directement dans le format attendu, sans qu'on ait eu à le préciser ligne par ligne. C'est tout l'intérêt : l'instruction longue, vous ne l'écrivez qu'une seule fois, au moment où le Skill a été créé. »

**BEAT 7 — La limite · 2:08–2:28** *(37 mots)*
Écran : capture 5, un deuxième exemple en plan court.
VO : « Un Skill reste un ensemble d'instructions, pas une garantie absolue. Vérifiez le premier résultat obtenu avant de vous reposer dessus régulièrement, exactement comme pour n'importe quelle réponse de Claude. »

**BEAT 8 — Plan et transition · 2:28–2:45** *(30 mots)*
Écran : capture 2, plan large.
VO : « Les Skills intégrés sont accessibles selon le plan — à vérifier sur claude.com le jour du tournage. Prochaine vidéo : créer le vôtre, sans écrire une ligne de code. »

---

## Checklist avant rendu de chaque module

- [ ] **Passage par le LLM Council effectué** — avant toute construction, pas après
- [ ] Voix générée avec `edge-tts`, voix `fr-FR-RemyMultilingualNeural`, `--rate=-10%`
- [ ] Mots comptés par script, pas à l'œil
- [ ] Durée audio mesurée avec ffprobe
- [ ] `durationInFrames` calculé depuis la durée audio réelle, pas codé en dur
- [ ] Durée finale au-dessus de 2:30 — sinon, signaler plutôt que compenser
- [ ] Durée de chaque beat relevée et reportée dans ce document
- [ ] Toutes les captures écran de la liste enregistrées et intégrées
- [ ] Aucune interface Claude redessinée en composants
- [ ] Aucun texte d'écran inventé : capture réelle ou liste vérifiée
- [ ] Logo officiel depuis le press kit Anthropic, non modifié
- [ ] Maximum 2 cartes de texte statiques
- [ ] Aucun plan de plus de 3 secondes sans changement d'état
- [ ] Sous-titres synchronisés, 2 à 4 mots par carte, découpés par groupe de sens
- [ ] Mentions de plan revérifiées sur claude.com le jour du tournage
- [ ] Badge d'en-tête au format « Semaine N · K/7 » (Semaine 1) ou « Semaine N · K/6 » (Semaine 2)
- [ ] Carte de fin présente sur le Short, absente du film long
