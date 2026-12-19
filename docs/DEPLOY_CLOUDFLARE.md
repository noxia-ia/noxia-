# Déployer GLADYS AI sur Cloudflare (Workers + OpenNext)

## 0. À savoir avant de commencer

- Vérifie les limites et tarifs Cloudflare Workers en vigueur avant de choisir une formule.
- Utilise Node.js 22.7 ou supérieur, conformément au champ `engines` de `package.json`.
- La fonction vidéo historique sous `netlify/functions` n'est pas automatiquement exécutée par Cloudflare Workers. Le traitement vidéo en arrière-plan doit être validé séparément avant migration.
- Cette configuration doit être testée avec un déploiement de prévisualisation avant toute mise en production.

**Nom du Worker :** `wrangler.jsonc` contient encore l’identifiant technique historique `noxia`. Il est volontairement conservé pour éviter de créer un nouveau Worker ou de rompre les liaisons existantes. Le nom visible de l’application est GLADYS AI. Ne change pas le champ `name` sans vérifier le Worker existant dans le tableau de bord Cloudflare.

## 1. Installer et vérifier

```bash
npm install
npm run typecheck
npm run cf:preview
```

Copie `.dev.vars.example` vers `.dev.vars` et renseigne les variables nécessaires à l’environnement local.

## 2. Déployer depuis Cloudflare

1. Ouvre Cloudflare Dashboard > Workers & Pages.
2. Sélectionne le Worker existant ou importe le dépôt GitHub si c’est un premier déploiement.
3. Build command : `npx opennextjs-cloudflare build`.
4. Deploy command : `npx wrangler deploy`.
5. Configure les variables publiques Supabase au moment du build.
6. Configure les autres clés comme secrets Cloudflare, jamais dans le dépôt Git.

## 3. Stockage

- Les médias, images et fichiers générés doivent utiliser Cloudflare R2.
- Supabase reste utilisé pour l’authentification et les données applicatives.
- Ne pas déplacer les migrations SQL ni supprimer les tables historiques pendant le changement de marque.

## 4. Après déploiement

Vérifie au minimum : connexion, redirections d’authentification Supabase, affichage du logo, téléversement et lecture des médias R2, génération et téléchargement de fichiers, ainsi que la bulle de support.

## 5. En cas d’échec

Conserve le message d’erreur complet et les journaux du déploiement. Ne modifie pas les secrets ou les ressources de production à l’aveugle.
