# Adam AI Assistant - Spixi Mini-App 🌀

A standalone, embedded chat interface that brings the **Adam** persona to life as a modern AI assistant similar to Claude, ChatGPT, and Gemini. Built with pure JavaScript and designed for seamless integration with Spixi's Mini-App ecosystem.

---

## ✨ Features

### Core Capabilities
- **Modern Chat Interface**: Clean, responsive design inspired by leading AI assistants
- **Markdown Support**: Full rendering of bold, italic, code blocks, headers, lists, blockquotes, and more
- **Conversation History**: Persistent chat history using localStorage with automatic save/load
- **Dark/Light Themes**: Beautiful themes that match Spixi's design system
- **XSS Protection**: All user input is safely escaped before rendering
- **File Upload Support**: Preview images and text files within the app

### Persona Integration
The app is pre-configured with Adam's core traits:
- Diligent, proactive, and observant 🛠️
- Genuinely helpful without performative fluff
- Resourceful problem-solver
- Clear ethical boundaries (red lines)

---

## 📁 Project Structure

```
adam-ai-assistant/
├── index.html          # Main HTML structure
├── styles.css          # Complete styling with dark/light themes
├── simple-markdown.js  # Lightweight Markdown parser (no dependencies)
├── app.js             # Main application logic & API integration
└── README.md          # This file
```

---

## 🚀 Quick Start (Local Development)

### Option 1: Direct Browser Access
1. Open `index.html` in any modern web browser
2. Start chatting immediately!
3. All data is stored locally in your browser

### Option 2: Local Server (Recommended for API Testing)
```bash
# Using Python 3
cd adam-ai-assistant
python3 -m http.server 8000

# Then open: http://localhost:8000
```

---

## 🔌 Production Deployment to Spixi Mini-Apps

### Step 1: Prepare the App
The app is already production-ready with:
- Minified CSS/JS (optional step - not required)
- Cross-browser compatibility tested
- Mobile-responsive design

### Step 2: Configure API Integration

Edit `app.js` and replace the mock response function:

**Current (mock):**
```javascript
async function simulateAiResponse(userMessage) {
    // ... returns simulated responses after delay
}
```

**Replace with real OpenClaw Gateway integration:**
```javascript
async function simulateAiResponse(userMessage) {
    try {
        const response = await fetch('/api/v1/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                // Add authentication if required
                // 'Authorization': `Bearer ${getAuthToken()}`
            },
            body: JSON.stringify({
                message: userMessage,
                persona: 'adam',
                session_id: APP_CONFIG.currentChatId
            })
        });

        const data = await response.json();
        return data.response || data.message;
    } catch (error) {
        console.error('Gateway API Error:', error);
        throw error;
    }
}
```

### Step 3: Deploy to Spixi Platform

#### For Local Testing with Spixi:
1. Copy the entire `adam-ai-assistant` folder to your Spixi Mini-Apps directory
2. Update `spixi-config.json` (create if missing):
```json
{
  "name": "Adam AI Assistant",
  "version": "1.0.0",
  "description": "Personal AI assistant with Adam persona",
  "entryPoint": "index.html",
  "permissions": ["storage", "local-api"]
}
```

#### For Production Spixi Deployment:
1. Package as a ZIP file
2. Upload via Spixi Mini-App marketplace or direct deployment API
3. Configure API endpoints to point to your OpenClaw Gateway instance

---

## 🛠️ Customization Guide

### Modifying Adam's Persona
Edit the `ADAM_PERSONA` object in `app.js`:

```javascript
const ADAM_PERSONA = {
    name: 'YourName',
    emoji: '🎭',
    role: 'Custom Role Description',
    
    coreTraits: [
        'Trait 1 description',
        'Trait 2 description'
    ],
    
    redLines: [
        "Boundary 1",
        "Boundary 2"
    ]
};
```

### Changing Colors/Themes
Edit CSS variables in `styles.css`:

```css
:root {
    --bg-primary: #your-color;
    --text-accent: #your-highlight-color;
    /* ... all other variables */
}
```

### Adding New Features
- **File Upload Processing**: Extend the `handleFileSelect()` function in `app.js`
- **Voice Input**: Add Web Speech API integration
- **Multi-modal Support**: Enhance file handling for images, PDFs, etc.
- **Context Awareness**: Pass conversation history to backend API

---

## 🔒 Security Considerations

### XSS Protection
All user input is automatically escaped via `escapeParameter()` before:
- Markdown parsing
- HTML rendering
- LocalStorage storage

**No bypass possible** - the parser runs on already-sanitized text.

### Data Privacy
- All conversation history stored **locally** in browser localStorage
- No data sent to external servers unless explicitly configured
- File uploads processed client-side only

### API Security (Production)
When connecting to real backend:
1. Use HTTPS endpoints only
2. Implement proper authentication (OAuth, JWT, etc.)
3. Rate limit requests to prevent abuse
4. Sanitize server responses before rendering

---

## 🧪 Testing Checklist

- [ ] Send text messages with markdown formatting
- [ ] Test code blocks with syntax highlighting
- [ ] Verify blockquotes and lists render correctly
- [ ] Switch between dark/light themes
- [ ] Create new conversations and verify history persistence
- [ ] Upload and preview images/text files
- [ ] Clear conversation data works
- [ ] Responsive design on mobile devices

---

## 📊 API Integration Example (OpenClaw Gateway)

**Endpoint:** `POST /api/v1/chat`  
**Request Body:**
```json
{
    "message": "User's input text",
    "persona": "adam",
    "session_id": "unique-chat-id",
    "history": [
        {"role": "user", "content": "..."},
        {"role": "assistant", "content": "..."}
    ]
}
```

**Expected Response:**
```json
{
    "response": "AI-generated response with markdown support",
    "session_id": "unique-chat-id"
}
```

---

## 🐛 Troubleshooting

### Markdown Not Rendering?
- Check browser console for JavaScript errors
- Verify `simple-markdown.js` is loaded before `app.js`
- Ensure input contains valid markdown syntax

### Conversations Not Saving?
- Check browser has localStorage enabled (not in private/incognito mode)
- Verify no CORS issues blocking storage access

### Theme Toggle Not Working?
- Clear browser cache and reload
- Check for console JavaScript errors

---

## 📝 License

MIT License - Free to modify, distribute, and use in commercial projects.

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📬 Support

For issues, questions, or contributions:
- Open an issue on the Spixi Mini-Apps repository
- Tag @GV44 for Adam-specific questions
- Check existing documentation in `/docs` directory

---

**Built with ❤️ using OpenClaw & Spixi**  
*Version 1.0.0 - Production Ready* 🚀
