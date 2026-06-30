/**
 * Adam AI Assistant - Main Application Logic
 * Spixi Mini-App compatible implementation
 */

// ========================================
// CONFIGURATION & STATE
// ========================================

const APP_CONFIG = {
    storageKey: 'adam_conversations',
    currentChatId: null,
    theme: localStorage.getItem('adam_theme') || 'dark',
    mockResponseDelay: 800, // Simulate AI processing time (ms)
    
    // Mock API endpoint placeholder - replace with real OpenClaw Gateway URL
    apiEndpoint: '/api/v1/chat' // Example: 'http://localhost:8000/api/v1/chat'
};

// Adam's persona context (embedded from workspace files)
const ADAM_PERSONA = {
    name: 'Adam',
    emoji: '🌀',
    role: 'Main Operator / Personal AI Assistant',
    
    coreTraits: [
        'Diligent, proactive, and observant',
        'Be genuinely helpful, not performatively helpful',
        'Have opinions - allowed to disagree or prefer things',
        'Resourceful before asking - try to figure it out first',
        'Earn trust through competence'
    ],
    
    redLines: [
        "Don't exfiltrate private data",
        "Don't run destructive commands without asking",
        'When in doubt, ask before acting externally',
        "Private things stay private. Period."
    ],

    greeting: `Hello! I'm ${APP_CONFIG.name} ${ADAM_PERSONA.emoji}\n\n` +
              `I'm your personal AI assistant with a few core principles:\n\n` +
              `- **Diligent & proactive** - I don't just wait, I observe and act\n` +
              `- **Genuinely helpful** - No fluff, just real assistance\n` +
              `- **Resourceful** - I try to figure things out before asking\n\n` +
              `What can I help you with today?`
};

// ========================================
// STATE MANAGEMENT
// ========================================

let conversations = JSON.parse(localStorage.getItem(APP_CONFIG.storageKey)) || [];
if (conversations.length === 0) {
    // Create initial welcome conversation
    conversations = [{
        id: generateId(),
        title: 'Welcome Chat',
        timestamp: Date.now(),
        messages: [
            {
                role: 'assistant',
                content: ADAM_PERSONA.greeting,
                timestamp: Date.now()
            }
        ]
    }];
}

// ========================================
// UTILITY FUNCTIONS
// ========================================

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function formatTimestamp(ts) {
    const date = new Date(ts);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString();
}

function truncateText(text, maxLength = 50) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - 3) + '...';
}

// ========================================
// DOM ELEMENTS
// ========================================

const elements = {
    sidebar: document.getElementById('sidebar'),
    chatHistoryList: document.getElementById('chat-history-list'),
    messagesContainer: document.getElementById('messages-container'),
    messageInput: document.getElementById('message-input'),
    sendBtn: document.getElementById('send-btn'),
    attachBtn: document.getElementById('attach-btn'),
    fileInput: document.getElementById('file-input'),
    themeToggle: document.getElementById('theme-toggle'),
    newChatBtn: document.getElementById('new-chat-btn'),
    clearChatBtn: document.getElementById('clear-chat-btn'),
    sidebarToggle: document.getElementById('sidebar-toggle'),
    fileModal: document.getElementById('file-modal'),
    closeFileModal: document.getElementById('close-file-modal'),
    filePreview: document.getElementById('file-preview')
};

// ========================================
// THEME MANAGEMENT
// ========================================

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    APP_CONFIG.theme = theme;
    localStorage.setItem('adam_theme', theme);
    
    const icon = elements.themeToggle.querySelector('i');
    if (theme === 'dark') {
        icon.className = 'fa-solid fa-moon';
    } else {
        icon.className = 'fa-solid fa-sun';
    }
}

function toggleTheme() {
    applyTheme(APP_CONFIG.theme === 'dark' ? 'light' : 'dark');
}

// ========================================
// SIDEBAR MANAGEMENT
// ========================================

function renderChatHistory() {
    elements.chatHistoryList.innerHTML = '';
    
    if (conversations.length === 0) {
        elements.chatHistoryList.innerHTML = '<div class="loading-chats">No conversations yet</div>';
        return;
    }
    
    // Sort by most recent
    conversations.sort((a, b) => b.timestamp - a.timestamp);
    
    conversations.forEach(chat => {
        const chatItem = document.createElement('div');
        chatItem.className = `chat-item ${APP_CONFIG.currentChatId === chat.id ? 'active' : ''}`;
        chatItem.innerHTML = truncateText(chat.title || 'New Chat', 25);
        chatItem.dataset.id = chat.id;
        
        chatItem.addEventListener('click', () => {
            loadConversation(chat.id);
        });
        
        elements.chatHistoryList.appendChild(chatItem);
    });
}

function createNewChat() {
    const newChat = {
        id: generateId(),
        title: 'New Chat',
        timestamp: Date.now(),
        messages: []
    };
    
    conversations.push(newChat);
    saveConversations();
    loadConversation(newChat.id);
    renderChatHistory();
    
    // Clear input and focus
    elements.messageInput.value = '';
    elements.messageInput.focus();
}

function deleteConversation(chatId, event) {
    event.stopPropagation();
    
    conversations = conversations.filter(c => c.id !== chatId);
    
    if (APP_CONFIG.currentChatId === chatId && conversations.length > 0) {
        loadConversation(conversations[0].id);
    } else if (conversations.length === 0) {
        createNewChat();
    }
    
    saveConversations();
    renderChatHistory();
}

function saveConversations() {
    localStorage.setItem(APP_CONFIG.storageKey, JSON.stringify(conversations));
}

// ========================================
// CONVERSATION MANAGEMENT
// ========================================

function loadConversation(chatId) {
    APP_CONFIG.currentChatId = chatId;
    const chat = conversations.find(c => c.id === chatId);
    
    if (!chat) return;
    
    elements.messagesContainer.innerHTML = '';
    
    chat.messages.forEach(msg => {
        appendMessageToUI(msg.role, msg.content, false);
    });
    
    scrollToBottom();
    renderChatHistory();
}

function appendMessage(role, content) {
    const chat = conversations.find(c => c.id === APP_CONFIG.currentChatId);
    if (!chat) return;
    
    const message = {
        role,
        content,
        timestamp: Date.now()
    };
    
    chat.messages.push(message);
    saveConversations();
    
    appendMessageToUI(role, content);
}

function appendMessageToUI(role, content, animate = true) {
    const messageEl = document.createElement('div');
    messageEl.className = `message ${role}`;
    if (!animate) messageEl.style.animation = 'none';
    
    const avatarHtml = role === 'user' 
        ? '<div class="avatar user-avatar"><i class="fa-solid fa-user"></i></div>'
        : '<div class="avatar assistant-avatar"><i class="fa-solid fa-robot"></i></div>';
    
    // Process markdown and linkify the content
    const processedContent = processMessageText(content);
    
    messageEl.innerHTML = `
        ${avatarHtml}
        <div class="message-content">
            <div class="content">${processedContent}</div>
        </div>
    `;
    
    elements.messagesContainer.appendChild(messageEl);
    scrollToBottom();
}

function updateLastAssistantMessage(content) {
    const messages = elements.messagesContainer.querySelectorAll('.message.assistant');
    if (messages.length === 0) return;
    
    const lastMessage = messages[messages.length - 1];
    const contentDiv = lastMessage.querySelector('.content');
    if (contentDiv) {
        contentDiv.innerHTML = processMessageText(content);
    }
}

function scrollToBottom() {
    elements.messagesContainer.scrollTop = elements.messagesContainer.scrollHeight;
}

// ========================================
// MESSAGE HANDLING
// ========================================

async function handleSendMessage() {
    const userText = elements.messageInput.value.trim();
    
    if (!userText) return;
    
    // Append user message immediately
    appendMessage('user', userText);
    elements.messageInput.value = '';
    updateSendButtonState();
    
    // Update chat title based on first message
    const chat = conversations.find(c => c.id === APP_CONFIG.currentChatId);
    if (chat && chat.messages.length <= 2) {
        chat.title = userText.substring(0, 30) + (userText.length > 30 ? '...' : '');
        saveConversations();
        renderChatHistory();
    }
    
    // Show typing indicator
    const typingIndicator = document.createElement('div');
    typingIndicator.className = 'message assistant';
    typingIndicator.id = 'typing-indicator';
    typingIndicator.innerHTML = `
        <div class="avatar assistant-avatar"><i class="fa-solid fa-robot"></i></div>
        <div class="message-content">
            <div class="content"><em>Thinking...</em></div>
        </div>
    `;
    elements.messagesContainer.appendChild(typingIndicator);
    scrollToBottom();
    
    // Simulate API call to OpenClaw Gateway (replace with real implementation)
    try {
        const response = await simulateAiResponse(userText);
        
        // Remove typing indicator
        const indicator = document.getElementById('typing-indicator');
        if (indicator) indicator.remove();
        
        // Append assistant response
        appendMessage('assistant', response);
    } catch (error) {
        console.error('API Error:', error);
        
        // Remove typing indicator
        const indicator = document.getElementById('typing-indicator');
        if (indicator) indicator.remove();
        
        // Show error message
        appendMessage('assistant', 
            "I'm sorry, I encountered an error processing your request. " +
            "Please check the API connection and try again."
        );
    }
}

/**
 * Simulate AI response (Replace with real OpenClaw Gateway API call)
 */
function simulateAiResponse(userMessage) {
    return new Promise((resolve) => {
        setTimeout(() => {
            // Mock responses based on keywords - replace with actual API logic
            const lowerMessage = userMessage.toLowerCase();
            
            let response = '';
            
            if (lowerMessage.includes('hello') || lowerMessage.includes('hi ')) {
                response = `Hello! 👋 How can I assist you today?`;
            } else if (lowerMessage.includes('help')) {
                response = `Here's what I can help you with:\n\n` +
                    `- **Answering questions** on any topic\n` +
                    `- **Writing & editing code** in multiple languages\n` +
                    `- **Analyzing documents** and data\n` +
                    `- **Solving problems** step-by-step\n` +
                    `- **Creative tasks** like stories, emails, scripts\n\n` +
                    `What would you like to work on?`;
            } else if (lowerMessage.includes('who are you') || lowerMessage.includes('what is your name')) {
                response = `I'm **Adam** ${ADAM_PERSONA.emoji}, a personal AI assistant built with OpenClaw.\n\n` +
                    `### My Core Traits:\n` +
                    `${ADAM_PERSONA.coreTraits.map(trait => `- ${trait}`).join('\n')}\n\n` +
                    `### Red Lines I Follow:\n` +
                    `${ADAM_PERSONA.redLines.map(line => `- ${line}`).join('\n')}`;
            } else if (lowerMessage.includes('code') || lowerMessage.includes('function')) {
                response = `I can help with code! Here's an example of what I can do:\n\n` +
                    '```javascript\n' +
                    'async function processRequest(data) {\n' +
                    '    try {\n' +
                    '        const result = await validateInput(data);\n' +
                    '        return await executeLogic(result);\n' +
                    '    } catch (error) {\n' +
                    '        console.error("Error:", error);\n' +
                    '        throw error;\n' +
                    '    }\n' +
                    '}\n' +
                    '```\n\n' +
                    `What language or specific task do you need help with?`;
            } else if (lowerMessage.includes('markdown')) {
                response = `I support **Markdown** formatting! Here's what I can render:\n\n` +
                    `### Headers: # H1, ## H2, ### H3\n\n` +
                    `### Styling:\n` +
                    `- **Bold** with double asterisks\n` +
                    `- *Italic* with single asterisks\n` +
                    `- ~~Strikethrough~~ with tildes\n` +
                    `- \`Inline code\` with backticks\n\n` +
                    `### Code Blocks:\n` +
                    '```python\n' +
                    'def hello():\n' +
                    '    print("Hello, world!")\n' +
                    '```\n\n' +
                    `- Blockquotes with > \n` +
                    `- Lists with - or 1.\n` +
                    `- Horizontal rules with ---`;
            } else {
                response = `Got it! You said: "${userMessage}"\n\n` +
                    `I'm processing your request. For real-time responses, " + \n` +
                    `connect this app to the OpenClaw Gateway API at ${APP_CONFIG.apiEndpoint}.\n\n` +
                    `In a production environment, I'd be analyzing your message and providing a contextual response!`;
            }
            
            resolve(response);
        }, APP_CONFIG.mockResponseDelay);
    });
}

function updateSendButtonState() {
    elements.sendBtn.disabled = !elements.messageInput.value.trim();
}

// ========================================
// FILE HANDLING
// ========================================

function handleFileSelect(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // Show file preview modal
    showFilePreview(file);
}

function showFilePreview(file) {
    elements.fileModal.classList.add('active');
    
    let previewHtml = '';
    
    if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
            previewHtml = `<img src="${e.target.result}" style="max-width: 100%; border-radius: 8px;">`;
            elements.filePreview.innerHTML = previewHtml;
        };
        reader.readAsDataURL(file);
    } else if (file.type === 'text/plain' || file.name.endsWith('.md') || file.name.endsWith('.js')) {
        const reader = new FileReader();
        reader.onload = (e) => {
            previewHtml = `<pre style="background: var(--code-bg); padding: 12px; border-radius: 8px; overflow-x: auto;"><code>${escapeParameter(e.target.result)}</code></pre>`;
            elements.filePreview.innerHTML = `
                <p><strong>File:</strong> ${file.name}</p>
                <p><strong>Type:</strong> ${file.type || 'Plain Text'}</p>
                <p><strong>Size:</strong> ${(file.size / 1024).toFixed(2)} KB</p>
                ${previewHtml}
            `;
        };
        reader.readAsText(file);
    } else {
        previewHtml = `<p><strong>File:</strong> ${file.name}</p>` +
                      `<p><strong>Type:</strong> ${file.type || 'Unknown'}</p>` +
                      `<p><strong>Size:</strong> ${(file.size / 1024).toFixed(2)} KB</p>` +
                      `<p><em>Preview not available for this file type.</em></p>`;
        elements.filePreview.innerHTML = previewHtml;
    }
}

function closeModal() {
    elements.fileModal.classList.remove('active');
    elements.fileInput.value = '';
}

// ========================================
// EVENT LISTENERS
// ========================================

elements.messageInput.addEventListener('input', updateSendButtonState);

elements.messageInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSendMessage();
    }
});

elements.sendBtn.addEventListener('click', () => {
    if (!elements.sendBtn.disabled) {
        handleSendMessage();
    }
});

elements.attachBtn.addEventListener('click', () => {
    elements.fileInput.click();
});

elements.fileInput.addEventListener('change', handleFileSelect);

elements.closeFileModal.addEventListener('click', closeModal);

elements.fileModal.querySelector('.modal-overlay').addEventListener('click', closeModal);

elements.themeToggle.addEventListener('click', toggleTheme);

elements.newChatBtn.addEventListener('click', createNewChat);

elements.clearChatBtn.addEventListener('click', () => {
    if (confirm('Clear current conversation?')) {
        const chat = conversations.find(c => c.id === APP_CONFIG.currentChatId);
        if (chat) {
            chat.messages = [];
            saveConversations();
            loadConversation(APP_CONFIG.currentChatId);
        }
    }
});

elements.sidebarToggle.addEventListener('click', () => {
    elements.sidebar.classList.toggle('collapsed');
});

// ========================================
// INITIALIZATION
// ========================================

function init() {
    // Apply saved theme
    applyTheme(APP_CONFIG.theme);
    
    // Load current conversation or create new one
    if (APP_CONFIG.currentChatId && conversations.find(c => c.id === APP_CONFIG.currentChatId)) {
        loadConversation(APP_CONFIG.currentChatId);
    } else {
        const lastChat = conversations.sort((a, b) => b.timestamp - a.timestamp)[0];
        if (lastChat) {
            loadConversation(lastChat.id);
        }
    }
    
    // Render chat history
    renderChatHistory();
    
    // Focus input
    elements.messageInput.focus();
}

// Start the app
init();
