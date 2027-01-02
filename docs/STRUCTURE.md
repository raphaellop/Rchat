# Organisation du dépôt Rchat

Ce dépôt contient le site public Rchat, ses ressources, ses sources de jeux et ses automatisations. Les fichiers HTML à la racine sont volontairement conservés : GitHub Pages utilise leurs chemins actuels comme adresses publiques. Les déplacer pourrait casser des liens, des raccourcis PWA ou des favoris.

## Carte du dépôt

| Emplacement | Contenu | Règle |
| --- | --- | --- |
| `/*.html` | Pages publiques et modules Rchat | Conserver les chemins publics existants |
| `/assets/app-icons/` | Icônes SVG des modules | Ressources d'interface |
| `/assets/app-icons-3d/` | Icônes WebP utilisées dans le Hub | Ressources d'interface |
| `/assets/` | Visuels et aperçus | Médias du site |
| `/jeu1436/` | Version compilée publiée de Jeu1436 | Générée par GitHub Actions |
| `/game-source/jeu1436/` | Sources TypeScript, configuration et dépendances du jeu | Source de référence, ne pas remplacer par le build |
| `/supabase/migrations/` | Migrations SQL versionnées | Historique de base de données |
| `/.github/workflows/` | Automatisations GitHub Actions | Compilation et publication |
| `/docs/` | Documentation technique | Notes d'architecture et maintenance |

## Règles de rangement

1. Ne pas déplacer une page publique sans mettre à jour et vérifier tous ses liens entrants, le manifeste PWA et le service worker.
2. Ne supprimer un fichier que si son doublon exact ou son absence d'utilisation est démontré, et après vérification de toutes ses références.
3. Garder les sources et les sorties compilées séparées : `game-source/jeu1436` est la source, `jeu1436` est la version publiée.
4. Ne jamais publier de secrets, de clés privées, de jetons ou de fichiers d'environnement.
5. Les dépendances générées (`node_modules`) et les sorties locales (`dist`) ne doivent pas être ajoutées par inadvertance.
6. Les migrations SQL déjà publiées restent dans l'ordre chronologique et ne sont pas réécrites pour un simple nettoyage.

## Performance

Le site est servi comme site statique par GitHub Pages. Le service worker utilise donc un cache initial réduit aux ressources nécessaires au démarrage. Les autres pages et ressources sont mises en cache après leur première visite, sans bloquer l'installation de l'application par le téléchargement de tous les jeux.

Les opérations Supabase (authentification, requêtes, temps réel et fonctions Edge) restent dépendantes du projet Supabase et de ses régions/configurations. Une optimisation du dépôt GitHub ne modifie pas automatiquement les performances de la base de données.

## Vérifications avant publication

- Vérifier les liens et les chemins relatifs des pages modifiées.
- Vérifier que le manifeste PWA et les icônes référencées existent toujours.
- Vérifier le service worker et incrémenter son nom de cache après une modification de ses ressources.
- Conserver les fonctionnalités et les fichiers existants ; ne nettoyer que les doublons démontrés.
