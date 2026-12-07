// ==UserScript==
// @name         תרגום Claude לעברית
// @namespace    https://github.com/3354yv-art/claude-code-hebrew
// @version      1.1.0
// @description  תרגום הכפתורים והתפריטים בכל אתר claude.ai לעברית, ויישור לימין של טקסט בעברית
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
        'Notifications': 'התראות',
        'View all': 'הצג הכל',
        'Project': 'פרויקט',
        'New project': 'פרויקט חדש',
        'New chat': 'שיחה חדשה',
        'Chat': 'שיחה',
        'Chats': 'שיחות',
        'Medium': 'בינוני',
        'Low': 'נמוך',
        'High': 'גבוה',
        'Max': 'מרבי',
        'Manual': 'ידני',
        'Auto': 'אוטומטי',
        'Recent artifacts': 'תוצרים אחרונים',
        'How can I help you today?': 'איך אפשר לעזור היום?',
        'Type / for skills': 'הקלד / למיומנויות',
        'All': 'הכל',
        'Yours': 'שלך',
        'Shared with you': 'שותפו איתך',
        'Shared': 'משותפים',
        'Active': 'פעילים',
        'Archived': 'בארכיון',
        'Select': 'בחירה',
        'Make something new': 'יצירת דבר חדש',
        'Claude Design lives here now': 'העיצוב של קלוד נמצא עכשיו כאן',
        'Visit the standalone homepage': 'מעבר לדף הנפרד',
        'Docs': 'מסמכים',
        'Slides': 'מצגות',
        'Design': 'עיצוב',
        'General': 'כללי',
        'Account': 'חשבון',
        'Privacy': 'פרטיות',
        'Billing': 'חיובים',
        'Usage': 'ניצול',
        'Capabilities': 'יכולות',
        'Appearance': 'מראה',
        'Light': 'בהיר',
        'Dark': 'כהה',
        'System': 'לפי המחשב',
        'Memory': 'זיכרון',
        'Web search': 'חיפוש ברשת',
        'Research': 'מחקר',
        'Add to project': 'הוספה לפרויקט',
        'Star': 'סימון בכוכב',
        'Unstar': 'הסרת כוכב',
        'Regenerate': 'יצירה מחדש',
        'Learn more': 'מידע נוסף',
        'Back': 'חזרה',
        'Next': 'הבא',
        'Submit': 'שליחה',
        'Skip': 'דילוג',
        'Remove': 'הסרה',
        'Add': 'הוספה',
        'Create': 'יצירה',
        'Update': 'עדכון',
        'Open': 'פתיחה',
        'Preview': 'תצוגה מקדימה',
        'Publish': 'פרסום',
        'Today': 'היום',
        'Yesterday': 'אתמול',
        'yesterday': 'אתמול',
        'just now': 'הרגע'
    }));

    // Sentences that contain a number or a name
    const units = { minute: 'דקות', hour: 'שעות', day: 'ימים', week: 'שבועות', month: 'חודשים', year: 'שנים' };
    const single = {
        minute: 'לפני דקה', hour: 'לפני שעה', day: 'לפני יום',
        week: 'לפני שבוע', month: 'לפני חודש', year: 'לפני שנה'
    };
    const greetings = { morning: 'בוקר טוב', afternoon: 'צהריים טובים', evening: 'ערב טוב' };

    function lookup(text) {
        if (words.has(text)) return isolate(words.get(text));

        let match = text.match(/^(\d+) (minute|hour|day|week|month|year)s? ago$/);
        if (match) {
            return isolate(match[1] === '1' ? single[match[2]] : 'לפני ' + match[1] + ' ' + units[match[2]]);
        }

        match = text.match(/^Good (morning|afternoon|evening), (.+)$/);
        if (match) return isolate(greetings[match[1]] + ', ' + match[2]);

        return null;
    }

    // Keeps punctuation, numbers and English names in their place inside the Hebrew text
    function isolate(text) {
        return '\u2067' + text + '\u2069';
    }

    // Areas that hold the user's own content or code are never translated
    const skip = 'script, style, pre, code, textarea, [contenteditable="true"], ' +
        '[data-testid="user-message"], .font-claude-response, .font-claude-message, ' +
        '.standard-markdown, .progressive-markdown, ' +
        'a[href^="/chat/"], a[href^="/project/"], a[href^="/code/session"]';

    const attributes = ['title', 'placeholder', 'data-placeholder'];

    const style = document.createElement('style');
    style.textContent =
        '.font-claude-response :is(p, li, h1, h2, h3, h4), ' +
        '.standard-markdown :is(p, li, h1, h2, h3, h4), ' +
        '.progressive-markdown :is(p, li, h1, h2, h3, h4), ' +
        '[data-testid="user-message"] p, ' +
        '[contenteditable="true"] p { unicode-bidi: plaintext; text-align: start; }';
    document.head.appendChild(style);

    // Stops the browser's automatic translation, which scrambles the page
    document.documentElement.setAttribute('translate', 'no');

    function translateText(node) {
        const parent = node.parentElement;
        if (!parent || parent.closest(skip)) return;
        const text = node.nodeValue.trim();
        const hebrew = lookup(text);
        if (hebrew) node.nodeValue = node.nodeValue.replace(text, hebrew);
    }

    function translateAttributes(element) {
        for (const name of attributes) {
            const value = element.getAttribute(name);
            const hebrew = value && lookup(value.trim());
            if (hebrew) element.setAttribute(name, hebrew);
        }
    }

    function translate(root) {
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
