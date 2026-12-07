// ==UserScript==
// @name         תרגום Claude לעברית
// @namespace    https://github.com/3354yv-art/claude-code-hebrew
// @version      1.5.0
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
        'Claude': 'קלוד',
        'Requires usage credits': 'דורש יתרת שימוש',
        'For your toughest challenges': 'לאתגרים הקשים ביותר',
        'For complex work and everyday tasks': 'לעבודה מורכבת ולמשימות יומיומיות',
        'Most efficient for simpler tasks': 'היעיל ביותר למשימות פשוטות',
        'Fastest for quick answers': 'המהיר ביותר לתשובות קצרות',
        'Fable is included in Max and Ultra plans, or available with usage credits on Pro.': 'פייבל כלול במסלולי Max ו-Ultra, או זמין ביתרת שימוש במסלול Pro.',
        'Higher effort means more thorough responses, but takes longer and uses your limits faster.': 'מאמץ גבוה יותר נותן תשובות יסודיות יותר, אבל לוקח יותר זמן ומנצל את המכסה מהר יותר.',
        'Recommended': 'מומלץ',
        '5× or more usage': 'ניצול פי 5 או יותר',
        'Permission mode': 'מצב הרשאות',
        'Claude asks before using new tools or opening new sites.': 'קלוד שואל לפני שימוש בכלים חדשים או פתיחת אתרים חדשים.',
        'Claude runs on its own and pauses to ask if anything looks unsafe.': 'קלוד עובד לבד, ועוצר לשאול אם משהו נראה לא בטוח.',
        'Upload or add files': 'העלאה או הוספה של קבצים',
        'Design system': 'מערכת עיצוב',
        'Devices': 'מכשירים',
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
        'just now': 'הרגע',
        'Help': 'עזרה',
        'Get apps and extensions': 'הורדת אפליקציות ותוספים',
        'Get API keys': 'קבלת מפתחות API',
        'Help center': 'מרכז העזרה',
        'Help & support': 'עזרה ותמיכה',
        'Release notes': 'מה חדש',
        'Keyboard shortcuts': 'קיצורי מקלדת',
        'Usage policy': 'מדיניות שימוש',
        'Privacy policy': 'מדיניות פרטיות',
        'Consumer terms': 'תנאי שימוש',
        'Terms of service': 'תנאי שימוש',
        'Your privacy choices': 'בחירות הפרטיות שלך',
        'Report a bug': 'דיווח על תקלה',
        'Send feedback': 'שליחת משוב',
        'Give feedback': 'שליחת משוב',
        'About Anthropic': 'אודות Anthropic',
        'Tutorials': 'מדריכים',
        'Courses': 'קורסים',
        'Gift Claude': 'מתנה של קלוד',
        'View all plans': 'כל המסלולים',
        'Download apps': 'הורדת אפליקציות',
        'Mode': 'מצב',
        'Sidebar': 'סרגל צד',
        'Show sidebar': 'הצגת הסרגל',
        'Open sidebar': 'פתיחת הסרגל',
        'Close sidebar': 'סגירת הסרגל',
        'Filter and group recents': 'סינון וקיבוץ',
        'Group and sort': 'קיבוץ ומיון',
        'Group by': 'קיבוץ לפי',
        'Sort by': 'מיון לפי',
        'Filter': 'סינון',
        'Status': 'מצב',
        'Date': 'תאריך',
        'Name': 'שם',
        'None': 'ללא',
        'Last updated': 'עודכן לאחרונה',
        'Date created': 'תאריך יצירה',
        'Last activity': 'פעילות אחרונה',
        'Move to project': 'העברה לפרויקט',
        'Change project': 'החלפת פרויקט',
        'Remove from project': 'הוצאה מהפרויקט',
        'Mark as unread': 'סימון כלא נקרא',
        'Mark as read': 'סימון כנקרא',
        'Open in new tab': 'פתיחה בלשונית חדשה',
        'Select all': 'בחירת הכל',
        'Delete chat': 'מחיקת השיחה',
        'Delete session': 'מחיקת השיחה',
        'Search chats': 'חיפוש בשיחות',
        'Search projects': 'חיפוש בפרויקטים',
        'Search artifacts': 'חיפוש בתוצרים',
        'Search chats and projects': 'חיפוש בשיחות ובפרויקטים',
        'Add files': 'הוספת קבצים',
        'Add photos & files': 'הוספת תמונות וקבצים',
        'Take a screenshot': 'צילום מסך',
        'Add from GitHub': 'הוספה מ-GitHub',
        'Add from Google Drive': 'הוספה מ-Google Drive',
        'Add connectors': 'הוספת חיבורים',
        'Manage connectors': 'ניהול חיבורים',
        'Use style': 'בחירת סגנון',
        'Normal': 'רגיל',
        'Concise': 'תמציתי',
        'Explanatory': 'מסביר',
        'Formal': 'רשמי',
        'More models': 'מודלים נוספים',
        'Model': 'מודל',
        'Effort': 'רמת מאמץ',
        'Extended thinking': 'חשיבה מורחבת',
        'Thinking': 'חושב',
        'Extra': 'מוגבר',
        'Default': 'ברירת מחדל',
        'Accept edits': 'אישור עריכות',
        'Plan mode': 'מצב תכנון',
        'Plan': 'תכנון',
        'Code': 'קוד',
        'Files': 'קבצים',
        'Instructions': 'הוראות',
        'Sources': 'מקורות',
        'Details': 'פרטים',
        'Version': 'גרסה',
        'Share chat': 'שיתוף השיחה',
        'Private': 'פרטי',
        'Public': 'ציבורי',
        'Copy code': 'העתקת הקוד',
        'Copy to clipboard': 'העתקה',
        'Read aloud': 'הקראה',
        'Good response': 'תשובה טובה',
        'Bad response': 'תשובה לא טובה',
        'Voice mode': 'מצב קולי',
        'Dictate': 'הכתבה',
        'Record': 'הקלטה',
        'Pause': 'השהיה',
        'Resume': 'המשך',
        'Refresh': 'רענון',
        'Reload': 'טעינה מחדש',
        'Try again': 'נסה שוב',
        'Confirm': 'אישור',
        'Apply': 'החלה',
        'Reset': 'איפוס',
        'Connect': 'חיבור',
        'Disconnect': 'ניתוק',
        'Install': 'התקנה',
        'Uninstall': 'הסרת התקנה',
        'Manage': 'ניהול',
        'Enable': 'הפעלה',
        'Disable': 'כיבוי',
        'Enabled': 'מופעל',
        'Disabled': 'כבוי',
        'On': 'פועל',
        'Off': 'כבוי'
    }));

    // Sentences that contain a number or a name
    const units = { minute: 'דקות', hour: 'שעות', day: 'ימים', week: 'שבועות', month: 'חודשים', year: 'שנים' };
    const single = {
        minute: 'לפני דקה', hour: 'לפני שעה', day: 'לפני יום',
        week: 'לפני שבוע', month: 'לפני חודש', year: 'לפני שנה'
    };
    const greetings = { morning: 'בוקר טוב', afternoon: 'צהריים טובים', evening: 'ערב טוב' };

    const models = { Fable: 'פייבל', Opus: 'אופוס', Sonnet: 'סונט', Haiku: 'הייקו' };

    function lookup(text) {
        text = text.replace(/\s+/g, ' ');
        if (words.has(text)) return isolate(words.get(text));

        const model = text.match(/^(Fable|Opus|Sonnet|Haiku) (\d+(?:\.\d+)?)$/);
        if (model) return isolate(models[model[1]] + ' ' + model[2]);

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

    const attributes = ['title', 'placeholder', 'data-placeholder', 'data-doc-placeholder', 'aria-placeholder'];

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

    // The opening greeting changes all the time, so any English greeting is replaced by the time of day
    function greeting(text) {
        const hour = new Date().getHours();
        let hello = 'לילה טוב';
        if (hour >= 5 && hour < 12) hello = greetings.morning;
        else if (hour >= 12 && hour < 17) hello = greetings.afternoon;
        else if (hour >= 17 && hour < 22) hello = greetings.evening;
        const name = text.match(/,\s*([^,]+?)[?!.]*$/);
        return isolate(name ? hello + ', ' + name[1] : hello);
    }

    function translateText(node) {
        const parent = node.parentElement;
        if (!parent || parent.closest(skip)) return;
        const text = node.nodeValue.trim();
        if (parent.closest('[data-testid="greeting"]')) {
            if (!text.startsWith('\u2067') && /[A-Za-z]/.test(text)) node.nodeValue = greeting(text);
            return;
        }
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
        root.querySelectorAll(attributes.map(name => '[' + name + ']').join(', ')).forEach(translateAttributes);

        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) translateText(node);
    }

    // Alt+Shift+E copies the words that are still in English, so they can be added to the list
    const missing = new Set();

    function toast(message) {
        const box = document.createElement('div');
        box.textContent = message;
        box.dir = 'rtl';
        box.style.cssText = 'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:2147483647;' +
            'background:#18223a;color:#fff;padding:10px 18px;border-radius:8px;font-size:15px';
        document.body.appendChild(box);
        setTimeout(() => box.remove(), 3000);
    }

    document.addEventListener('keydown', function (event) {
        if (!event.altKey || !event.shiftKey || event.code !== 'KeyE') return;
        event.preventDefault();
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
            const parent = node.parentElement;
            const text = node.nodeValue.trim().replace(/\s+/g, ' ');
            if (!parent || parent.closest(skip)) continue;
            if (text.length < 2 || text.length > 300 || text.includes('@') || text.includes('\u2067')) continue;
            if (/[A-Za-z]{2}/.test(text)) missing.add(text);
        }
        navigator.clipboard.writeText([...missing].join('\n')).then(
            () => toast('הועתקו ' + missing.size + ' שורות באנגלית'),
            () => toast('ההעתקה לא הצליחה, נסה שוב')
        );
    }, true);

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
