# Qwen Coder Clone - LM Studio Edition

Une réplique de l'application Qwen Coder utilisant LM Studio comme backend d'IA.

## Architecture

Le projet est composé de deux parties:
1. **Frontend** - Interface utilisateur HTML/CSS/JavaScript
2. **Proxy** - Serveur Node.js qui fait le pont entre le frontend et LM Studio

## Prérequis

1. **LM Studio** doit être installé et en cours d'exécution
   - Téléchargez depuis: https://lmstudio.ai/
   - Chargez un modèle (de préférence Qwen Coder ou un modèle de code)
   - Démarrez le serveur local sur le port 1234

2. **Node.js** (version 16 ou supérieure)
   - Téléchargez depuis: https://nodejs.org/

## Installation

### 1. Installer les dépendances du proxy

```bash
cd qwen-coder-clone/proxy
npm install
```

### 2. Démarrer le proxy

```bash
npm start
```

Le proxy devrait démarrer sur `http://localhost:3001`

### 3. Ouvrir le frontend

Ouvrez simplement le fichier `frontend/index.html` dans votre navigateur, ou utilisez un serveur web local:

```bash
# Optionnel: Utiliser un serveur HTTP simple
cd ../frontend
python -m http.server 8080
```

Puis ouvrez `http://localhost:8080` dans votre navigateur.

## Configuration de LM Studio

1. Ouvrez LM Studio
2. Allez dans l'onglet "Local Server" (icône de serveur à gauche)
3. Sélectionnez un modèle dans la liste (Qwen Coder recommandé)
4. Cliquez sur "Start Server"
5. Assurez-vous que le serveur tourne sur le port 1234

## Fonctionnalités

- ✅ Interface similaire à Qwen Coder
- ✅ Historique des conversations (sauvegardé localement)
- ✅ Support du code avec coloration syntaxique
- ✅ Suggestions de prompts prédéfinis
- ✅ Paramètres configurables (température, max tokens, modèle)
- ✅ Indicateur de connexion à LM Studio
- ✅ Responsive design
- ✅ Indicator de frappe pendant la génération

## Structure des fichiers

```
qwen-coder-clone/
├── frontend/
│   ├── index.html      # Page principale
│   ├── styles.css      # Styles CSS
│   └── app.js          # Logique JavaScript
├── proxy/
│   ├── server.js       # Serveur Node.js
│   └── package.json    # Dépendances Node
└── README.md           # Ce fichier
```

## Utilisation

1. Assurez-vous que LM Studio est en cours d'exécution avec un modèle chargé
2. Démarrez le proxy (`npm start` dans le dossier proxy)
3. Ouvrez le frontend dans votre navigateur
4. L'indicateur de statut devrait afficher "Connecté à LM Studio"
5. Posez vos questions ou demandez de l'aide pour coder!

## Dépannage

### "Déconnecté" affiché en permanence
- Vérifiez que LM Studio est en cours d'exécution
- Vérifiez que le serveur local est démarré dans LM Studio
- Vérifiez que le proxy est démarré

### Erreur de connexion
- Assurez-vous que le port 1234 n'est pas utilisé par autre chose
- Vérifiez les CORS dans LM Studio (devraient être activés par défaut)

### Les réponses sont lentes
- Cela dépend de votre matériel et du modèle utilisé
- Essayez un modèle plus petit ou réduisez max_tokens

## Personnalisation

Vous pouvez modifier:
- La température (créativité vs précision)
- Le nombre maximum de tokens
- Le modèle utilisé (via le menu déroulant)

## Notes

Cette application est une réplique fonctionnelle inspirée de Qwen Coder, mais utilise votre propre instance locale de LM Studio. Aucune donnée n'est envoyée vers des serveurs externes.

## Licence

MIT License - Utilisez librement!
