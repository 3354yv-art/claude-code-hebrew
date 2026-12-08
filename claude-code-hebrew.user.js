// ==UserScript==
// @name         תרגום Claude לעברית
// @namespace    https://github.com/3354yv-art/claude-code-hebrew
// @version      2.8.0
// @description  תרגום הכפתורים והתפריטים בכל אתר claude.ai לעברית, ויישור לימין של טקסט בעברית
// @match        https://claude.ai/*
// @icon         https://raw.githubusercontent.com/3354yv-art/claude-code-hebrew/main/icon.png
// @updateURL    https://raw.githubusercontent.com/3354yv-art/claude-code-hebrew/main/claude-code-hebrew.user.js
// @downloadURL  https://raw.githubusercontent.com/3354yv-art/claude-code-hebrew/main/claude-code-hebrew.user.js
// @grant        GM_xmlhttpRequest
// @grant        GM_registerMenuCommand
// @connect      translate.googleapis.com
// @connect      raw.githubusercontent.com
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
        'New Slides and Design projects are created as artifacts.': 'מצגות ועיצובים חדשים נוצרים כתוצרים.',
        'Choose environment': 'בחירת סביבה',
        'Wellbeing': 'רווחה אישית',
        'Scheduled task emails': 'הודעות מייל על משימות מתוזמנות',
        'When scheduled tasks that have Email checked finish, can’t run, are paused, or are turned off.': 'כשמשימות מתוזמנות שסומן בהן אימייל מסתיימות, לא מצליחות לרוץ, מושהות או כבויות.',
        'Mentions and replies': 'אזכורים ותגובות',
        'When someone @mentions you on an artifact, or replies in a comment thread you’re part of.': 'כשמישהו מזכיר אותך בתוצר, או מגיב בשרשור תגובות שאתה חלק ממנו.',
        'Comments on your artifacts': 'תגובות על התוצרים שלך',
        'When someone comments on an artifact you own, even if you’re not mentioned. Matches your “Mentions and replies” setting until you change it.': 'כשמישהו מגיב על תוצר שלך, גם אם לא הוזכרת. זהה להגדרה "אזכורים ותגובות" עד שתשנה אותה.',
        'Artifacts shared with you': 'תוצרים ששותפו איתך',
        'When someone shares an artifact with you.': 'כשמישהו משתף איתך תוצר.',
        'Windows': 'Windows',
        'Theme': 'ערכת צבעים',
        'Passkey': 'מפתח גישה',
        'End all': 'ניתוק הכל',
        'Delete account': 'מחיקת החשבון',
        'Anthropic Serif': 'Anthropic Serif',
        'Transcript width': 'רוחב השיחה',
        'New section': 'קבוצה חדשה',
        'Move to section': 'העברה לקבוצה',
        'Legal': 'מידע משפטי',
        'Low res': 'איכות נמוכה',
        'Google Calendar': 'Google Calendar',
        'Google Drive': 'Google Drive',
        'Finished responses': 'תשובות שהסתיימו',
        'Code session updates': 'עדכונים משיחות קוד',
        'Dispatch messages': 'הודעות Dispatch',
        'Push notifications': 'התראות קופצות',
        'running': 'פועל',
        'Running a command': 'מריץ פקודה',
        'Ran page script': 'הורץ סקריפט בדף',
        'Running page script': 'מריץ סקריפט בדף',
        'Used in this session': 'בשימוש בשיחה זו',
        'Reply': 'תגובה',
        'Captured page': 'צילום הדף',
        'Claude is responding': 'קלוד עונה',
        'Claude is thinking': 'קלוד חושב',
        'Auto-dismiss': 'סגירה אוטומטית',
        'Pro': 'Pro',
        'Ctrl': 'Ctrl',
        'Shift': 'Shift',
        'Figuring': 'מברר',
        'Untangling': 'מסדר את העניינים',
        'Pondering': 'מעיין',
        'Cogitating': 'חושב',
        'Crystallizing': 'מגבש',
        'Picturing': 'מדמיין',
        'Scroll to Claude’s latest step in Chrome': 'מעבר לשלב האחרון של קלוד בכרום',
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

    const months = {
        Jan: 'ינואר', Feb: 'פברואר', Mar: 'מרץ', Apr: 'אפריל', May: 'מאי', Jun: 'יוני',
        Jul: 'יולי', Aug: 'אוגוסט', Sep: 'ספטמבר', Oct: 'אוקטובר', Nov: 'נובמבר', Dec: 'דצמבר'
    };
    const shortUnits = { m: 'דקות', h: 'שעות', d: 'ימים', w: 'שבועות', mo: 'חודשים', y: 'שנים' };

    // The lines that show what Claude is doing, for example: "Used Claude in Chrome (2 actions), ran a command"
    const nouns = {
        command: ['פקודה', 'פקודות'], file: ['קובץ', 'קבצים'], tool: ['כלי', 'כלים'], page: ['דף', 'דפים'],
        action: ['פעולה', 'פעולות'], skill: ['מיומנות', 'מיומנויות'], search: ['חיפוש', 'חיפושים'],
        agent: ['סוכן', 'סוכנים'], step: ['שלב', 'שלבים']
    };
    const verbs = {
        ran: 'הריץ', running: 'מריץ', read: 'קרא', reading: 'קורא', edited: 'ערך', editing: 'עורך',
        created: 'יצר', creating: 'יוצר', wrote: 'כתב', writing: 'כותב', used: 'השתמש ב', using: 'משתמש ב',
        loaded: 'טען', loading: 'טוען', fetched: 'הביא', fetching: 'מביא', sent: 'שלח', sending: 'שולח',
        deleted: 'מחק', deleting: 'מוחק', called: 'הפעיל', calling: 'מפעיל', viewed: 'צפה ב', viewing: 'צופה ב'
    };
    const phrases = {
        'searched the web': 'חיפש ברשת', 'searching the web': 'מחפש ברשת',
        'searched code': 'חיפש בקוד', 'searching code': 'מחפש בקוד',
        'updated memory': 'עדכן את הזיכרון', 'updating memory': 'מעדכן את הזיכרון',
        'updated todos': 'עדכן את רשימת המשימות', 'updated tasks': 'עדכן את רשימת המשימות',
        'sent a notification': 'שלח התראה', 'thinking': 'חושב'
    };
    const tools = ['Claude in Chrome', 'Claude Browser', 'Gmail', 'Google Drive', 'Google Calendar', 'your computer'];

    function part(text) {
        const lower = text.toLowerCase();
        if (phrases[lower]) return phrases[lower];

        let match = text.match(/^(used|using) (.+?)(?: \((\d+) actions?\))?$/i);
        if (match && (match[3] || tools.includes(match[2]))) {
            const count = match[3] ? ' (' + (match[3] === '1' ? 'פעולה אחת' : match[3] + ' פעולות') + ')' : '';
            return verbs[match[1].toLowerCase()] + '-' + match[2] + count;
        }

        match = lower.match(/^([a-z]+) (a|an|\d+) (command|file|tool|page|action|skill|search|agent|step)(?:s|es)?$/);
        if (!match || !verbs[match[1]]) return null;
        const noun = nouns[match[3]];
        const object = match[2] === 'a' || match[2] === 'an' || match[2] === '1' ? noun[0] : match[2] + ' ' + noun[1];
        const verb = verbs[match[1]];
        return verb.endsWith('ב') ? verb + '-' + object : verb + ' ' + object;
    }

    function activity(text) {
        const parts = text.split(', ').map(part);
        return parts.every(Boolean) ? parts.join(', ') : null;
    }

    function lookup(text) {
        text = text.replace(/\s+/g, ' ');
        if (words.has(text)) return isolate(words.get(text));

        const doing = activity(text);
        if (doing) return isolate(doing);

        const model = text.match(/^(Fable|Opus|Sonnet|Haiku) (\d+(?:\.\d+)?)$/);
        if (model) return isolate(models[model[1]] + ' ' + model[2]);

        let match = text.match(/^(\d+) (minute|hour|day|week|month|year)s? ago$/);
        if (match) {
            return isolate(match[1] === '1' ? single[match[2]] : 'לפני ' + match[1] + ' ' + units[match[2]]);
        }

        match = text.match(/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2})(?:, (\d{4}))?$/);
        if (match) return isolate(match[2] + ' ב' + months[match[1]] + (match[3] ? ' ' + match[3] : ''));

        match = text.match(/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2}), (\d{1,2}):(\d{2})\s?(AM|PM)$/);
        if (match) {
            const hour = (Number(match[3]) % 12) + (match[5] === 'PM' ? 12 : 0);
            return isolate(match[2] + ' ב' + months[match[1]] + ', ' + hour + ':' + match[4]);
        }

        match = text.match(/^(\d+)\s?(m|h|d|w|mo|y) ago$/);
        if (match) return isolate('לפני ' + match[1] + ' ' + shortUnits[match[2]]);

        match = text.match(/^(?:(\d+)m )?(\d+)s$/);
        if (match) {
            return isolate(match[1] ? match[1] + ':' + match[2].padStart(2, '0') + ' דק׳' : match[2] + ' שנ׳');
        }

        match = text.match(/^Uploads: (.+)$/);
        if (match) return isolate('העלאות: ' + match[1]);

        match = text.match(/^(Memory: )?Read · (.+)$/);
        if (match) return isolate((match[1] ? 'זיכרון: ' : '') + 'נקרא · ' + match[2]);

        match = text.match(/^(.+) · Read$/);
        if (match) return isolate(match[1] + ' · נקרא');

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
        '.standard-markdown, .progressive-markdown, [data-cds="Prose"], ' +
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
        else automatic(node, null, text);
    }

    function translateAttributes(element) {
        for (const name of attributes) {
            const value = element.getAttribute(name);
            const hebrew = value && lookup(value.trim());
            if (hebrew) element.setAttribute(name, hebrew);
            else if (value) automatic(element, name, value);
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

    // ---- Automatic translation ----
    // Only texts that appear in the site's own official list are sent to Google Translate.
    // Conversations, titles and names are never sent: values inside a sentence are put back locally.
    const exact = new Set();
    const templates = new Map();
    const CACHE_KEY = 'claude-hebrew-cache-1';
    const waiting = new Map();
    let cache = {};
    let busy = false;
    let oneByOne = 0;
    let failed = false;
    let timer = null;

    try { cache = JSON.parse(localStorage.getItem(CACHE_KEY)) || {}; } catch (error) { cache = {}; }

    const normalize = text => text.replace(/\s+/g, ' ').trim();
    const escapeRegex = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    // Splits a counting or choice sentence into all of its possible forms
    function expand(message, depth) {
        const head = /\{\s*\w+\s*,\s*(plural|select|selectordinal)\s*,/.exec(message);
        if (!head) return [message];
        if (depth > 2) return [];
        const bodies = [];
        let open = 0;
        let from = 0;
        let i = head.index + head[0].length;
        for (; i < message.length; i++) {
            if (message[i] === '{') {
                if (open === 0) from = i + 1;
                open++;
            } else if (message[i] === '}') {
                if (open === 0) break;
                open--;
                if (open === 0) bodies.push(message.slice(from, i));
            }
        }
        const results = [];
        for (let body of bodies) {
            if (head[1] !== 'select') body = body.replace(/#/g, '{NUM}');
            results.push(...expand(message.slice(0, head.index) + body + message.slice(i + 1), depth + 1));
            if (results.length > 12) break;
        }
        return results;
    }

    function addOfficial(message) {
        if (typeof message !== 'string') return;
        const simple = message.replace(/\{\s*(\w+)\s*,\s*(?:number|date|time)[^{}]*\}/g, '{$1}');
        for (const form of expand(simple, 0)) {
            for (const part of form.split(/<\/?\w+\s*\/?>/)) addText(normalize(part));
        }
    }

    function addText(text) {
        if (!/[A-Za-z]{2}/.test(text)) return;
        if (!/\{\w+\}/.test(text)) {
            exact.add(text);
            return;
        }
        const parts = text.split(/(\{\w+\})/);
        const pieces = parts.filter((part, i) => i % 2 === 0);
        const numeric = parts.filter((part, i) => i % 2 === 1).map(name => name === '{NUM}');
        const letters = pieces.join('').replace(/[^A-Za-z]/g, '').length;
        const counted = numeric.every(Boolean);
        if (letters < (counted ? 3 : 8)) return;

        // Indexed by the beginning of the sentence, or by its end when it starts with a value
        let key;
        const first = pieces[0];
        const last = pieces[pieces.length - 1];
        if (first.length >= 4) key = '^' + first.slice(0, 4);
        else if (last.length >= (counted ? 4 : 8)) key = '$' + last.slice(-4);
        else return;
        if (!templates.has(key)) templates.set(key, []);
        templates.get(key).push({ pieces: pieces, numeric: numeric });
    }

    // Returns the sentence to translate and the values that stay on this computer
    function official(text) {
        if (exact.has(text)) return { source: text, values: [] };
        const candidates = (templates.get('^' + text.slice(0, 4)) || [])
            .concat(templates.get('$' + text.slice(-4)) || []);
        for (const template of candidates) {
            const pattern = template.pieces.map(escapeRegex).reduce(
                (all, piece, i) => all + (template.numeric[i - 1] ? '(\\d[\\d,.]*)' : '(.+?)') + piece);
            const match = text.match(new RegExp('^' + pattern + '$'));
            if (!match) continue;
            const source = template.pieces.reduce((all, piece, i) => all + 'XQ' + (i - 1) + 'XQ' + piece);
            return { source: source, values: match.slice(1) };
        }
        return null;
    }

    // "3 hr 20 min" inside a sentence
    function duration(value) {
        if (!/^(\d+\s?(hr|hrs|hours?|min|mins|minutes?|days?|sec|seconds?)\s?)+$/.test(value)) return value;
        return value
            .replace(/(\d+)\s?(hours?|hrs?)/g, '$1 שעות')
            .replace(/(\d+)\s?(minutes?|mins?)/g, '$1 דקות')
            .replace(/(\d+)\s?days?/g, '$1 ימים')
            .replace(/(\d+)\s?(seconds?|sec)/g, '$1 שניות');
    }

    function fill(translated, values) {
        let used = 0;
        // Google translates "session" as a meeting
        const result = translated.replace(/פגישות/g, 'שיחות').replace(/פגישה|פגישת/g, 'שיחה').replace(/XQ\s*(\d+)\s*XQ/gi, function (all, i) {
            if (values[i] === undefined) return all;
            used++;
            return '⁨' + duration(values[i]) + '⁩';
        });
        return used === values.length ? isolate(result) : null;
    }

    function write(target, hebrew) {
        const current = target.attribute ? target.node.getAttribute(target.attribute) : target.node.nodeValue;
        if (current === null || normalize(current) !== target.text) return;
        if (target.attribute) target.node.setAttribute(target.attribute, hebrew);
        else target.node.nodeValue = current.replace(current.trim(), () => hebrew);
    }

    // Full mode (Alt+Shift+H): in the settings screens and in the lines that describe Claude's work,
    // every English text is translated. It is off by default because then that text is sent to Google.
    const FULL_KEY = 'claude-hebrew-full';
    let full = false;
    try { full = localStorage.getItem(FULL_KEY) === 'yes'; } catch (error) { full = false; }

    function inSettings(element) {
        if (!element || element.closest('table, [role="table"], [role="grid"], input, textarea, select')) return false;
        if (location.hash.startsWith('#settings')) return !!element.closest('[role="dialog"]');
        return /^\/(settings|customize|plugins)/.test(location.pathname) && !!element.closest('[role="dialog"], main');
    }

    // The status lines and the list of steps. Code and answers are never included.
    function inActivity(element) {
        return !!element && !!element.closest('[data-cds="TurnStatus"], [data-cds="Collapsible"]');
    }

    function automatic(node, attribute, raw) {
        const text = normalize(raw);
        if (text.length < 2 || text.length > 600 || /[⁧֐-׿]/.test(text)) return;
        if (/^(true|false|null|undefined)$/.test(text)) return;
        // The changing working words (Thinking, Brewing...) get one clear Hebrew word
        const element = attribute ? node : node.parentElement;
        if (!attribute && /^[A-Z][a-z]+ing(…|\.\.\.)?$/.test(text) && element.closest('[data-cds="TurnStatus"]')) {
            write({ node: node, attribute: null, text: text }, isolate('עובד על זה'));
            return;
        }
        let found = official(text);
        if (!found && full && /[A-Za-z]{2}/.test(text) && !/\S+@\S+\.\S+/.test(text) &&
            (inSettings(element) || (text.length <= 300 && inActivity(element)))) {
            found = { source: text, values: [] };
        }
        if (!found) return;
        const target = { node: node, attribute: attribute, text: text, values: found.values };
        if (Object.prototype.hasOwnProperty.call(cache, found.source)) {
            const hebrew = fill(cache[found.source], found.values);
            if (hebrew) write(target, hebrew);
            return;
        }
        if (failed) return;
        if (!waiting.has(found.source)) waiting.set(found.source, []);
        waiting.get(found.source).push(target);
        if (!timer && !busy) timer = setTimeout(send, 150);
    }

    function send() {
        timer = null;
        if (busy || failed || waiting.size === 0) return;
        const batch = [];
        let length = 0;
        const limit = oneByOne > 0 ? 1 : 1200;
        for (const source of waiting.keys()) {
            if (batch.length && (limit === 1 || length + source.length > limit)) break;
            batch.push(source);
            length += source.length;
        }
        busy = true;

        const stop = function () {
            busy = false;
            failed = true;
            waiting.clear();
            toast('התרגום האוטומטי לא זמין כרגע, נשאר התרגום הקבוע');
        };

        GM_xmlhttpRequest({
            method: 'GET',
            url: 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=iw&dt=t&q=' +
                encodeURIComponent(batch.join('\n')),
            timeout: 15000,
            onerror: stop,
            ontimeout: stop,
            onload: function (response) {
                let lines;
                try {
                    if (response.status !== 200) throw new Error('status');
                    lines = JSON.parse(response.responseText)[0].map(part => part[0]).join('').split('\n');
                    if (batch.length === 1) lines = [lines.join(' ')];
                    if (lines.length !== batch.length) {
                        // The lines got mixed up, so these are sent again one at a time
                        oneByOne = batch.length;
                        busy = false;
                        timer = setTimeout(send, 300);
                        return;
                    }
                } catch (error) {
                    stop();
                    return;
                }
                batch.forEach(function (source, i) {
                    cache[source] = lines[i].trim();
                    for (const target of waiting.get(source) || []) {
                        const hebrew = fill(cache[source], target.values);
                        if (hebrew) write(target, hebrew);
                    }
                    waiting.delete(source);
                });
                try {
                    let saved = JSON.stringify(cache);
                    if (saved.length > 500000) { cache = {}; saved = '{}'; }
                    localStorage.setItem(CACHE_KEY, saved);
                } catch (error) { /* storage full */ }
                busy = false;
                if (oneByOne > 0) oneByOne--;
                if (waiting.size) timer = setTimeout(send, 300);
            }
        });
    }

    fetch(location.origin + '/i18n/en-US.json')
        .then(response => response.json())
        .then(function (messages) {
            Object.values(messages).forEach(addOfficial);
            translate(document.body);
        })
        .catch(() => toast('לא נטענה רשימת הטקסטים של האתר'));

    function toggleFull() {
        full = !full;
        failed = false;
        try { localStorage.setItem(FULL_KEY, full ? 'yes' : 'no'); } catch (error) { /* storage full */ }
        toast(full ? 'תרגום מלא: פועל' : 'תרגום מלא: כבוי');
        if (full) translate(document.body);
    }

    document.addEventListener('keydown', function (event) {
        if (!event.altKey || !event.shiftKey || event.code !== 'KeyH') return;
        event.preventDefault();
        toggleFull();
    }, true);

    // ---- Updates ----
    const VERSION = '2.8.0';
    const SCRIPT_URL = 'https://raw.githubusercontent.com/3354yv-art/claude-code-hebrew/main/claude-code-hebrew.user.js';
    const CHECK_KEY = 'claude-hebrew-update-check';

    function newer(a, b) {
        const x = a.split('.').map(Number);
        const y = b.split('.').map(Number);
        for (let i = 0; i < 3; i++) {
            if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
        }
        return false;
    }

    function offerUpdate(version) {
        if (document.getElementById('claude-hebrew-update')) return;
        const link = document.createElement('a');
        link.id = 'claude-hebrew-update';
        link.href = SCRIPT_URL;
        link.target = '_blank';
        link.rel = 'noopener';
        link.dir = 'rtl';
        link.textContent = 'יש גרסה חדשה לתרגום (' + version + ') - לחץ לעדכון';
        link.style.cssText = 'position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:2147483647;' +
            'background:#1d6fd8;color:#fff;padding:10px 18px;border-radius:8px;font-size:15px';
        link.addEventListener('click', () => setTimeout(() => link.remove(), 500));
        document.body.appendChild(link);
    }

    function checkUpdate(asked) {
        // The desktop launcher downloads the newest version by itself
        if (window.__claudeHebrewApp) return;
        let last = 0;
        try { last = Number(localStorage.getItem(CHECK_KEY)) || 0; } catch (error) { last = 0; }
        if (!asked && Date.now() - last < 60 * 60 * 1000) return;
        GM_xmlhttpRequest({
            method: 'GET',
            url: SCRIPT_URL + '?t=' + Date.now(),
            timeout: 15000,
            onload: function (response) {
                const match = response.status === 200 && response.responseText.match(/@version\s+([\d.]+)/);
                if (!match) return;
                try { localStorage.setItem(CHECK_KEY, String(Date.now())); } catch (error) { /* storage full */ }
                if (newer(match[1], VERSION)) offerUpdate(match[1]);
                else if (asked) toast('התרגום מעודכן (' + VERSION + ')');
            }
        });
    }

    // Asked once: translating Claude's work descriptions and the inner screens needs permission
    function askFull() {
        let answer;
        try { answer = localStorage.getItem(FULL_KEY); } catch (error) { return; }
        if (answer !== null) return;

        const box = document.createElement('div');
        box.id = 'claude-hebrew-ask';
        box.dir = 'rtl';
        box.style.cssText = 'position:fixed;bottom:90px;right:20px;width:330px;z-index:2147483647;' +
            'background:#18223a;color:#fff;padding:16px;border-radius:12px;font-size:15px;line-height:1.5';
        const text = document.createElement('div');
        text.textContent = 'לתרגם גם את מה שקלוד כותב בזמן העבודה ואת הדפים הפנימיים? ' +
            'הטקסט שבהם יישלח לגוגל תרגום. קוד ותשובות לא נשלחים.';
        box.appendChild(text);

        const choose = function (label, yes, background) {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = label;
            button.style.cssText = 'margin:12px 0 0 8px;padding:7px 14px;border:0;border-radius:8px;cursor:pointer;' +
                'color:#fff;background:' + background;
            button.addEventListener('click', function () {
                box.remove();
                if (yes) {
                    toggleFull();
                } else {
                    try { localStorage.setItem(FULL_KEY, 'no'); } catch (error) { /* storage full */ }
                }
            });
            box.appendChild(button);
        };
        choose('כן, לתרגם הכל', true, '#1d6fd8');
        choose('לא', false, '#555f75');
        document.body.appendChild(box);
    }

    askFull();
    GM_registerMenuCommand('תרגום מלא: הפעלה או כיבוי', toggleFull);
    GM_registerMenuCommand('בדיקת עדכון', () => checkUpdate(true));
    checkUpdate(false);
    setInterval(() => checkUpdate(false), 60 * 60 * 1000);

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
