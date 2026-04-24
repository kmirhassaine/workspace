# Guide d'Installation Rapide

## Étapes pour démarrer l'application

### 1. Installer et configurer LM Studio

1. **Télécharger LM Studio**: https://lmstudio.ai/
2. **Installer un modèle de code** (recommandé: Qwen Coder):
   - Ouvrez LM Studio
   - Cliquez sur l'icône de recherche (loupe) à gauche
   - Recherchez "Qwen Coder" ou un autre modèle de code
   - Téléchargez le modèle
3. **Démarrer le serveur local**:
   - Cliquez sur l'icône de serveur (🖥️) à gauche
   - Sélectionnez le modèle téléchargé en haut
   - Cliquez sur "Start Server"
   - Le serveur devrait démarrer sur `http://localhost:1234`

### 2. Installer le Proxy

Ouvrez un terminal dans le dossier `proxy`:

```bash
cd /workspace/qwen-coder-clone/proxy
npm install
```

### 3. Démarrer le Proxy

Dans le même terminal:

```bash
npm start
```

Vous devriez voir:
```
Proxy server running on http://localhost:3001
Connecting to LM Studio at http://localhost:1234/v1
```

### 4. Ouvrir le Frontend

**Option A**: Ouvrir directement le fichier HTML
- Double-cliquez sur `/workspace/qwen-coder-clone/frontend/index.html`

**Option B**: Utiliser un serveur web (recommandé)

Dans un NOUVEAU terminal:

```bash
cd /workspace/qwen-coder-clone/frontend
python3 -m http.server 8080
```

Puis ouvrez votre navigateur à: `http://localhost:8080`

### 5. Vérifier la connexion

Dans l'interface:
- Regardez en bas de la barre latérale
- L'indicateur devrait être **VERT** avec la mention "Connecté à LM Studio"
- Si c'est rouge, vérifiez que LM Studio est bien démarré

## Résolution de problèmes

### Problème: "Déconnecté" affiché

**Solution**:
1. Vérifiez que LM Studio est ouvert
2. Vérifiez que le serveur local est démarré dans LM Studio
3. Vérifiez que le proxy est démarré (`npm start`)
4. Redémarrez les services dans l'ordre: LM Studio → Proxy → Frontend

### Problème: Erreur CORS

**Solution**:
LM Studio active normalement CORS par défaut. Si vous avez une erreur:
1. Dans LM Studio, allez dans Server Settings
2. Assurez-vous que "CORS" est activé
3. Redémarrez le serveur

### Problème: Port déjà utilisé

**Solution**:
Si le port 3001 ou 1234 est déjà utilisé:
1. Pour le proxy (port 3001): Modifiez `PORT` dans `proxy/server.js`
2. Pour LM Studio (port 1234): Changez le port dans les paramètres de LM Studio, puis mettez à jour `LM_STUDIO_URL` dans `proxy/server.js`

## Utilisation

Une fois connecté:
1. Cliquez sur "Nouvelle conversation"
2. Posez une question ou demandez de l'aide pour coder
3. Utilisez les suggestions prédéfinies pour tester
4. Ajustez la température et les paramètres selon vos besoins

## Astuces

- **Température basse (0.2-0.5)**: Réponses plus précises et déterministes
- **Température haute (0.7-1.0)**: Réponses plus créatives
- **Max tokens**: Limite la longueur de la réponse (plus = plus long mais plus lent)
- L'historique des conversations est sauvegardé automatiquement dans votre navigateur
