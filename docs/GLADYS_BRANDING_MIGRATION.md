# Migration de marque vers GLADYS AI

La marque publique de l'application est **GLADYS AI**.

## État du renommage

- Les métadonnées du site, l'identité système et les textes visibles utilisent GLADYS AI.
- Les composants d'accueil, de voix, de récompenses et d'administration disposent de nouveaux chemins `Gladys*.tsx`.
- Les anciens chemins `Noxia*.tsx` sont conservés temporairement comme réexports de compatibilité pour ne pas casser les imports encore présents.
- Les exports d'identité `NOXIA_CREATOR` et `NOXIA_IDENTITY_BLOCK` sont des alias de compatibilité ; le code applicatif doit utiliser `GLADYS_CREATOR` et `GLADYS_IDENTITY_BLOCK`.

## Noms historiques volontairement conservés

Les noms des migrations SQL déjà livrées ne doivent pas être renommés à la légère : les systèmes de migration suivent souvent leurs noms et versions déjà appliqués. Les identifiants internes, clés de stockage et classes CSS historiques doivent être migrés séparément après inventaire complet de leurs usages.

Les anciennes images de marque sont conservées tant que leurs références n'ont pas été vérifiées. Leur suppression prématurée pourrait casser une page ou un ancien lien.

## Validation

Aucun déploiement de production n'est effectué dans le cadre de cette migration. Exécuter les tests et le build dans un environnement disposant des dépendances du projet avant toute mise en production.


## Nettoyage complémentaire — 19 décembre 2026

- Les classes et animations CSS de l'écran d'introduction ont été migrées de `noxia-intro*` vers `gladys-intro*` dans le CSS et le composant React, en une modification atomique.
- Les chemins historiques des composants, les noms de migrations Supabase et les anciennes images restent présents volontairement tant que leurs références et leur historique n'ont pas été vérifiés.
- Le renommage des tokens Tailwind `noxia-*` n'est pas encore effectué : il nécessite de migrer tous les usages JSX en même temps pour éviter de casser l'interface.
- La branche de travail est toujours divergente de `main` (84 commits en avance, 28 en retard au dernier contrôle). Aucun merge ni déploiement n'a été effectué.

- Le dernier usage visuel `shadow-noxia` du Hero a été remplacé par `shadow-gladys`. Les alias et sélecteurs CSS historiques encore présents sont conservés jusqu'à vérification de tous leurs consommateurs.
