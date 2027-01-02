<div align="center">

# Rchat

### Rchat 4.0 — Un seul espace pour discuter, créer et se retrouver.

**Rchat réunit une communauté et ses outils dans un Hub web immersif, personnalisable et installable sur l’écran d’accueil.**

[Ouvrir Rchat](https://raphaellop.github.io/Rchat/) · [Découvrir le Hub](index.html) · [Installer Rchat](#installer-rchat)

</div>

Rchat est une plateforme communautaire indépendante, conçue pour le web et le mobile. Son accueil 3D donne accès aux discussions, aux défis, aux espaces privés par code, aux profils et à d’autres expériences communautaires — sans application à télécharger depuis un store.

![Aperçu du Hub Rchat et de sa constellation interactive 3D](assets/rchat-hub-preview.png)

## Pourquoi Rchat ?

- **Tout au même endroit** : un Hub visuel pour retrouver les modules sans chercher dans plusieurs pages.
- **Une vraie présence communautaire** : salons et messages en direct, profils personnalisables et espaces privés accessibles par invitation.
- **Des expériences à explorer** : défis communautaires, assistant RchatIA et laboratoire de billes interactif.
- **À ton image** : thèmes, fonds et identité personnalisables, avec des options supplémentaires pour les comptes Rchat+.
- **Sur ordinateur ou téléphone** : interface responsive et installation possible comme application web progressive (PWA).

## Rchat 4.0 : les espaces

- **Vie communautaire** : chat public, publications, groupes privés CODE CHAT et événements.
- **Découvrir & participer** : défis, Labo des billes et RchatIA.
- **Mon espace** : profil personnalisable et Rchat+.
- **Navigation unifiée** : les mêmes rubriques sur les pages principales, avec une annonce des nouveautés.
- **Ambiance visuelle** : paysages photographiques sélectionnés aléatoirement parmi une galerie d’images Unsplash, avec possibilité d’en changer.

## Explorer les modules

| Espace | Fonction |
| --- | --- |
| [Rchat Hub](index.html) | Accueil interactif 3D, accès aux modules, recherche, règlement et aide |
| [Discussions](chat.html) | Salons communautaires, membres et messages en temps réel |
| [Échecs](chess.html) | Matchmaking automatique et parties multijoueurs synchronisées en direct |
| [Jeu1436 — Rchat Pile](jeu1436.html) | Jeu d’empilement 3D, records personnels et petites récompenses RP |
| [Profils](profil.html) | Identité, préférences et personnalisation du compte |
| [Communauté](communaute.html) | Publications, commentaires et réactions communautaires |
| [Événements communautaires](evenements-communautaires.html) | Agenda et inscriptions aux événements |
| [CODE CHAT](conversations.html) | Créer ou rejoindre un espace privé avec un code d’invitation |
| [Défis](defis.html) | Proposer une création, participer et voter |
| [RchatIA](ia.html) | Accéder à l’assistant IA Rchat |
| [Rchat+](premium.html) | Découvrir les options Premium et de personnalisation |
| [Labo des billes](evenements.html) | Construire des parcours et tester des mécanismes |
| [Administration](administrateur.html) | Outils de gestion réservés aux personnes autorisées |
| [R.R — Rechercher autrement](RR_animations_premium%281%29.html) | Moteur de recherche visuel |

## Installer Rchat sur l’écran d’accueil

Rchat s’installe depuis son site HTTPS et s’ouvre dans sa propre fenêtre, avec son nom et son icône personnalisée.

- **Android / navigateur compatible** : ouvre le Hub, appuie sur **Installer**, puis confirme l’ajout. Selon le navigateur, l’option peut aussi se trouver dans le menu **Installer l’application** ou **Ajouter à l’écran d’accueil**.
- **iPhone ou iPad** : ouvre le Hub dans Safari, appuie sur **Partager**, puis **Sur l’écran d’accueil** et **Ajouter**.

Sur les appareils compatibles, un appui prolongé sur l’icône Rchat donne aussi accès à des raccourcis comme **Discussions**, **CODE CHAT** et **Labo des billes**.

## Aperçu local

Le Hub et les pages principales restent statiques en HTML, CSS et JavaScript. Le mini-jeu Jeu1436 est conservé dans `game-source/jeu1436` et compilé automatiquement par GitHub Actions dans `jeu1436/` pour rester compatible avec l’hébergement GitHub Pages.

```bash
git clone https://github.com/raphaellop/Rchat.git
cd Rchat
python3 -m http.server 8000
```

Ouvre ensuite <http://localhost:8000>. Un serveur local est nécessaire pour tester le manifeste et le service worker ; l’installation sur téléphone demande un hébergement HTTPS.

Les fonctions connectées reposent sur Supabase. Leur utilisation nécessite un projet et un schéma de base de données compatibles. Les fonctions et l’assistant IA peuvent également dépendre de services externes.

## Technologies

- HTML, CSS et JavaScript natifs
- Canvas 2D pour la constellation 3D interactive du Hub et le laboratoire de billes
- Supabase Auth, PostgreSQL et Realtime pour les fonctions connectées
- Web App Manifest et service worker pour l’installation PWA, le cache hors ligne de l’accueil et des pages visitées

## Sécurité

Le site officiel utilise HTTPS et l'authentification Supabase. Les clés utilisées dans le navigateur doivent être des clés publiques **anon/publishable** : ne place jamais une clé `service_role` dans du code client. La protection des données dépend aussi des autorisations et politiques RLS configurées dans Supabase. Garde ton mot de passe et tes codes d'accès privés ; aucune plateforme ne peut promettre un risque nul.

Le Hub et les pages déjà mises en cache peuvent s’afficher hors ligne. La connexion, les messages en direct et les services externes nécessitent une connexion Internet.

## Contribuer

Les retours et propositions d’amélioration sont les bienvenus. Pour signaler un problème, indique la page concernée et les étapes pour le reproduire — sans inclure de mot de passe ni de donnée personnelle. Le dépôt étant propriétaire, demande une autorisation avant de soumettre ou redistribuer des modifications du code.

## Licence

Rchat est un logiciel propriétaire. Tous droits réservés à son créateur ; la publication du dépôt ne donne pas le droit de copier, modifier ou redistribuer le code. Consulte le fichier [LICENSE](LICENSE) pour les conditions complètes.


## Organisation du dépôt

La carte des dossiers, les règles de rangement et les précautions de performance sont décrites dans [docs/STRUCTURE.md](docs/STRUCTURE.md). Les chemins des pages publiques restent à la racine pour préserver les URL GitHub Pages existantes.
