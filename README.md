# Rchat

**Un espace communautaire pour discuter, créer et partager.**

Rchat est un site web communautaire écrit en HTML, CSS et JavaScript, relié à [Supabase](https://supabase.com) pour la connexion des membres et les messages en direct. Il rassemble plusieurs modules autour d'un même univers visuel : un chat, des défis, un assistant IA, des espaces privés et un moteur de recherche.

> Projet indépendant, en évolution.

---

## Aperçu

- **Rchat Hub** : la page d'accueil qui regroupe tous les modules, présentés sous forme de tuiles.
- **Interface « glass »** : fond en images aléatoires (Unsplash), verre dépoli, couleurs d'accent qui s'adaptent au fond choisi.
- **Responsive** : pensé pour le téléphone, la tablette et l'ordinateur.
- **Installable** : le Hub peut être ajouté à l'écran d'accueil comme une application (PWA).

## Les modules

| Module | Page | Ce que ça fait |
| --- | --- | --- |
| Accueil / Hub | `index.html` | Point de départ : accès à tous les espaces, règlement, FAQ |
| Chat | `chat.html` | Salons, membres, messages en direct, profil personnalisable |
| Défis | `defis.html` | Propositions de créations, votes, concours (thème de Noël) |
| Rchat IA | `ia.html` | Assistant conversationnel (offre Premium) |
| CODE CHAT | `conversations.html` | Espaces privés : on invite ses proches avec un code |
| Rchat+ | `premium.html` | Offre complémentaire : badge, thèmes, personnalisation |
| Labo des billes | `evenements.html` | Créer des parcours mécaniques, tester les outils et observer les billes |
| Administration | `administrateur.html` | Outils réservés à l'équipe |
| R.R — Rechercher autrement | `RR_animations_premium(1).html` | Moteur de recherche intégré au Hub |

## Fonctionnalités du chat

- Connexion par e-mail et mot de passe (Supabase Auth)
- Messages en direct (Supabase Realtime), stockés dans la table `rchat_messages`
- Filtre d'insultes et outils de modération
- Mini mise en forme HTML simple dans les messages (par exemple du texte en gras ou en couleur)
- Profil personnalisable et liste des membres

## Technologies

- HTML, CSS et JavaScript, sans framework ni étape de build
- [Supabase](https://supabase.com) : authentification, base de données PostgreSQL, temps réel
- Polices Google Fonts (Manrope, DM Sans)
- Photos de fond : [Unsplash](https://unsplash.com)
- PWA : `manifest.webmanifest` et `sw.js`

## Démarrer

### 1. Récupérer le projet

```bash
git clone <url-du-depot>
cd <nom-du-depot>
```

### 2. Configurer Supabase

1. Crée un projet sur [supabase.com](https://supabase.com).
2. Exécute le script SQL du projet dans l'éditeur SQL de Supabase (tables, règles de sécurité, etc.).
3. Dans les pages qui utilisent Supabase, renseigne l'URL du projet et la clé **anon** (publique).

> ⚠️ N'utilise jamais la clé `service_role` dans une page HTML : elle donnerait un accès total à ta base. Seule la clé `anon` doit apparaître côté navigateur, et la sécurité repose sur les règles RLS de Supabase.

### 3. Lancer en local

Ouvre `index.html` dans ton navigateur, ou démarre un petit serveur :

```bash
python3 -m http.server 8000
```

puis rends-toi sur <http://localhost:8000>. Un serveur est conseillé pour tester l'installation PWA et le service worker.

### 4. Publier

Le projet est statique : il peut être hébergé sur GitHub Pages, Netlify, Cloudflare Pages ou n'importe quel hébergeur de fichiers.

## Structure du dépôt

```
.
├── index.html                      # Rchat Hub (accueil)
├── chat.html                       # Chat
├── defis.html                      # Défis
├── ia.html                         # Rchat IA
├── conversations.html              # CODE CHAT (espaces privés)
├── premium.html                    # Rchat+
├── evenements.html                 # Laboratoire de billes
├── administrateur.html             # Administration
├── RR_animations_premium(1).html   # Moteur de recherche R.R
├── rchat-global.css / rchat-4.css  # Styles partagés
├── manifest.webmanifest            # Installation PWA
├── sw.js                           # Service worker
└── rchat-icon-192.png              # Icône de l'application
```

Adapte cette liste à l'état réel de ton dépôt.

## Règles de la communauté

Rchat est un espace respectueux : pas d'insultes ni de harcèlement, pas de spam, respect de la vie privée et des messages privés, pas d'usurpation d'identité, prudence avec les liens, et respect de la modération. Le règlement complet est sur la page d'accueil, dans la section « Règlement ».

## Contribuer

Les idées et les retours sont les bienvenus :

1. Ouvre une *issue* pour proposer une amélioration ou signaler un bug (page concernée, message d'erreur, sans mot de passe ni donnée personnelle).
2. Pour proposer du code, crée une branche, fais tes modifications, puis ouvre une *pull request*.

## Licence

À définir : ajoute un fichier `LICENSE` pour préciser comment le projet peut être réutilisé.

## Crédits

- Photos de fond : [Unsplash](https://unsplash.com)
- Base de données et authentification : [Supabase](https://supabase.com)
- Créé avec ❤️ par la communauté Rchat
