// @vitest-environment happy-dom
import { describe, expect, it } from 'vite-plus/test';
import {
    editorToNote,
    isRichNote,
    noteToNoteHtml,
    noteToPlainText,
    sanitizeNoteHtml,
} from './rich';

describe('isRichNote', () => {
    it('treats plain text, line breaks and block tags as plain', () => {
        expect(isRichNote('just words')).toBe(false);
        expect(isRichNote('line one\nline two')).toBe(false);
        expect(isRichNote('<p>line</p>')).toBe(false);
        expect(isRichNote('a<br>b')).toBe(false);
    });

    it('treats a note with formatting as rich', () => {
        expect(isRichNote('<b>bold</b>')).toBe(true);
        expect(isRichNote('an <em>emphasis</em> word')).toBe(true);
        expect(isRichNote('<ul><li>one</li></ul>')).toBe(true);
        expect(isRichNote('a <s>gone</s> thing')).toBe(true);
    });
});

describe('sanitizeNoteHtml', () => {
    it('drops dangerous elements with their content', () => {
        expect(sanitizeNoteHtml('<script>alert(1)</script>hi')).toBe('hi');
        expect(sanitizeNoteHtml('<img src="x" onerror="alert(1)">ok')).toBe(
            'ok',
        );
        expect(sanitizeNoteHtml('<iframe src="https://x"></iframe>fine')).toBe(
            'fine',
        );
    });

    it('keeps the formatting tags without any attributes', () => {
        expect(sanitizeNoteHtml('<b class="x" onclick="evil()">bold</b>')).toBe(
            '<b>bold</b>',
        );
        expect(sanitizeNoteHtml('<u data-a="1">u</u><i style="x">i</i>')).toBe(
            '<u>u</u><i>i</i>',
        );
    });

    it('unwraps unknown tags to their text', () => {
        expect(sanitizeNoteHtml('<span class="y">keep</span>')).toBe('keep');
        expect(sanitizeNoteHtml('<a href="https://x">link</a>')).toBe('link');
    });

    it('keeps the line break where a block ended', () => {
        expect(sanitizeNoteHtml('<p>one</p><p>two</p>')).toBe(
            '<br>one<br><br>two<br>',
        );
        expect(sanitizeNoteHtml('<div>a</div>tail')).toBe('<br>a<br>tail');
        expect(sanitizeNoteHtml('<div></div>')).toBe('');
    });

    it('keeps lists with their items', () => {
        expect(sanitizeNoteHtml('<ol><li>one</li><li>two</li></ol>')).toBe(
            '<ol><li>one</li><li>two</li></ol>',
        );
    });

    it('never runs inline handlers of dropped elements while parsing', () => {
        // A pasted `<img>` starts a resource load the moment it is parsed in
        // the page's own document, firing `onerror` before the sanitizer can
        // drop it. Untrusted input must be parsed in an inert document.
        delete (window as { __f80?: number }).__f80;
        sanitizeNoteHtml(
            '<img src=x onerror="window.__f80=1">' +
                '<audio src=x onerror="window.__f80=2"></audio>ok',
        );
        expect((window as { __f80?: number }).__f80).toBeUndefined();
    });

    it('leaves no event handler or dropped tag in the output', () => {
        const out = sanitizeNoteHtml(
            '<div onmouseover="x()"><img src=x onerror="y()">' +
                '<button onclick="z()">go</button><b>safe</b></div>',
        );
        expect(out).not.toMatch(/on\w+/i);
        expect(out).not.toMatch(/<(img|audio|button|svg|iframe)/i);
        expect(out).toContain('safe');
    });
});

describe('noteToNoteHtml', () => {
    it('shows plain text with a line break per newline', () => {
        expect(noteToNoteHtml('a\nb')).toBe('a<br>b');
        expect(noteToNoteHtml('a\n\nb')).toBe('a<br><br>b');
        expect(noteToNoteHtml('')).toBe('');
    });

    it('shows a rich note as its sanitized HTML', () => {
        expect(noteToNoteHtml('<b>x</b> and <i>y</i>')).toBe(
            '<b>x</b> and <i>y</i>',
        );
    });
});

describe('editorToNote', () => {
    it('stores formatting as sanitized HTML', () => {
        const element = document.createElement('div');
        element.innerHTML = '<b>bold</b> and <i>italic</i>';
        expect(editorToNote(element)).toBe('<b>bold</b> and <i>italic</i>');
    });

    it('stores unformatted content as plain text', () => {
        const element = document.createElement('div');
        element.innerHTML = 'a<br>b';
        expect(editorToNote(element)).toBe('a\nb');
    });

    it('stores an empty editor as the empty string', () => {
        const element = document.createElement('div');
        expect(editorToNote(element)).toBe('');
    });
});

describe('noteToPlainText', () => {
    it('returns plain text unchanged', () => {
        expect(noteToPlainText('a\nb')).toBe('a\nb');
        expect(noteToPlainText('words')).toBe('words');
    });

    it('strips formatting from a rich note', () => {
        expect(noteToPlainText('<b>a</b> and b')).toBe('a and b');
        expect(noteToPlainText('<b>a</b><br>b')).toBe('a\nb');
    });

    it('leaves plain text untouched, even text that looks like tags', () => {
        // Typed literally, `<br>` is text, not a line break: the stored
        // plain note comes back byte-for-byte.
        expect(noteToPlainText('a <br> b')).toBe('a <br> b');
        expect(noteToPlainText('a\n\n\nb')).toBe('a\n\n\nb');
    });

    it('keeps a list as one line per item', () => {
        expect(noteToPlainText('<ul><li>one</li><li>two</li></ul>')).toBe(
            'one\ntwo',
        );
    });

    it('keeps list-marker characters in the plain text', () => {
        // The F24 task-list syntax lives in plain text, so a pasted bullet
        // stays one a note-to-tasks conversion can read.
        expect(noteToPlainText('<b>- a</b>')).toBe('- a');
    });
});
