(function (global, document) {
    'use strict';

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    function stripHtml(str) {
        const doc = new DOMParser().parseFromString(str, 'text/html');
        return doc.body.textContent || '';
    }

    const ICON_CHAT = '<svg class="chatbot-icon chatbot-icon-chat" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M4 12c0-4.42 3.58-8 8-8s8 3.58 8 8-3.58 8-8 8c-1.13 0-2.2-.23-3.17-.66L4 20l1.02-4.5C4.38 14.5 4 13.29 4 12Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
    const ICON_CLOSE = '<svg class="chatbot-icon chatbot-icon-close" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    const ICON_XSMALL = '<svg class="chatbot-icon chatbot-icon-xsmall" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
    const ICON_SEND = '<svg class="chatbot-icon chatbot-icon-send" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M3 10l14-7-5.5 14-2.5-5.5L3 10Z" fill="currentColor"/></svg>';

    function icon(name) {
        return { chat: ICON_CHAT, close: ICON_CLOSE, xsmall: ICON_XSMALL, send: ICON_SEND }[name] || '';
    }

    function init(options) {
        const opts = Object.assign(
            {
                title: $T('CHATBOT_TITLE'),
                subtitle: $T('CHATBOT_SUBTITLE'),
                greeting: $T('CHATBOT_GREETINGS'),
                placeholder: $T('CHATBOT_PLACEHOLDER'),
                position: 'right',
                accent: '#0F8B8D',
                unreadOnStart: 0
            },
            options || {}
        );

        const root = document.createElement('div');
        root.className = `chatbot-root chatbot-pos-${opts.position === 'left' ? 'left' : 'right'}`;
        root.style.setProperty('--chatbot-accent', opts.accent);

        root.innerHTML = `
            <div class="chatbot-panel" role="dialog" aria-label="${escapeHtml(opts.title)} chat" aria-hidden="true">
                <div class="chatbot-header">
                    <span class="chatbot-status-dot" aria-hidden="true"></span>
                    <div class="chatbot-header-text">
                        <div class="chatbot-title">${escapeHtml(opts.title)}</div>
                        ${opts.subtitle ? `<div class="chatbot-subtitle">${escapeHtml(opts.subtitle)}</div>` : ''}
                    </div>
                    <button class="chatbot-close-btn" type="button" aria-label="Close chat">${icon('xsmall')}</button>
                </div>
                <div class="chatbot-messages" aria-live="polite"></div>
                <form class="chatbot-footer">
                    <textarea class="chatbot-input" rows="1" placeholder="${escapeHtml(opts.placeholder)}" aria-label="Message"></textarea>
                    <button class="chatbot-send-btn" type="submit" aria-label="Send message" disabled>${icon('send')}</button>
                </form>
            </div>
            <button class="chatbot-launcher" type="button" aria-label="${escapeHtml(opts.title)}" aria-expanded="false">
                ${icon('chat')}
                ${icon('close')}
                ${opts.unreadOnStart > 0 ? `<span class="chatbot-badge">${opts.unreadOnStart}</span>` : ''}
            </button>
        `;

        document.body.appendChild(root);

        const launcher = root.querySelector('.chatbot-launcher');
        const panel = root.querySelector('.chatbot-panel');
        const closeBtn = root.querySelector('.chatbot-close-btn');
        const messages = root.querySelector('.chatbot-messages');
        const form = root.querySelector('.chatbot-footer');
        const input = root.querySelector('.chatbot-input');
        const sendBtn = root.querySelector('.chatbot-send-btn');
        const badge = root.querySelector('.chatbot-badge');

        let sendHandler = null;
        let isOpen = false;
        let typingEl = null;

        function scrollToBottom() {
            messages.scrollTop = messages.scrollHeight;
        }

        function addMessage(role, text) {
            const row = document.createElement('div');
            row.className = `chatbot-row chatbot-${role === 'user' ? 'user' : 'agent'}`;
            const bubble = document.createElement('div');
            bubble.className = 'chatbot-bubble';
            if (role === 'user')
                bubble.textContent = stripHtml(text); // render as pure plain text
            else
                bubble.innerHTML = text; // render as HTML
            row.appendChild(bubble);
            messages.appendChild(row);
            scrollToBottom();
            return row;
        }

        function setTyping(on) {
            if (on && !typingEl) {
                typingEl = document.createElement('div');
                typingEl.className = 'chatbot-row chatbot-agent';
                typingEl.innerHTML = '<div class="chatbot-typing"><span></span><span></span><span></span></div>';
                messages.appendChild(typingEl);
                scrollToBottom();
            } else if (!on && typingEl) {
                typingEl.remove();
                typingEl = null;
            }
        }

        function clearBadge() {
            if (badge) badge.remove();
        }

        function open() {
            isOpen = true;
            root.classList.add('chatbot-open');
            launcher.setAttribute('aria-expanded', 'true');
            panel.setAttribute('aria-hidden', 'false');
            clearBadge();
            setTimeout(() => input.focus(), 160);
        }

        function close() {
            isOpen = false;
            root.classList.remove('chatbot-open');
            launcher.setAttribute('aria-expanded', 'false');
            panel.setAttribute('aria-hidden', 'true');
        }

        function toggle() {
            if (isOpen) close();
            else open();
        }

        function autosize() {
            input.style.height = 'auto';
            input.style.height = Math.min(input.scrollHeight, 100) + 'px';
            sendBtn.disabled = input.value.trim().length === 0;
        }

        function handleSubmit(e) {
            e.preventDefault();
            const text = input.value.trim();
            if (!text) return;
            addMessage('user', text);
            input.value = '';
            autosize();
            if (typeof sendHandler === 'function') {
                sendHandler(text);
            }
        }

        launcher.addEventListener('click', toggle);
        closeBtn.addEventListener('click', close);
        form.addEventListener('submit', handleSubmit);
        input.addEventListener('input', autosize);
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
            }
        });

        if (opts.greeting) {
            addMessage('agent', opts.greeting);
        }
        autosize();

        return {
            open,
            close,
            toggle,
            addMessage,
            setTyping,
            onSend(fn) {
                sendHandler = fn;
            },
            destroy() {
                root.remove();
            }
        };
    }

    global.ChatWidget = { init };
})(window, document);
