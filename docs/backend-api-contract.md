# Contrat API — notation des cibles d'acquisition

Audit du backend NestJS du Groupe Poncelet, réalisé le 11 décembre 2026.

Source inspectée : le dépôt voisin `Cas pratique` (contrôleurs, DTO, cas d'utilisation, mappers, seed, tests HTTP et schéma Prisma). Le serveur a été démarré sur le port 3000. Le document OpenAPI généré (`GET /api/docs-json`) et des appels réels ont été comparés au code. En cas d'écart, la réponse exécutée prime sur Swagger. Ces écarts sont listés en fin de document.

Le backend n'a pas été modifié.

## Base et documentation

| Élément | Valeur constatée |
|---|---|
| Préfixe global | Aucun. Les routes sont à la racine, pas sous `/api`. |
| Port | `PORT`, sinon `3000`. |
| URL locale vérifiée | `http://127.0.0.1:3000` |
| Swagger UI | `GET /api/docs` (public, monté hors du garde Nest) |
| OpenAPI JSON | `GET /api/docs-json` |
| OpenAPI YAML | `GET /api/docs-yaml` |
| Titre | Notation des cibles d'acquisition, version 1.0 |
| Format | JSON, `Content-Type: application/json; charset=utf-8` |
| CORS | Non configuré. Voir la section Limites. |

Variables d'environnement du backend : `PORT` et `DATABASE_URL`. Aucune clé d'API côté client autre que le jeton utilisateur.

## Authentification

Il n'existe pas de mot de passe, de login, de refresh ni de déconnexion.

L'identité est un jeton fixe transmis dans l'en-tête `X-USER-TOKEN` (clé OpenAPI `user-token`, type `apiKey`, emplacement `header`). Express normalise le nom en minuscules. Si l'en-tête est répété, seule la première valeur est lue. Le jeton est trimé. Il n'est jamais renvoyé par l'API.

Le garde `UserTokenGuard` est global. La seule route métier publique est `GET /registre/:siren`.

| Situation | HTTP | Corps |
|---|---|---|
| En-tête absent ou vide | 401 | `{ "message": "Le jeton est obligatoire." }` |
| Jeton inconnu | 401 | `{ "message": "Jeton inconnu." }` |

Le serveur résout l'entité à partir du jeton. Le frontend ne choisit pas l'entité et ne peut pas en imposer une. Une cible ou un calcul d'une autre entité répond **404**, avec le même message qu'une ressource absente.

Comptes créés par le seed :

| Entité | Code | Nom affiché | Jeton |
|---|---|---|---|
| Horus | `HORUS` | Analyste Horus | `horus-token` |
| Strong | `STRONG` | Analyste Strong | `strong-token` |

Ces jetons sont des fixtures locales, déjà documentées par le backend. Ils ne doivent pas apparaître dans l'interface ni dans les journaux du frontend.

### `GET /auth/me`

Authentifié. Réponse 200 :

```json
{
  "id": "uuid",
  "displayName": "Analyste Horus",
  "entity": {
    "id": "uuid",
    "code": "HORUS",
    "name": "Horus"
  }
}
```

Les identifiants sont des UUID générés en base. Ils ne sont pas stables d'un environnement à l'autre et ne doivent pas être codés en dur.

## Forme des erreurs

Deux formes coexistent.

Erreurs métier (filtre de domaine) :

```json
{ "message": "Cible introuvable." }
```

Erreurs HTTP de Nest (validation, UUID, multipart) :

```json
{
  "message": "Validation failed (uuid is expected)",
  "error": "Bad Request",
  "statusCode": 400
}
```

`message` est une chaîne ou un tableau de chaînes. Les messages de `class-validator` sont en anglais. Les messages métier sont en français.

| Exception | HTTP |
|---|---|
| Ressource absente ou hors entité | 404 |
| Jeton absent ou inconnu | 401 |
| Entrée invalide, règle de notation invalide, erreur de persistance métier | 400 |
| Doublon Prisma `P2002` | 409, message `Un enregistrement identique existe déjà.` |
| Registre indisponible sur `GET /registre/:siren` | 503 |
| Erreur non prévue | 500, message `Une erreur interne est survenue.` |

Le pipe global est `whitelist`, `forbidNonWhitelisted` et `transform`. Une propriété inconnue dans la query ou le corps est rejetée en 400.

`ParseUUIDPipe` est appelé sans version : tout UUID est accepté. Un identifiant invalide répond 400, `Validation failed (uuid is expected)`. Ce 400 n'est pas déclaré dans Swagger.

## Modèle de notation

Cinq critères, dans cet ordre, partagés par Horus et Strong :

| Code | Champ cible | Règle initiale du seed |
|---|---|---|
| `REVENUE` | `revenue` | `BETWEEN_INCLUSIVE`, min `500000`, max `2000000`, poids `30` |
| `EMPLOYEE_COUNT` | `employeeCount` | `BETWEEN_INCLUSIVE`, min `5`, max `30`, poids `20` |
| `NAF_CODE` | `nafCode` | `STARTS_WITH_ANY`, préfixes `62` et `63`, poids `25` |
| `REGION` | `region` | `EQUALS`, attendu `Grand Est`, poids `15` |
| `NET_INCOME` | `netIncome` | `GREATER_THAN`, seuil `0`, poids `10` |

L'API ne fournit ni libellé ni description. Le code est la seule identité du critère. Les règles et les poids courants viennent de `GET /scoring-parameters`, pas du seed.

Formules, critères actifs seulement :

```text
score      = poids des MATCH / poids des critères connus × 100
complétude = poids des critères connus / poids actifs × 100
```

Un critère connu est `MATCH` ou `NO_MATCH`. `UNKNOWN` et `UNAVAILABLE` sortent du numérateur et du dénominateur du score, et du numérateur de la complétude. `NO_MATCH` reste au dénominateur du score. L'arrondi est demi vers le haut, sur deux décimales (`decimal.js`).

S'il n'y a aucun critère connu, `score` vaut `null`, `completeness` vaut `"0.00"`, `calculable` vaut `false` et `reason` vaut `Aucun score calculable n'est disponible.`

Statuts d'évaluation, à distinguer visuellement :

| Statut | Sens |
|---|---|
| `MATCH` | La valeur satisfait la règle. |
| `NO_MATCH` | La valeur est connue et ne satisfait pas la règle. |
| `UNKNOWN` | La valeur n'est pas renseignée (`MISSING`). Ce n'est pas un échec. |
| `UNAVAILABLE` | Le registre n'a pas permis d'obtenir la valeur. Ce n'est pas un échec. |

État de récupération d'un champ de cible, distinct du statut d'évaluation :

| `retrievalStatus` | Sens |
|---|---|
| `PRESENT` | Valeur présente, avec origine et date. |
| `MISSING` | Valeur absente, registre non sollicité ou sans donnée. |
| `UNAVAILABLE` | Valeur absente après une indisponibilité du registre. |

Origine : `CSV` ou `REGISTRY`, ou `null` si la valeur est vide.

Formats numériques constatés :

- Score et complétude : chaîne à deux décimales, par exemple `"100.00"`, `"64.29"`, ou `null` pour le score.
- Poids : chaîne sans zéros finaux forcés, par exemple `"30"`, `"70"`, `"45"`.
- Montants et effectif dans une cible : chaînes, par exemple `"1200000"`, `"8"`, `"50000"`.
- Le registre public renvoie l'effectif et le résultat net en **nombres JSON**, pas en chaînes.

`EQUALS` compare les chaînes trimées, de façon sensible à la casse. `STARTS_WITH_ANY` est insensible à la casse.

## Cibles

Toutes les routes ci-dessous exigent le jeton. La liste, le détail, l'enrichissement, le recalcul et l'historique sont filtrés par l'entité du jeton.

Le résumé de liste ne contient pas le chiffre d'affaires, l'effectif, le code NAF, la région, le résultat net, ni l'entité. Ces champs sont sur le détail, sauf l'entité : elle n'est jamais renvoyée sur une cible. Toutes les cibles reçues appartiennent à l'entité de `GET /auth/me`.

`createdAt` sert au tri mais n'est pas renvoyé.

### `GET /targets`

Query, toutes optionnelles :

| Paramètre | Règle | Défaut |
|---|---|---|
| `page` | entier ≥ 1 | `1` |
| `limit` | entier de 1 à 100 | `20` |
| `sort` | `score`, `completeness`, `name`, `createdAt` | `score` |
| `direction` | `asc` ou `desc` | `desc` |
| `search` | chaîne. Après trim, vide signifie « pas de filtre ». | absent |

`search` porte sur le nom (contient, insensible à la casse) **ou** le SIREN (contient). Il n'y a pas de paramètres séparés `name` et `siren`, ni de filtre par région, score nul ou statut.

Tri : `score` et `completeness` placent les valeurs nulles en dernier, puis trient par nom croissant. `name` départage par SIREN croissant. `createdAt` départage par nom croissant.

Réponse 200 :

```json
{
  "items": [
    {
      "id": "uuid",
      "siren": "111111111",
      "name": "Alpha Logiciels",
      "latestScore": "100.00",
      "latestCompleteness": "100.00",
      "latestCalculatedAt": "2026-12-11T11:27:45.499Z"
    }
  ],
  "total": 3,
  "page": 1,
  "limit": 20
}
```

`latestScore`, `latestCompleteness` et `latestCalculatedAt` sont tous les trois `null`, ou tous les trois renseignés. `total` est le nombre de cibles de l'entité après recherche, pas seulement la page.

Il n'existe pas d'endpoint statistique.

### `GET /targets/:id`

200 : le résumé, plus `fields`.

```json
{
  "id": "uuid",
  "siren": "111111111",
  "name": "Alpha Logiciels",
  "latestScore": "100.00",
  "latestCompleteness": "100.00",
  "latestCalculatedAt": "2026-12-11T11:27:45.499Z",
  "fields": {
    "revenue": {
      "value": "1200000",
      "origin": "CSV",
      "obtainedAt": "2026-01-15T00:00:00.000Z",
      "retrievalStatus": "PRESENT"
    },
    "employeeCount": { "value": null, "origin": null, "obtainedAt": null, "retrievalStatus": "MISSING" },
    "nafCode": { "value": "6201Z", "origin": "CSV", "obtainedAt": "2026-01-15T00:00:00.000Z", "retrievalStatus": "PRESENT" },
    "region": { "value": "Grand Est", "origin": "CSV", "obtainedAt": "2026-01-15T00:00:00.000Z", "retrievalStatus": "PRESENT" },
    "netIncome": { "value": null, "origin": null, "obtainedAt": null, "retrievalStatus": "MISSING" }
  }
}
```

404 : `{ "message": "Cible introuvable." }` si l'identifiant n'existe pas ou appartient à l'autre entité.

### `POST /targets/:id/recalculate`

Pas de corps. **201**. Enregistre un nouveau calcul avec les paramètres courants et met à jour `latestScore`, `latestCompleteness` et `latestCalculatedAt`. Ne modifie pas les champs de la cible. Ne recalcule pas les autres cibles.

Réponse : un objet calcul, voir plus bas. 404 si la cible est absente ou hors entité.

### `POST /targets/:id/enrich`

**200**. Query optionnelle `fail` : `true` ou `false`. Toute autre valeur est un 400 de validation.

Le registre n'est appelé que si l'effectif **ou** le résultat net est vide. Seuls ces deux champs vides peuvent être complétés. Une valeur déjà présente, y compris issue du CSV, n'est pas écrasée. Le chiffre d'affaires, le code NAF et la région ne sont jamais fournis par le registre.

```json
{
  "registryCalled": true,
  "filled": ["netIncome"],
  "unavailable": [],
  "target": {},
  "calculation": {}
}
```

| Champ | Sens |
|---|---|
| `registryCalled` | `false` si l'effectif et le résultat net sont déjà renseignés. |
| `filled` | Clés réellement complétées : `employeeCount`, `netIncome`, ou les deux. |
| `unavailable` | Clés passées à `UNAVAILABLE` après une panne. |
| `target` | Détail de la cible après l'opération. |
| `calculation` | Nouveau calcul, ou `null` s'il n'y a rien à enregistrer. |

Il n'y a pas de tableau « champs conservés ». Un champ déjà rempli n'apparaît ni dans `filled` ni dans `unavailable`. Il ne doit pas être présenté comme enrichi.

`fail=true`, ou un délai de deux secondes dépassé, ne renvoie pas 503 sur cette route. Les champs vides concernés passent à `UNAVAILABLE` et un calcul est quand même créé. Message interne de panne simulée : `Le registre est indisponible.` Message de délai : `Le registre n'a pas répondu à temps.`

SIREN absent du registre fictif : l'enrichissement ne répond pas 404. Le registre renvoie des valeurs nulles, rien n'est inventé, et aucun calcul n'est créé si les champs vides restent `MISSING`.

### `GET /targets/:id/calculations`

200 : tableau des calculs de la cible, du plus récent au plus ancien (`calculatedAt` descendant, puis `id`). Pas de pagination. 404 si la cible est absente ou hors entité, y compris quand l'historique est vide parce que la cible n'est pas visible.

Chaque élément est un objet calcul. Ce sont les instantanés évalués, pas les valeurs actuelles de la cible.

## Calculs

Objet calcul renvoyé par le recalcul, le détail, l'historique et la partie `calculation` d'un enrichissement ou d'un rejeu :

```json
{
  "id": "uuid",
  "targetId": "uuid",
  "parametersVersion": 1,
  "calculatedAt": "2026-12-11T11:20:05.625Z",
  "score": "64.29",
  "completeness": "70.00",
  "totalWeight": "100",
  "knownWeight": "70",
  "unknownWeight": "30",
  "unavailableWeight": "0",
  "matchedWeight": "45",
  "calculable": true,
  "reason": null,
  "evaluatedCriteria": [
    {
      "criterion": "REVENUE",
      "value": null,
      "status": "UNKNOWN",
      "weight": "30",
      "origin": null,
      "sourceDate": null
    }
  ]
}
```

`parametersVersion` est la version de configuration au moment du calcul. Les critères inactifs n'apparaissent pas dans `evaluatedCriteria`.

La base conserve aussi un instantané des entrées et un instantané des règles. **Ces deux JSON ne sont pas exposés.** Une comparaison entre deux calculs peut porter sur le score, la complétude, les poids, `parametersVersion` et chaque critère évalué (valeur, statut, poids, origine, date). Elle ne peut pas réafficher la règle exacte (seuils, préfixes, valeur attendue) d'une ancienne version.

### `GET /calculations/:id`

200 : l'objet calcul. 404 : `{ "message": "Calcul introuvable." }` s'il n'existe pas ou si sa cible est hors entité.

### `POST /calculations/:id/replay`

**200**. Pas de corps. Recalcule à partir des instantanés stockés, sans lire les paramètres courants et **sans écrire**. Un rejeu ne modifie pas l'historique. Vérifié : le nombre de calculs reste identique avant et après.

```json
{
  "calculation": {},
  "replayed": {
    "score": "58.33",
    "completeness": "60.00",
    "totalWeight": "100",
    "knownWeight": "60",
    "unknownWeight": "40",
    "unavailableWeight": "0",
    "matchedWeight": "35",
    "calculable": true,
    "reason": null,
    "evaluatedCriteria": []
  }
}
```

`calculation` est l'enregistrement d'origine. `replayed` est le résultat recomputé : il n'a ni `id`, ni `targetId`, ni `parametersVersion`, ni `calculatedAt`.

## Paramètres de notation

Communs aux deux entités. Tout utilisateur authentifié peut les lire et les modifier. Une modification n'entraîne aucun recalcul.

### `GET /scoring-parameters`

200 : tableau ordonné `REVENUE`, `EMPLOYEE_COUNT`, `NAF_CODE`, `REGION`, `NET_INCOME`.

```json
{
  "id": "uuid",
  "criterion": "REVENUE",
  "weight": "30",
  "active": true,
  "rule": { "type": "BETWEEN_INCLUSIVE", "min": "500000", "max": "2000000" },
  "configVersion": 3,
  "updatedAt": "2026-12-11T11:37:49.290Z"
}
```

Règles acceptées :

| `type` | Propriétés |
|---|---|
| `BETWEEN_INCLUSIVE` | `min`, `max`, chaînes non vides |
| `STARTS_WITH_ANY` | `prefixes`, tableau non vide de chaînes non vides |
| `EQUALS` | `expected`, chaîne non vide |
| `GREATER_THAN` | `threshold`, chaîne non vide |

### `PATCH /scoring-parameters/:id`

Corps partiel. Au moins un champ parmi `weight`, `active` et `rule`. Un corps vide répond 400 : `Aucune modification de paramètre n’a été fournie.`

| Champ | Contrainte |
|---|---|
| `weight` | Chaîne, ou nombre converti en chaîne. Positif ou nul. Poids illisible : `Le poids du critère {CODE} est invalide.` |
| `active` | Booléen JSON. La chaîne `"true"` n'est pas acceptée. |
| `rule` | Objet d'une des quatre formes. Sinon `La règle de comparaison est illisible.` ou un message précisant le champ manquant. |

La somme des poids des critères actifs doit rester strictement positive : `La somme des poids actifs doit être strictement positive.` Un poids nul est accepté si cette somme reste positive.

Si les valeurs envoyées sont identiques aux valeurs stockées, la réponse est l'enregistrement inchangé, sans nouvelle version. Sinon, **tous** les paramètres passent à `max(configVersion) + 1`. Les anciens calculs gardent leur `parametersVersion`.

200 : le paramètre modifié. 404 : `Paramètre de notation introuvable.`

## Import CSV

### `POST /targets/import`

Authentifié. `multipart/form-data`, champ fichier **`file`**. Taille maximale **1 048 576 octets**. Réponse **200**, y compris quand toutes les lignes sont rejetées. L'import est synchrone. Un SIREN déjà connu n'est pas écrasé.

En-têtes obligatoires, dans cet ordre, séparés par des virgules :

```text
siren,nom,entite,chiffre_affaires,effectif,naf,region,resultat_net
```

UTF-8, BOM accepté, espaces trimés, lignes vides ignorées. Le numéro `line` est le numéro de ligne du fichier, l'en-tête étant la ligne 1.

Erreurs de fichier, HTTP 400, `{ "message": "..." }` :

| Message |
|---|
| `Le fichier CSV est obligatoire.` |
| `Le fichier CSV est vide.` |
| `Le fichier CSV est illisible.` |
| `Les en-têtes attendus sont : siren,nom,entite,chiffre_affaires,effectif,naf,region,resultat_net.` |
| `Le fichier ne contient aucune cible.` |

Un multipart mal formé peut aussi répondre 400 au format Nest, par exemple `Multipart: Unexpected end of form`.

Réponse 200 :

```json
{
  "imported": [
    {
      "line": 2,
      "siren": "999999993",
      "name": "Cible Import",
      "targetId": "uuid",
      "score": "100.00",
      "completeness": "100.00"
    }
  ],
  "rejected": [
    {
      "line": 4,
      "siren": "999999994",
      "reason": "Cette ligne n'appartient pas à votre entité."
    }
  ]
}
```

`score` peut être `null`. `completeness` est toujours une chaîne. `rejected` est trié par numéro de ligne.

Motifs de rejet d'une ligne, sans faire échouer le fichier :

| Motif |
|---|
| `La ligne ne contient pas les 8 colonnes attendues.` |
| `Le SIREN doit contenir exactement 9 chiffres.` |
| `Le nom est obligatoire.` |
| `L'entité est obligatoire.` |
| `Le chiffre d'affaires n'est pas un nombre positif ou nul.` |
| `L'effectif n'est pas un nombre entier positif ou nul.` |
| `Le résultat net n'est pas un nombre.` |
| `L'entité indiquée est inconnue.` |
| `Cette ligne n'appartient pas à votre entité.` |
| `Ce SIREN est déjà présent dans le fichier.` |
| `Ce SIREN existe déjà. La cible n'a pas été modifiée.` |

Une cellule vide de chiffre d'affaires, d'effectif, de NAF, de région ou de résultat net est acceptée : le champ est `MISSING`. L'entité de la ligne est comparée au code ou au nom, insensible à la casse (`fr-FR`). Exemples acceptés pour Horus : `HORUS`, `Horus`. Le SIREN est unique pour tout le cabinet, pas seulement pour l'entité.

Chaque ligne importée crée la cible et son premier calcul dans la même transaction.

## Registre public

### `GET /registre/:siren`

Public. Query `fail` optionnelle : `true` ou `false`.

200 :

```json
{ "siren": "222222222", "effectif": 12, "resultat_net": 50000 }
```

| Cas | HTTP | Message |
|---|---|---|
| SIREN qui n'est pas 9 chiffres | 400 | `Le SIREN doit contenir exactement 9 chiffres.` |
| SIREN inconnu, ou effectif / résultat net absent | 404 | `Entreprise introuvable dans le registre.` |
| `fail=true`, ou délai de 2 secondes | 503 | `Le registre est indisponible.` ou `Le registre n'a pas répondu à temps.` |

Jeu fictif en mémoire :

| SIREN | Effectif | Résultat net |
|---|---:|---:|
| `111111111` | 12 | 85000 |
| `222222222` | 12 | 50000 |
| `333333333` | 45 | -20000 |
| `444444444` | 18 | 12000 |
| `555555555` | 6 | 3000 |

Ce registre peut différer du CSV. Pour Beta Conseil, le CSV a un effectif de 8 et le registre un effectif de 12 : l'enrichissement ne remplace pas le 8. Cette route n'est pas le parcours d'enrichissement. Le parcours produit est `POST /targets/:id/enrich`.

## Jeu de démonstration

Le seed crée cinq cibles et un premier calcul, sans réécrire ce qui existe déjà. Scores **initiaux** documentés par le backend, avec les paramètres d'origine :

| Cible | SIREN | Entité | Score initial | Complétude initiale | Champs vides à l'origine |
|---|---|---|---:|---:|---|
| Alpha Logiciels | `111111111` | Horus | 100.00 | 100.00 | aucun |
| Beta Conseil | `222222222` | Strong | 58.33 | 60.00 | chiffre d'affaires, résultat net |
| Gamma Data | `333333333` | Horus | 25.00 | 100.00 | aucun |
| Delta Info | `444444444` | Horus | 100.00 | 70.00 | effectif, résultat net |
| Epsilon Web | `555555555` | Strong | 62.50 | 40.00 | chiffre d'affaires, effectif, résultat net |

La base joignable le 11 décembre 2026 n'est plus cet état initial. Constats de lecture seule :

- Les cinq paramètres sont en `configVersion` 3. Leurs poids et règles sont encore ceux du seed. Les calculs existants restent en `parametersVersion` 1 : la modification des paramètres n'a pas recalculé les cibles.
- Beta Conseil a un résultat net `50000` d'origine `REGISTRY`. Dernier score `64.29`, complétude `70.00`. L'historique conserve le calcul `58.33` / `60.00`.
- Delta Info a l'effectif et le résultat net en `UNAVAILABLE`. Le dernier score reste `100.00` / `70.00`, avec les statuts de critères `UNAVAILABLE`.
- Horus a 3 cibles, Strong en a 2. Aucune cible de ce jeu n'a un score `null`.

L'interface doit afficher les valeurs renvoyées par l'API, pas le tableau du seed.

## Conséquences pour le frontend

Indicateurs possibles sans inventer de statistique :

- Nombre de cibles : `total`, fiable dès la première page.
- Score moyen, complétude moyenne, nombre de scores nuls : fiables seulement si la page couvre tout le résultat (`items.length === total`). Avec au plus 100 lignes par appel, le jeu actuel tient dans une page. Si `total` dépasse la page, ces moyennes ne doivent pas être calculées sur un extrait.
- Entreprises à enrichir : invisible dans la liste. Seul le détail expose un effectif ou un résultat net vide. Il n'y a pas d'endpoint dédié, et il ne faut pas multiplier les appels de détail pour fabriquer cet indicateur.
- Derniers calculs globaux : pas d'endpoint. La liste expose `latestCalculatedAt` par cible. L'historique détaillé est `GET /targets/:id/calculations`.

Colonnes réellement disponibles dans le tableau : nom, SIREN, score, complétude, date du dernier calcul. Le chiffre d'affaires, l'effectif et la région sont réservés au détail.

Actions réellement disponibles : recalculer, enrichir, consulter un calcul, rejouer un calcul, modifier un paramètre, importer un CSV. Pas de suppression, pas de saisie manuelle d'un champ, pas de recalcul global.

## Limites d'intégration

### CORS absent

`configureApp` n'appelle pas `enableCors`. Un `GET /auth/me` avec `Origin: http://localhost:3001` ne renvoie aucun en-tête `Access-Control-*`. Un preflight `OPTIONS /targets` répond **404** :

```json
{ "message": "Cannot OPTIONS /targets", "error": "Not Found", "statusCode": 404 }
```

Un navigateur sur une autre origine ne peut pas appeler cette API directement. Le backend ne sera pas modifié pour cela. Le frontend devra passer par un proxy same-origin (réécriture ou route serveur Next.js). Le port 3000 est déjà celui de l'API : l'application Next.js devra écouter un autre port.

### Autres limites

- Deux entités, jetons fixes, sans expiration ni rôle plus fin.
- Pas de route de déconnexion. Changer de compte consiste à remplacer le jeton envoyé.
- Registre fictif, cinq SIREN, délai de deux secondes, pas de nouvel essai.
- Import synchrone, plafonné à 1 Mio. Le dépassement n'a pas été rejoué. D'après le filtre, une erreur Multer qui n'est pas une `HttpException` devient un 500 au message générique.
- Les instantanés bruts d'entrées et de règles ne sortent pas de l'API.
- Swagger omet certains 400 réels : UUID invalide sur les routes à `:id`, et SIREN invalide sur `GET /registre/:siren`.

## Inventaire des routes

| Méthode | Route | Auth | Succès | Rôle |
|---|---|---|---|---|
| `GET` | `/auth/me` | oui | 200 | Profil et entité |
| `GET` | `/targets` | oui | 200 | Liste paginée de l'entité |
| `GET` | `/targets/:id` | oui | 200 | Détail et provenance |
| `POST` | `/targets/import` | oui | 200 | Import CSV |
| `POST` | `/targets/:id/enrich` | oui | 200 | Compléter effectif et résultat net vides |
| `POST` | `/targets/:id/recalculate` | oui | 201 | Nouveau calcul |
| `GET` | `/targets/:id/calculations` | oui | 200 | Historique, du plus récent au plus ancien |
| `GET` | `/calculations/:id` | oui | 200 | Un calcul historique |
| `POST` | `/calculations/:id/replay` | oui | 200 | Rejeu sans écriture |
| `GET` | `/scoring-parameters` | oui | 200 | Paramètres partagés |
| `PATCH` | `/scoring-parameters/:id` | oui | 200 | Modifier poids, activité ou règle |
| `GET` | `/registre/:siren` | non | 200 | Lecture directe du registre fictif |
| `GET` | `/api/docs` | non | 200 | Swagger |
| `GET` | `/api/docs-json` | non | 200 | OpenAPI JSON |
| `GET` | `/api/docs-yaml` | non | 200 | OpenAPI YAML |
