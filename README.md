# Bibliothèque CHU

Application de gestion de la bibliothèque médicale de l'hôpital.
Laravel 12 · Inertia.js · React 19 (TypeScript) · Tailwind CSS 4 · shadcn/ui.
Interface en **français** et en **arabe** (passage automatique en droite-à-gauche).

## Ce que fait l'application

| Rôle | Fonctions |
| --- | --- |
| **Lecteur** | Cherche dans le catalogue (titre, auteur, ISBN, spécialité, langue), voit la disponibilité, réserve, annule, suit ses réservations et prêts dans « Mon espace », reçoit les notifications de validation ou de refus. |
| **Agent** | Tableau de bord du jour, valide ou refuse les réservations, remet le livre (prêt), enregistre les retours et l'état du livre, prolonge un prêt, suit les retards, gère le catalogue, les exemplaires (codes-barres) et les comptes lecteurs. Comptoir rapide : prêt direct ou retour par code-barres. |
| **Admin** | Tout ce que fait l'agent, plus les spécialités (FR/AR), les services hospitaliers, les rôles et les paramètres. |

**Règles** (modifiables dans Admin › Paramètres) : 3 livres maximum par lecteur (réservations + prêts en cours), prêt de 15 jours, une prolongation de 7 jours, retrait sous 48 h après validation sinon la réservation expire, pas de nouvelle réservation tant qu'un livre est en retard.

## Prérequis (Windows, macOS ou Linux)

- PHP 8.2 ou plus, avec les extensions `pdo_sqlite` (ou `pdo_mysql`), `mbstring`, `fileinfo`, `intl` conseillée
- Composer 2
- Node.js 20 ou plus et npm

Sous Windows, [Laragon](https://laragon.org) ou XAMPP fournissent PHP et MySQL.

## Installation

```bash
cd bibliotheque-chu
composer install
npm install
cp .env.example .env          # sous Windows : copy .env.example .env
php artisan key:generate
php artisan migrate --seed    # crée la base SQLite et les données de démonstration
php artisan storage:link      # pour les couvertures de livres
npm run build
php artisan serve
```

Ouvrez http://127.0.0.1:8000.

Pour développer avec rechargement automatique : `composer run dev` (lance le serveur, Vite et les logs).

### Utiliser MySQL plutôt que SQLite

Créez une base `bibliotheque_chu` (utf8mb4), puis dans `.env` :

```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=bibliotheque_chu
DB_USERNAME=root
DB_PASSWORD=
```

et relancez `php artisan migrate:fresh --seed`.

### Fuseau horaire

Réglez `APP_TIMEZONE` dans `.env` sur celui de l'hôpital (ex. `Africa/Algiers`) pour que les dates de retour et le délai de 48 h soient exacts.

## Comptes de démonstration

Mot de passe pour tous : `password`. On se connecte avec le matricule **ou** l'email.

| Rôle | Matricule | Email |
| --- | --- | --- |
| Admin | ADM001 | admin@chu.local |
| Agent | AGT001 | agent@chu.local |
| Lecteur | LEC001 | lecteur@chu.local |

Les données de démo contiennent 20 ouvrages, 10 spécialités, 8 services, des réservations en attente, une réservation validée à retirer, des prêts en cours et deux prêts en retard.

## Expiration automatique des réservations

Les réservations validées non retirées expirent après 48 h. C'est vérifié à chaque ouverture du tableau de bord agent et de la liste des réservations. Pour le faire aussi en arrière-plan, laissez tourner :

```bash
php artisan schedule:work
```

ou lancez à la main `php artisan library:expire-reservations`.

## Tests

```bash
php artisan test
```

## Où trouver quoi

| Élément | Emplacement |
| --- | --- |
| Règles métier (quota, réservation, prêt, retour, prolongation, expiration) | `app/Services/LibraryService.php` |
| Modèles | `app/Models` (User, Book, Copy, Category, Service, Reservation, Loan, Setting, ActivityLog) |
| Migrations et données de démo | `database/migrations`, `database/seeders/DatabaseSeeder.php` |
| Routes | `routes/web.php` |
| Pages React | `resources/js/pages` (catalog, reader, agent, admin) |
| Composants de la bibliothèque | `resources/js/components/library` |
| Traductions arabes | `lang/ar.json` (clé = texte français), `lang/ar/validation.php` |
| Couleurs du thème | `resources/css/app.css` |

Pour ajouter un texte traduit : écrivez `t('Mon texte en français')` dans React (ou `__('…')` en PHP) et ajoutez la ligne correspondante dans `lang/ar.json`.
