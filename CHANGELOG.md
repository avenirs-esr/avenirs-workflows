# 📦 Changelog

Ce fichier suit tous les changements notables apportés à ce dépôt, selon le format [Keep a Changelog](https://keepachangelog.com/fr/1.0.0/) et le standard [Conventional Commits](https://www.conventionalcommits.org/).

---

## [Unreleased]

### ✨ Added
- `deploy-on-server` connaît `avenirs-portfolio-platform` (`AVENIRS_PORTFOLIO_PLATFORM_IMAGE_TAG`).
- Nouvelle action `dataset-consistency`, appelée par `tests-and-code-coverage` : les jeux de données
  de démo de l'api, du back-office et de security (`src/main/resources/dataset`) doivent contenir les
  mêmes utilisateurs, avec les mêmes catégories. Les deux autres services sont lus sur leur branche
  du même nom si elle existe, sinon sur `develop`. Un service sans jeu de données est ignoré.
- Nouvelle action `inherit-parent-project-fields` et nouveau workflow réutilisable
  `sub-issue-inherit-parent-fields-workflow` : à la création d'une sub-issue, celle-ci hérite du
  `Status`, de la `Priority` et du `Sprint` de son issue parente dans le Project V2.
- Le JDK des pipelines backend passe de 21 à **25**.
- `common-backend-workflow` et l'action `tests-and-code-coverage` acceptent une entrée
  `java_version` (défaut `25`), pour qu'un dépôt encore en Java 21 puisse rester en arrière
  en la passant explicitement.
- Initialisation du dépôt avec structure pour `actions` et `workflows`.
- `deploy-on-server` : nouvelle entrée `image_tags_file` (fichier dotenv relatif à
  `srv_base_path`, par exemple `.secrets.env`). Si elle est renseignée, le tag de chaque dépôt
  déployé y est écrit dans la variable lue par srv-dev (`AVENIRS_PORTFOLIO_API_IMAGE_TAG=<tag>`,
  `AVENIRS_COFOLIO_CLIENT_IMAGE_TAG` et `AVENIRS_COFOLIO_BACKOFFICE_CLIENT_IMAGE_TAG` pour
  `avenirs-cofolio-client`…), une fois le fichier de conf validé. `deploy-workflow` et
  `manual-deploy-workflow` la lisent dans la variable `IMAGE_TAGS_FILE` ; vide, rien ne change.

### 🗑️ Removed
- Jasypt : les micro-services lisent leurs secrets en variables d'environnement.
  - `JASYPT_ENCRYPTOR_PASSWORD` n'est plus passé aux tests (`common-backend-workflow`) ni au
    déploiement (`deploy-on-server`, `deploy-workflow`, `manual-deploy-workflow`,
    `qualif-deployment-workflow`).
  - L'entrée `jasypt_encryptor_password` de l'action `deploy-on-server` est supprimée.
  - Le secret `JASYPT_ENCRYPTOR_PASSWORD` de `manual-deploy-workflow` et
    `qualif-deployment-workflow` devient facultatif et ignoré, le temps que les appelants
    qui le passent explicitement le retirent.
- Action `setup-postgres` supprimée : plus aucun dépôt ne l'utilise (elle déchiffrait avec
  Jasypt le `init-db.sql` des services, qui n'existe plus).

---

## [v1.0.4] - 2025-10-17

- Ajout de la variable d'environnement pour JASYPT dans le workflow backend.

## [v1.0.3] - 2025-09-23

- Paramétrage de l'action checkout pour charger les submodules dans le workflow pour le backend.

## [v1.0.3] - 2025-06-20

- Fix: paramétrage de l'action de checkout pour récupérer les sous-modules

## [v1.0.3] - 2025-06-20

- Fix: paramétrage de l'action de checkout pour récupérer les sous-modules

## [v1.0.2] - 2025-06-20

- Mise à jour de Google Java Format à la version 1.27.0.

## [v1.0.1] - 2025-05-22

- Téléchargement du ar pour jasypt pour que l'action setup-postgres soit autonome.

## [v1.0.0] - 2025-05-14

### 🚀 Initial Release
- Première version stable avec premières actions composites et workflows.
- Ajout de la documentation de base dans le fichier `README.md`.
- Ajout des templates pour les pages GitHub et le rapport de sécurité Trivy.
- Ajout des actions composites :
  - `detect-project-type` : Détection automatique du type de projet.
  - `gh-action-utils` : Utilitaires pour les workflows GitHub.
  - `linting-scan` : Exécution de vérifications de linting.
  - `load-tests` : Tests de charge automatisés.
  - `publish-to-gh-pages` : Publication sur GitHub Pages.
  - `security-scan` : Analyse de sécurité avec Trivy.
  - `setup-cas` : Configuration de CAS (Central Authentication Service).
  - `setup-google-java-format` : Configuration de Google Java Format.
  - `setup-node` : Installation et configuration de Node.js avec npm ci.
  - `setup-openldap` : Configuration de OpenLDAP.
  - `setup-postgres` : Installation et configuration de PostgreSQL.
  - `setup-trivy` : Installation de Trivy pour les scans de sécurité.
  - `spring-boot-app` : Start et stop d'une application Spring Boot.
  - `unit-tests-and-code-coverage` : Exécution des tests unitaires et génération de la couverture de code.
  - `upload-templates` : Upload des templates en tant qu'artefacts pour les autres jobs.
- Ajout des workflows réutilisables :
  - `common-backend-workflow` : Workflow commun pour les projets backend.
  - `common-frontend-workflow` : Workflow commun pour les projets frontend.
  - `portfolio-security-workflow` : Workflow spécifique au projet portfolio sécurité.
