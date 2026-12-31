# VerseFall : la Guerre des Absolus

**Jouer : https://shulses90.github.io/VerseFall/** (gratuit, sans compte, au téléphone comme à l'ordinateur)

Une aventure de texte et de stratégie : une campagne écrite d'avance, en français et en anglais, qui se joue même sans connexion. Un mode facultatif fait écrire l'histoire par Gemini. Les images ont été créées avec une IA.

Dans ce jeu, vous incarnez le dirigeant d'une des grandes factions du multivers, luttant pour la survie face à une menace cosmique grandissante : les Célestes et leur "Perfection Silencieuse". Vos choix détermineront non seulement le destin de votre peuple, mais aussi la nature même de la réalité.

Ce projet est conçu pour être accessible aussi bien en local que via **Google AI Studio**.

## 🌟 Présentation

Le multivers est en proie à une guerre secrète. Alors que les morts se relèvent et que des cultes fanatiques sèment le chaos, une menace plus insidieuse se profile. Les Célestes, des êtres de loi pure, cherchent à figer toute réalité dans un cristal immuable. Ils manipulent les événements depuis l'ombre, utilisant même les terrifiants Démons comme pions.

En tant que leader, vous devrez :
- **Gérer des crises** : Cultes internes, invasions de morts-vivants, diplomatie tendue.
- **Faire des choix moraux** : La fin justifie-t-elle les moyens ? La force brute ou l'alliance ?
- **Découvrir le Lore** : Percez les secrets de L'Absolu (la Mort) et des Démons.

## 🏛️ Les Factions

Choisissez votre camp parmi six puissances uniques, chacune avec sa philosophie et son style visuel :

*   **Pacte Aethelgard**
    *   *Philosophie* : Une république hyper-capitaliste où le profit et l'efficacité priment.
    *   *Style* : Drones élégants, mechs de combat, néons bleus et oranges, architecture industrielle.
*   **Souverainetés Veridian**
    *   *Philosophie* : Une coalition en symbiose avec la nature, défendant le cycle de la vie et de la mort.
    *   *Style* : Forêts bioluminescentes, armures d'os, bêtes géantes invoquées, magie druidique.
*   **Guildes Chronomach**
    *   *Philosophie* : Une société cyberpunk transhumaniste obsédée par l'amélioration technologique et la liberté individuelle.
    *   *Style* : Villes pluvieuses, implants cybernétiques, hologrammes publicitaires, hackers de l'ombre.
*   **Pureté Céleste**
    *   *Philosophie* : Une théocratie monolithique guidée par une foi inébranlable et un zèle purificateur.
    *   *Style* : Cathédrales spatiales en marbre blanc, filigranes d'or, constructions angéliques, lumière aveuglante.
*   **Tisserands Anciens**
    *   *Philosophie* : Gardiens de l'équilibre cosmique utilisant des arts ésotériques pour protéger la réalité.
    *   *Style* : Runes flottantes, nébuleuses cosmiques, rituels mystiques, énergie violette et éthérée.
*   **Panthéon Ascendant**
    *   *Philosophie* : Une société héroïque menée par des demi-dieux, où la gloire personnelle est la plus haute vertu.
    *   *Style* : Architecture gréco-romaine futuriste, armures dorées, lances énergétiques, poses héroïques.

## 📜 Lore Profond

L'univers de Versefall repose sur trois piliers cosmiques :

1.  **Les Célestes** : Des êtres d'ordre absolu. Leur but est la "Perfection Silencieuse", un univers sans vie, sans changement, et sans souffrance. Ils voient le libre arbitre comme une erreur.
2.  **Les Démons** : Des agents du chaos et du changement. Bien que destructeurs, ils sont essentiels à la vitalité de l'univers. Les Célestes les utilisent pour pousser les mortels à désirer l'ordre à tout prix.
3.  **L'Absolu (La Mort)** : Une force neutre et nécessaire. Elle a été emprisonnée par les Célestes, ce qui a brisé le cycle naturel et causé la levée des morts.

## 🛠️ Installation

Il faut **Node.js** (essayé avec la version installée sur le poste de développement).

```bash
git clone https://github.com/shulses90/VerseFall.git
cd VerseFall
npm install
npm run dev
```

Version publique, sans IA ni serveur : `npm run build:public` (dossier `dist-public`). Essais : `npm test`.

Pour jouer en local, ouvrez `http://localhost:3000` et choisissez **Chronique Hors-Ligne** : la campagne se joue sans clé.

## 🔑 Jouer avec Gemini (facultatif)

Le mode **Storyweaver IA** écrit l'histoire en direct. Il demande une clé, à créer dans [Google AI Studio](https://aistudio.google.com/).

1.  Copiez `.env.example` en `.env`.
2.  Écrivez votre clé après `GEMINI_API_KEY=`.
3.  Lancez `npx tsx --env-file=.env server.ts`.

La clé reste sur le serveur, elle n'arrive jamais dans le navigateur. Ne publiez jamais le fichier `.env`.

## 🎮 Mécaniques de Jeu

### 1. Le Codex
En haut à droite de l'écran, un bouton "Codex" apparaît lorsque vous découvrez des secrets.
*   **Fonctionnement** : L'IA détecte quand une information clé est révélée dans l'histoire et débloque l'entrée correspondante.
*   **Stratégie** : Consulter le Codex peut vous donner des indices sur la vraie nature de vos ennemis.

### 2. Intensité et Musique
La musique du jeu est dynamique.
*   En temps normal, le thème de votre faction joue pour l'immersion.
*   Si la scène générée est jugée "intense" (combat, révélation), la musique bascule sur un thème de bataille épique.

### 3. Les Trois Fins
Vos choix ne sont pas binaires (Bien/Mal). Ils mènent vers **3 fins distinctes et uniques**.

À vous de découvrir comment les atteindre... mais sachez que chaque action, chaque alliance et chaque sacrifice aura des conséquences irréversibles sur le destin du multivers.

## 🔧 Pour les développeurs

*   `server.ts` : le maître de jeu Gemini et ses règles.
*   `lib/offlineCampaign.ts` : la campagne hors ligne.
*   `lib/gameEngine.ts` : ressources, dés, reliques, diplomatie. Essais : `npx tsx --test lib/gameEngine.test.ts`.
*   `lib/factions.ts` et `lore.ts` : factions et Codex.

---
*Développé avec React, Vite et Google Gemini API.*
*Milton Thomas*
