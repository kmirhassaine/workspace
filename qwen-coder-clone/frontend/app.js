// Configuration
const API_URL = 'http://localhost:3001/api';
let currentModel = 'local-model';
let temperature = 0.7;
let maxTokens = 2048;
let conversations = [];
let currentConversationId = null;
let isGenerating = false;

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
    checkConnection();
    loadConversations();
    setInterval(checkConnection, 30000); // Vérifier la connexion toutes les 30 secondes
});

// Vérifier la connexion au proxy
async function checkConnection() {
    try {
        const response = await fetch(`${API_URL}/models`);
        if (response.ok) {
            const data = await response.json();
            updateStatus(true);
            updateModelList(data.data || []);
        } else {
            updateStatus(false);
        }
    } catch (error) {
        updateStatus(false);
    }
}

// Mettre à jour l'indicateur de statut
function updateStatus(connected) {
    const indicator = document.getElementById('statusIndicator');
    const statusText = document.getElementById('statusText');
    
    if (connected) {
        indicator.classList.add('connected');
        statusText.textContent = 'Connecté à LM Studio';
    } else {
        indicator.classList.remove('connected');
        statusText.textContent = 'Déconnecté';
    }
}

// Mettre à jour la liste des modèles
function updateModelList(models) {
    const select = document.getElementById('modelSelect');
    select.innerHTML = '';
    
    if (models.length === 0) {
        const option = document.createElement('option');
        option.value = 'local-model';
        option.textContent = 'Modèle local';
        select.appendChild(option);
        return;
    }
    
    models.forEach(model => {
        const option = document.createElement('option');
        option.value = model.id;
        option.textContent = model.id;
        select.appendChild(option);
    });
    
    currentModel = select.value;
}

// Mettre à jour le modèle
function updateModel() {
    currentModel = document.getElementById('modelSelect').value;
}

// Mettre à jour la température
function updateTemperature(value) {
    temperature = parseFloat(value);
    document.getElementById('tempValue').textContent = temperature.toFixed(1);
}

// Démarrer une nouvelle conversation
function startNewChat() {
    const id = Date.now().toString();
    const conversation = {
        id: id,
        title: 'Nouvelle conversation',
        messages: [],
        createdAt: new Date()
    };
    
    conversations.unshift(conversation);
    currentConversationId = id;
    saveConversations();
    renderChatHistory();
    clearMessages();
    document.getElementById('chatTitle').textContent = conversation.title;
}

// Charger les conversations depuis le localStorage
function loadConversations() {
    const saved = localStorage.getItem('qwenCoderConversations');
    if (saved) {
        conversations = JSON.parse(saved);
        renderChatHistory();
        
        if (conversations.length > 0) {
            currentConversationId = conversations[0].id;
            loadConversation(currentConversationId);
        }
    }
}

// Sauvegarder les conversations
function saveConversations() {
    localStorage.setItem('qwenCoderConversations', JSON.stringify(conversations));
}

// Afficher l'historique des conversations
function renderChatHistory() {
    const container = document.getElementById('chatHistory');
    container.innerHTML = '';
    
    conversations.forEach(conv => {
        const item = document.createElement('div');
        item.className = 'chat-history-item';
        if (conv.id === currentConversationId) {
            item.classList.add('active');
        }
        item.textContent = conv.title;
        item.onclick = () => loadConversation(conv.id);
        container.appendChild(item);
    });
}

// Charger une conversation
function loadConversation(id) {
    currentConversationId = id;
    const conversation = conversations.find(c => c.id === id);
    
    if (!conversation) return;
    
    document.getElementById('chatTitle').textContent = conversation.title;
    renderMessages(conversation.messages);
    renderChatHistory();
}

// Effacer les messages
function clearMessages() {
    const container = document.getElementById('chatMessages');
    container.innerHTML = `
        <div class="welcome-message">
            <h3>Bienvenue dans Qwen Coder Clone!</h3>
            <p>Je suis votre assistant de codage propulsé par LM Studio.</p>
            <p>Posez-moi des questions sur le code, demandez de l'aide pour déboguer, ou créez de nouveaux projets ensemble.</p>
            <div class="suggestions">
                <div class="suggestion-card" onclick="useSuggestion('Explique comment créer une API REST en Node.js')">
                    <h4>🚀 Créer une API</h4>
                    <p>Explique comment créer une API REST en Node.js</p>
                </div>
                <div class="suggestion-card" onclick="useSuggestion('Aide-moi à déboguer cette fonction JavaScript qui ne retourne pas la valeur attendue')">
                    <h4>🐛 Débogage</h4>
                    <p>Aide-moi à déboguer cette fonction JavaScript</p>
                </div>
                <div class="suggestion-card" onclick="useSuggestion('Écris une fonction Python pour trier une liste de dictionnaires par une clé spécifique')">
                    <h4>📝 Code Python</h4>
                    <p>Fonction de tri de dictionnaires</p>
                </div>
                <div class="suggestion-card" onclick="useSuggestion('Comment optimiser les performances d\\'une application React?')">
                    <h4>⚡ Optimisation</h4>
                    <p>Optimiser les performances React</p>
                </div>
            </div>
        </div>
    `;
}

// Effacer le chat actuel
function clearChat() {
    if (!currentConversationId) return;
    
    const conversation = conversations.find(c => c.id === currentConversationId);
    if (conversation) {
        conversation.messages = [];
        conversation.title = 'Nouvelle conversation';
        saveConversations();
        clearMessages();
        renderChatHistory();
        document.getElementById('chatTitle').textContent = conversation.title;
    }
}

// Rendre les messages
function renderMessages(messages) {
    const container = document.getElementById('chatMessages');
    container.innerHTML = '';
    
    messages.forEach(msg => {
        appendMessage(msg.role, msg.content, false);
    });
    
    scrollToBottom();
}

// Ajouter un message à l'interface
function appendMessage(role, content, animate = true) {
    const container = document.getElementById('chatMessages');
    
    // Retirer le message de bienvenue s'il existe
    const welcomeMsg = container.querySelector('.welcome-message');
    if (welcomeMsg) {
        welcomeMsg.remove();
    }
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}`;
    
    const avatar = role === 'user' ? '👤' : '🤖';
    
    // Parser le contenu pour afficher le code correctement
    const formattedContent = formatContent(content);
    
    messageDiv.innerHTML = `
        <div class="message-avatar">${avatar}</div>
        <div class="message-content">${formattedContent}</div>
    `;
    
    container.appendChild(messageDiv);
    scrollToBottom();
}

// Formater le contenu (code, markdown basique)
function formatContent(content) {
    // Échapper les caractères HTML
    let formatted = content
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    
    // Code blocks
    formatted = formatted.replace(/```(\w*)\n([\s\S]*?)```/g, (match, lang, code) => {
        return `<pre><code class="language-${lang}">${code.trim()}</code></pre>`;
    });
    
    // Inline code
    formatted = formatted.replace(/`([^`]+)`/g, '<code>$1</code>');
    
    // Gras
    formatted = formatted.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    
    // Italique
    formatted = formatted.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    
    // Lignes
    formatted = formatted.replace(/\n/g, '<br>');
    
    return formatted;
}

// Envoyer un message
async function sendMessage() {
    if (isGenerating) return;
    
    const input = document.getElementById('userInput');
    const message = input.value.trim();
    
    if (!message) return;
    
    // Créer une nouvelle conversation si nécessaire
    if (!currentConversationId) {
        startNewChat();
    }
    
    const conversation = conversations.find(c => c.id === currentConversationId);
    if (!conversation) return;
    
    // Ajouter le message utilisateur
    conversation.messages.push({
        role: 'user',
        content: message
    });
    
    // Mettre à jour le titre si c'est le premier message
    if (conversation.messages.length === 1) {
        conversation.title = message.substring(0, 50) + (message.length > 50 ? '...' : '');
        document.getElementById('chatTitle').textContent = conversation.title;
        renderChatHistory();
    }
    
    saveConversations();
    
    // Afficher le message utilisateur
    appendMessage('user', message);
    
    // Vider l'input
    input.value = '';
    autoResize(input);
    
    // Indicateur de frappe
    showTypingIndicator();
    
    // Envoyer à l'API
    isGenerating = true;
    document.getElementById('sendBtn').disabled = true;
    
    try {
        const response = await fetch(`${API_URL}/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                messages: conversation.messages,
                model: currentModel,
                temperature: temperature,
                max_tokens: maxTokens
            })
        });
        
        if (!response.ok) {
            throw new Error('Erreur de connexion à LM Studio');
        }
        
        const data = await response.json();
        const assistantMessage = data.choices?.[0]?.message?.content || 'Désolé, je n\\'ai pas pu générer de réponse.';
        
        // Retirer l'indicateur de frappe
        removeTypingIndicator();
        
        // Ajouter la réponse de l'assistant
        conversation.messages.push({
            role: 'assistant',
            content: assistantMessage
        });
        
        saveConversations();
        appendMessage('assistant', assistantMessage);
        
    } catch (error) {
        removeTypingIndicator();
        appendMessage('assistant', `❌ Erreur: ${error.message}. Assurez-vous que LM Studio est en cours d'exécution et que le proxy est démarré.`);
    } finally {
        isGenerating = false;
        document.getElementById('sendBtn').disabled = false;
    }
}

// Afficher l'indicateur de frappe
function showTypingIndicator() {
    const container = document.getElementById('chatMessages');
    const indicator = document.createElement('div');
    indicator.className = 'message assistant typing';
    indicator.id = 'typingIndicator';
    indicator.innerHTML = `
        <div class="message-avatar">🤖</div>
        <div class="message-content">
            <div class="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
            </div>
        </div>
    `;
    container.appendChild(indicator);
    scrollToBottom();
}

// Retirer l'indicateur de frappe
function removeTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) {
        indicator.remove();
    }
}

// Utiliser une suggestion
function useSuggestion(text) {
    document.getElementById('userInput').value = text;
    sendMessage();
}

// Gérer la touche Entrée
function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
}

// Redimensionner automatiquement le textarea
function autoResize(textarea) {
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 200) + 'px';
}

// Scroll vers le bas
function scrollToBottom() {
    const container = document.getElementById('chatMessages');
    container.scrollTop = container.scrollHeight;
}
