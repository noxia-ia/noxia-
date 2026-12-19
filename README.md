# GLADYS AI

GLADYS AI est une application d’intelligence artificielle avec une interface de conversation, des outils de création multimédia, un espace utilisateur et une console d’administration.

## Stack technique

- Next.js 15, React 19 et TypeScript
- Supabase pour l’authentification, les données applicatives et les migrations SQL
- Cloudflare Workers avec OpenNext pour l’hébergement
- Cloudflare R2 pour le stockage des médias et fichiers générés
- Tests automatisés Node.js

## Démarrage local

Prérequis : Node.js 22.7 ou supérieur.

```bash
npm install
cp .dev.vars.example .dev.vars
npm run dev
```

Renseigner les variables nécessaires dans `.dev.vars` avant de tester les fonctionnalités connectées.

## Vérifications

```bash
npm run typecheck
npm run build
npm run test:all
```

Certains tests nécessitent des variables d’environnement ou des services externes configurés.

## Déploiement Cloudflare

La configuration OpenNext/Workers est définie dans `wrangler.jsonc`. Consulter [docs/DEPLOY_CLOUDFLARE.md](docs/DEPLOY_CLOUDFLARE.md) avant tout déploiement.

**Important :** le nom technique du Worker Cloudflare peut rester différent du nom commercial GLADYS. Ne pas le renommer sans vérifier le Worker déjà déployé et ses liaisons.

## Données et médias

- Supabase conserve l’authentification, les données applicatives et l’historique des migrations.
- Cloudflare R2 est destiné aux médias et fichiers.
- Ne pas supprimer, réécrire ou réordonner les migrations Supabase historiques dans le cadre d’un changement de marque.

## Structure

- `src/app/` : routes et pages Next.js
- `src/components/` : composants d’interface
- `src/lib/` : logique métier et intégrations
- `public/brand/` : ressources visuelles de la marque
- `supabase/migrations/` : migrations SQL historiques
- `tests/` : tests automatisés
- `docs/` : documentation technique
