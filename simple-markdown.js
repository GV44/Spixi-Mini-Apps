/**
 * Simple Markdown Parser for Adam AI Assistant
 * Lightweight, dependency-free implementation with XSS protection
 */

const MARKED_OPTIONS = {
    breaks: true,           // Convert \n to <br>
    gfm: true,              // GitHub Flavored Markdown
    headerIds: false,       // Don't add IDs to headers
    mangle: false           // Don't autodetect emails/handles
};

/**
 * Escape HTML entities to prevent XSS attacks
 */
function escapeParameter(text) {
    if (typeof text !== 'string') return '';
    
    const htmlEscapeMap = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#x27;'
    };
    
    return text.replace(/[&<>"']/g, char => htmlEscapeMap[char]);
}

/**
 * Simple markdown parser for common formatting (no external dependencies required)
 */
function simpleMarkdownParse(text) {
    // Handle undefined/null/non-string input safely
    if (!text || typeof text !== 'string') return '';
    
    // Escape HTML first to prevent injection
    let result = escapeParameter(text);
    
    // Code blocks (triple backticks) - protect from other parsing
    const codeBlocks = [];
    result = result.replace(/```([\s\S]*?)```/g, function(match, code) {
        codeBlocks.push('<pre><code>' + code.trim() + '</code></pre>');
        return '%%CODE_BLOCK_' + (codeBlocks.length - 1) + '%%';
    });
    
    // Inline code (single backtick)
    result = result.replace(/`([^`]+)`/g, '<code>$1</code>');
    
    // Strikethrough: ~~text~~
    result = result.replace(/~~(.+?)~~/g, '<del>$1</del>');
    
    // Bold: **text** or __text__
    result = result.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    result = result.replace(/__(.+?)__/g, '<strong>$1</strong>');
    
    // Italic: *text* (careful with underscores in words)
    result = result.replace(/\*(\S.*?\S)\*/g, '<em>$1</em>');
    result = result.replace(/(?<![a-zA-Z0-9])_(\w+)_(?![a-zA-Z0-9])/g, '<em>$1</em>');
    
    // Blockquotes: > text (use &gt; since HTML is already escaped)
    result = result.replace(/^&gt; (.+)$/gm, '<blockquote>$1</blockquote>');
    
    // Lists (simple - just bullet points)
    result = result.replace(/^- (.+)$/gm, '<li>$1</li>');
    result = result.replace(/(<\/li>\n?<li>)+/g, function(m) {
        return '<ul>' + m + '</ul>';
    });
    
    // Horizontal rule: --- or ***
    result = result.replace(/^---$/gm, '<hr>');
    result = result.replace(/^\*\*\*$/gm, '<hr>');
    
    // Headers (simple - just # through ###)
    result = result.replace(/^### (.+)$/gm, '<h3>$1</h3>');
    result = result.replace(/^## (.+)$/gm, '<h2>$1</h2>');
    result = result.replace(/^# (.+)$/gm, '<h1>$1</h1>');
    
    // Restore code blocks
    for (let i = 0; i < codeBlocks.length; i++) {
        result = result.replace('%%CODE_BLOCK_' + i + '%%', codeBlocks[i]);
    }
    
    // Convert remaining newlines to <br> (but not inside pre/code blocks)
    result = result.replace(/\n/g, '<br>');
    
    return result;
}

/**
 * Linkify plain URLs in text
 */
function linkify(text) {
    return text.replace(/((http:\/\/|https:\/\/|ftp:\/\/|www\.)[^\s"'<>]+)/gi, function(match) {
        let url = match.trim();
        if (!url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('ftp://')) {
            url = 'https://' + url;
        }
        return `<a href="${url}" target="_blank" rel="noopener noreferrer">${match}</a>`;
    });
}

/**
 * Process message text: escape HTML, parse markdown, then linkify URLs
 */
function processMessageText(text) {
    try {
        if (!text || typeof text !== 'string') return '';
        let html = simpleMarkdownParse(text);
        html = linkify(html);
        return html;
    } catch (e) {
        // Fallback to plain text with line breaks on error
        console.error('Markdown parsing failed:', e);
        if (!text || typeof text !== 'string') return '';
        return escapeParameter(text).replace(/\n/g, '<br>');
    }
}

// Export for use in app.js (if needed as module)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { simpleMarkdownParse, processMessageText, escapeParameter };
}
