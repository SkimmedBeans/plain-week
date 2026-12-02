/**
 * Rich note formatting (F80).
 *
 * A note's stored string is plain text, or — when the note contains
 * formatting (bold, italic, underline, strikethrough or lists, normally from
 * pasted rich text) — a sanitized HTML fragment. The two are told apart by
 * whether the string holds a formatting tag, so existing plain-text notes
 * are never re-encoded and keep byte-for-byte sync with the server. The
 * note's 20,000-character bound (`NOTE_MAX`, `lib/db/lists.ts`) applies to
 * the stored string either way.
 */

/** Tags that make a note "rich" (formatting the display keeps). */
const RICH_TAGS = new Set([
    'B',
    'STRONG',
    'I',
    'EM',
    'U',
    'S',
    'STRIKE',
    'UL',
    'OL',
    'LI',
]);

/** Rich tags plus the line break: the whole set of kept elements. */
const KEEP_TAGS = new Set(['BR', ...RICH_TAGS]);

/** Elements dropped entirely, content included (danger or no value). */
const DROP_TAGS = new Set([
    'SCRIPT',
    'STYLE',
    'IFRAME',
    'OBJECT',
    'EMBED',
    'IMG',
    'VIDEO',
    'AUDIO',
    'SOURCE',
    'TRACK',
    'FORM',
    'INPUT',
    'TEXTAREA',
    'SELECT',
    'OPTION',
    'BUTTON',
    'LABEL',
    'LINK',
    'META',
    'BASE',
    'SVG',
    'MATH',
    'TEMPLATE',
    'TITLE',
    'NOSCRIPT',
    'DIALOG',
    'MAP',
    'AREA',
    'CANVAS',
]);

/** Elements that end a line of plain text (a block boundary). */
const BLOCK_TAGS = new Set([
    'P',
    'DIV',
    'UL',
    'OL',
    'LI',
    'H1',
    'H2',
    'H3',
    'H4',
    'H5',
    'H6',
    'BLOCKQUOTE',
    'PRE',
]);

const TAG_RE = /<([a-zA-Z][a-zA-Z0-9]*)[\s/>]/g;

/**
 * Whether a stored note holds formatting (and so displays as rich text).
 * Block tags such as `<p>` alone do not count: a note that only has line
 * breaks is still stored as plain text with newlines.
 */
export function isRichNote(note: string): boolean {
    for (const match of note.matchAll(TAG_RE)) {
        if (RICH_TAGS.has(match[1].toUpperCase())) {
            return true;
        }
    }
    return false;
}

/**
 * Parses an untrusted HTML string in an inert document (F80).
 *
 * The string must never be assigned to `innerHTML` in the page's own
 * document: Chromium starts resource loads for elements such as `<img>` as
 * soon as they are parsed, so a pasted `<img src=x onerror="...">` runs its
 * inline handler during the parse even when the element is detached. A
 * DOMParser document is outside the page's browsing context, so nothing in
 * it can load, run or touch the page.
 */
function parseUntrusted(html: string): Document {
    return new DOMParser().parseFromString(html, 'text/html');
}

/**
 * Shrinks pasted or stored HTML down to the note's allowed shape: the kept
 * tags above, without any attributes, everything else unwrapped to its text
 * (or dropped outright). Notes are shown, saved and synced on every device
 * that owns the account, so anything pasted in is treated as hostile. The
 * input is parsed in an inert document (see `parseUntrusted`), so hostile
 * markup cannot execute while it is being inspected.
 */
export function sanitizeNoteHtml(html: string): string {
    const doc = parseUntrusted(html);

    const sanitize = (node: Node): Node[] => {
        if (node.nodeType === Node.TEXT_NODE) {
            return [node];
        }
        if (node.nodeType !== Node.ELEMENT_NODE) {
            return [];
        }
        const element = node as Element;
        const tag = element.tagName.toUpperCase();
        if (DROP_TAGS.has(tag)) {
            return [];
        }
        const children: Node[] = [];
        for (const child of Array.from(element.childNodes)) {
            children.push(...sanitize(child));
        }
        if (KEEP_TAGS.has(tag)) {
            const clean = doc.createElement(tag.toLowerCase());
            for (const child of children) {
                clean.appendChild(child);
            }
            return [clean];
        }
        if (BLOCK_TAGS.has(tag) && children.length > 0) {
            // A paragraph or line: unwrap the tag, keep the line break.
            const out: Node[] = [doc.createElement('br')];
            for (const child of children) {
                out.push(child);
            }
            out.push(doc.createElement('br'));
            return out;
        }
        return children; // unwrap: keep the text, drop the tag
    };

    const out = doc.createElement('div');
    for (const child of Array.from(doc.body.childNodes)) {
        for (const node of sanitize(child)) {
            out.appendChild(node);
        }
    }
    return out.innerHTML;
}

/**
 * A stored note as the editor should show it: rich notes as sanitized HTML,
 * plain text as text nodes with a line break per newline.
 */
export function noteToNoteHtml(note: string): string {
    const container = document.createElement('div');
    if (isRichNote(note)) {
        container.innerHTML = sanitizeNoteHtml(note);
    } else {
        const fragment = document.createDocumentFragment();
        note.split(/\r?\n/).forEach((line, index) => {
            if (index > 0) {
                fragment.appendChild(document.createElement('br'));
            }
            if (line !== '') {
                fragment.appendChild(document.createTextNode(line));
            }
        });
        container.appendChild(fragment);
    }
    return container.innerHTML;
}

/**
 * Editor content back to a stored note (F80): sanitized HTML when it holds
 * formatting, plain text (a line break per break) when it does not.
 */
export function editorToNote(element: HTMLElement): string {
    const html = sanitizeNoteHtml(element.innerHTML);
    return isRichNote(html) ? html : htmlToPlainText(html);
}

/**
 * Note text without its formatting (F80): for copying, searching and
 * converting the note back to tasks. Plain-text notes come back unchanged.
 */
export function noteToPlainText(note: string): string {
    return isRichNote(note) ? htmlToPlainText(note) : note;
}

/**
 * Stored HTML back to plain text: a line break per break, lists kept tight,
 * three or more newlines collapsed to two, no leading or trailing newlines.
 * Shared with the fold's serializer (`completed-fold.ts`).
 */
export function htmlToPlainText(html: string): string {
    const doc = parseUntrusted(html);

    const parts: string[] = [];
    const walk = (node: Node) => {
        if (node.nodeType === Node.TEXT_NODE) {
            parts.push(node.nodeValue ?? '');
            return;
        }
        if (node.nodeType !== Node.ELEMENT_NODE) {
            return;
        }
        const element = node as Element;
        const tag = element.tagName.toUpperCase();
        if (DROP_TAGS.has(tag)) {
            return;
        }
        if (tag === 'BR') {
            parts.push('\n');
            return;
        }
        // List items are single lines: one break before, none after, so a
        // list stays tight.
        if (tag === 'LI') {
            parts.push('\n');
            for (const child of Array.from(element.childNodes)) {
                walk(child);
            }
            return;
        }
        if (tag === 'UL' || tag === 'OL') {
            for (const child of Array.from(element.childNodes)) {
                walk(child);
            }
            return;
        }
        if (BLOCK_TAGS.has(tag)) {
            parts.push('\n');
        }
        for (const child of Array.from(element.childNodes)) {
            walk(child);
        }
        if (BLOCK_TAGS.has(tag)) {
            parts.push('\n');
        }
    };
    for (const child of Array.from(doc.body.childNodes)) {
        walk(child);
    }

    let text = parts
        .join('')
        .split('\n')
        .map((line) => line.trimEnd())
        .join('\n');
    text = text.replace(/\n{3,}/g, '\n\n');
    return text.replace(/^\n+/, '').replace(/\n+$/, '');
}
