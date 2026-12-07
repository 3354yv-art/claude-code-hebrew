// ==UserScript==
// @name         תרגום Claude Code לעברית
// @namespace    https://github.com/3354yv-art/claude-code-hebrew
// @version      1.0.0
// @description  תרגום הכפתורים והתפריטים באתר claude.ai/code לעברית, ויישור לימין של טקסט בעברית
// @match        https://claude.ai/*
// @icon         https://raw.githubusercontent.com/3354yv-art/claude-code-hebrew/main/icon.png
// @updateURL    https://raw.githubusercontent.com/3354yv-art/claude-code-hebrew/main/claude-code-hebrew.user.js
// @downloadURL  https://raw.githubusercontent.com/3354yv-art/claude-code-hebrew/main/claude-code-hebrew.user.js
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function () {
    'use strict';

    const words = new Map(Object.entries({
        'New': 'חדש',
        'New session': 'שיחה חדשה',
        'Search': 'חיפוש',
        'Projects': 'פרויקטים',
        'Beta': 'ניסיוני',
        'Artifacts': 'תוצרים',
        'Plugins': 'תוספים',
        'More': 'עוד',
        'Pinned': 'מוצמדים',
        'Recents': 'אחרונים',
        'Running': 'פועל',
        'Cloud': 'ענן',
        'Cloud · Merged': 'ענן · מוזג',
        'Merged': 'מוזג',
        'Show more': 'הצג עוד',
        'Show less': 'הצג פחות',
        'Loading': 'טוען',
        'Settings': 'הגדרות',
        'Language': 'שפה',
        'Get help': 'עזרה',
        'Log out': 'התנתקות',
        'Upgrade plan': 'שדרוג מסלול',
        'Scheduled': 'משימות מתוזמנות',
        'Customize': 'התאמה אישית',
        'Rename': 'שינוי שם',
        'Delete': 'מחיקה',
        'Archive': 'העברה לארכיון',
        'Unarchive': 'הוצאה מהארכיון',
        'Pin': 'הצמדה',
        'Unpin': 'ביטול הצמדה',
        'Share': 'שיתוף',
        'Copy': 'העתקה',
        'Copied': 'הועתק',
        'Copy link': 'העתקת קישור',
        'Edit': 'עריכה',
        'Save': 'שמירה',
        'Cancel': 'ביטול',
        'Close': 'סגירה',
        'Done': 'סיום',
        'Continue': 'המשך',
        'Retry': 'ניסיון נוסף',
        'Stop': 'עצירה',
        'Send': 'שליחה',
        'Allow': 'אישור',
        'Allow once': 'אישור פעם אחת',
        'Always allow': 'אישור תמיד',
        'Deny': 'דחייה',
        'Download': 'הורדה',
        'Upload': 'העלאה',
        'Add files or photos': 'הוספת קבצים או תמונות',
        'Connectors': 'חיבורים',
        'Skills': 'מיומנויות',
        'Environment': 'סביבה',
        'Select repository': 'בחירת מאגר',
        'Create PR': 'יצירת בקשת מיזוג',
        'View PR': 'צפייה בבקשת מיזוג',
        'Hide sidebar': 'הסתרת הסרגל',
        'Write your prompt to Claude': 'כתוב את הבקשה לקלוד',
        'Reply to Claude': 'תגובה לקלוד',
        'Notifications': 'התראות'
    }));

    // Areas that hold the user's own content or code are never translated
    const skip = 'script, style, pre, code, textarea, [contenteditable="true"], ' +
        '[data-testid="user-message"], .font-claude-response, .font-claude-message, ' +
        '.standard-markdown, .progressive-markdown';

    const attributes = ['title', 'placeholder', 'data-placeholder'];

    const style = document.createElement('style');
    style.textContent =
        '.font-claude-response :is(p, li, h1, h2, h3, h4), ' +
        '.standard-markdown :is(p, li, h1, h2, h3, h4), ' +
        '.progressive-markdown :is(p, li, h1, h2, h3, h4), ' +
        '[data-testid="user-message"] p, ' +
        '[contenteditable="true"] p { unicode-bidi: plaintext; text-align: start; }';
    document.head.appendChild(style);

    function translateText(node) {
        const parent = node.parentElement;
        if (!parent || parent.closest(skip)) return;
        const text = node.nodeValue.trim();
        const hebrew = words.get(text);
        if (hebrew) node.nodeValue = node.nodeValue.replace(text, hebrew);
    }

    function translateAttributes(element) {
        for (const name of attributes) {
            const value = element.getAttribute(name);
            const hebrew = value && words.get(value.trim());
            if (hebrew) element.setAttribute(name, hebrew);
        }
    }

    function translate(root) {
        if (!location.pathname.startsWith('/code')) return;
        if (root.nodeType === Node.TEXT_NODE) {
            translateText(root);
            return;
        }
        if (root.nodeType !== Node.ELEMENT_NODE) return;

        translateAttributes(root);
        root.querySelectorAll('[title], [placeholder], [data-placeholder]').forEach(translateAttributes);

        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) translateText(node);
    }

    new MutationObserver(function (mutations) {
        for (const mutation of mutations) {
            if (mutation.type === 'childList') {
                mutation.addedNodes.forEach(translate);
            } else {
                translate(mutation.target);
            }
        }
    }).observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: attributes
    });

    translate(document.body);
})();
