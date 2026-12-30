# 🌸 Cycles

**Cycles** est une application de suivi menstruel et de suivi de vie intime, conçue pour centraliser ses données, comprendre son cycle et suivre son évolution au fil du temps.

L'application propose un calendrier interactif, un journal quotidien personnalisable, des statistiques détaillées et un système de connexion en couple pour associer deux utilisateurs.

L'objectif : offrir un espace personnel, simple et intuitif pour mieux comprendre son corps et garder une trace de son historique.

---

## ✨ Fonctionnalités

### 🗓️ Calendrier menstruel

- Calendrier mensuel interactif.
- Enregistrement des jours de menstruation.
- Navigation entre les mois.
- Accès rapide à la date du jour.
- Prédiction des prochaines menstruations à partir des cycles enregistrés.
- Visualisation de l'historique menstruel.

### 📝 Journal quotidien

Chaque journée peut être personnalisée avec différentes informations :

- Présence ou absence de menstruations.
- Niveau de douleur.
- Notes personnelles.
- Suivi de l'activité intime :
  - Rapports protégés.
  - Rapports non protégés.
  - Rapports oraux.
  - Orgasmes.
  - Masturbation.

Les données sont modifiables directement depuis une fenêtre dédiée à chaque journée.

### 📊 Statistiques

Cycles intègre un panneau de statistiques permettant d'analyser son historique selon trois périodes :

- **Mensuel** : données du mois sélectionné.
- **Annuel** : données de l'année sélectionnée.
- **Global** : historique complet.

Les indicateurs comprennent notamment :

- Durée moyenne du cycle.
- Durée moyenne des menstruations.
- Cycle le plus court et le plus long.
- Menstruations les plus courtes et les plus longues.
- Niveau moyen de douleur.
- Nombre de jours douloureux.
- Nombre de jours de menstruation.
- Statistiques détaillées sur l'activité intime.

### 💞 Espace couple

Cycles propose un système d'association entre deux utilisateurs.

- Création d'un couple.
- Génération d'un code d'invitation.
- Possibilité de rejoindre un couple avec un code existant.
- Actualisation des données après association.

### ☁️ Synchronisation des données

L'application utilise **Supabase** pour la gestion de ses données.

Cette intégration permet de connecter l'application à une base de données distante plutôt que de dépendre uniquement du stockage local.

---

## 🛠️ Technologies

| Technologie | Utilisation |
|---|---|
| HTML5 | Structure de l'application |
| CSS3 | Interface et animations |
| JavaScript | Logique applicative |
| Vite | Environnement de développement et build |
| Supabase | Base de données et gestion des données |
| Supabase JS | Communication avec Supabase |

---

## 🚀 Installation

### Prérequis

- Node.js
- npm
- Un projet Supabase configuré

### 1. Cloner le dépôt

```bash
git clone <repository-url>
cd cycle-app
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configurer Supabase

Configurer les informations de connexion à Supabase dans la configuration utilisée par l'application.

### 4. Lancer en développement

```bash
npm run dev
```

### 5. Générer la version de production

```bash
npm run build
```

Pour prévisualiser le build :

```bash
npm run preview
```

---

## 📁 Architecture

L'application est organisée autour de plusieurs modules JavaScript, chacun responsable d'une partie de son fonctionnement.

| Module | Responsabilité |
|---|---|
| `database.js` | Communication avec Supabase et gestion des couples |
| Modules calendrier | Gestion des dates et des cycles |
| Modules statistiques | Calcul et affichage des statistiques |
| Modules d'interface | Gestion des fenêtres et interactions |

---

## 🔒 Confidentialité

Les données suivies par Cycles peuvent être particulièrement personnelles et sensibles.

L'application s'appuie sur Supabase pour la gestion des données distantes. La confidentialité dépend notamment de la configuration de la base de données, des politiques d'accès (RLS) et de la gestion des comptes.

Il est important de ne jamais exposer les clés secrètes Supabase côté client et de contrôler les accès aux données de chaque utilisateur.

---

## 📌 Version

**Version actuelle :** `1.1.0.4`

---

*Cycles — Understand your body, one cycle at a time.* 🌸
