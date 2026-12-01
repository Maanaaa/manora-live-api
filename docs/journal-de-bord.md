# Journal de bord

Reconstitué à partir de l'historique Git des cinq dépôts (`api`, `terminal`, `backoffice`, `app-mobile`, `site-vitrine`, commande `git log --all --format='%ci %s'`). Les dates sont celles des commits ; seuls les jours où des commits existent figurent ici. Une grande partie du travail a été poussée le 12 novembre : le journal regroupe ce jour-là par thème, sans prétendre à un découpage heure par heure.

Contraintes connues pendant tout le projet :

- Le Wi-Fi de l'IUT bloque tout : le Pi est joint par Tailscale (`raspberrypi`) et sa connexion Internet passe par un hotspot ou le partage de connexion du Mac.
- Le capteur de température a été abandonné (la borne n'en a pas).
- L'API a quitté le Pi pour le VPS vers le 12 novembre.

## 2026-11-10

- **Fait :** site vitrine Astro initialisé avec la charte Manora ; page d'accueil et documentation d'installation (`site-vitrine`).
- **Bloqué :** rien de noté dans l'historique.
- **Demain :** mettre le site à jour avec l'architecture réelle du projet.

## 2026-11-12

- **Fait :** API (Node 24, Fastify, SQLite) : contrat d'API, schéma, routes REST, WebSocket, parc, moteur de règles, tests HTTP, image Docker, CI et déploiement Portainer, ADR. Passerelle du Pi : découverte générique des appareils, normalisation, file locale sur disque, commandes, conteneur Docker, CI. Back-office : socle Vite/React, connexion, tableau de bord temps réel, parc et fiches appareil, règles, journal, utilisateurs, clés d'API, déploiement nginx. App mobile : mode borne (caméra, décompte, QR), mode invité, déclenchement par la main levée. Page photo publique, galerie web en direct, visionneuse. Capteur de température retiré de la borne (ADR et site vitrine) ; télécommande : réarmement des règles après chaque appui.
- **Bloqué :** Wi-Fi de l'IUT qui bloque tout (Pi joint par Tailscale, Internet par hotspot ou partage du Mac) ; plages d'adresses Docker du VPS épuisées pour le back-office (retour à un réseau dédié après un essai en réseau par défaut) ; PNG produit par le navigateur et refusé par l'API (passage en JPEG). L'API passe du Pi au VPS vers cette date.
- **Demain :** notifications push, compilation de l'application mobile (EAS).

## 2026-11-13

- **Fait :** notifications « nouvelles photos » regroupées pour les invités et nettoyage des jetons invalides (`api`) ; app mobile : APK Android et projet Expo (EAS Build), mises à jour EAS avec canaux prod et dev, bandeau « Installer / Plus tard », inscription aux notifications push, Firebase (`google-services.json` hors dépôt, fourni à EAS par variable).
- **Bloqué :** rien de noté dans l'historique.
- **Demain :** non renseigné dans l'historique (pas de commit entre le 14 novembre et le 30 novembre).

## 2026-12-01

- **Fait :** mode hôte dans l'app ; déploiement du site vitrine (image Docker, CI, webhook Portainer, commit du jour dans `site-vitrine`) ; documentation : section « Usage de l'IA » dans les README, scénarios de panne de la passerelle, ce journal.
- **Bloqué :** rien de noté ; les scénarios de panne restent à vérifier sur le Pi (voir `terminal/docs/scenarios-de-panne.md`).
- **Demain :** dérouler les scénarios de panne sur le Pi et reporter les résultats.
