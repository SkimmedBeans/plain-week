// @vitest-environment happy-dom
import { describe, expect, it } from 'vite-plus/test';
import {
    applyCompletedFold,
    noteEditorToNote,
    noteVisibleText,
    reconcileCompletedFold,
} from './completed-fold';
import { noteToNoteHtml } from './rich';

const LABEL = 'Completed';

/** A note rendered into a fresh editor, as `ListNote` paints it. */
function editor(note: string): HTMLDivElement {
    const element = document.createElement('div');
    element.innerHTML = noteToNoteHtml(note);
    return element;
}

function toggle(element: HTMLElement): HTMLButtonElement {
    const button = element.querySelector<HTMLButtonElement>(
        '[data-note-completed-toggle]',
    );
    if (button === null) {
        throw new Error('expected a completed toggle');
    }
    return button;
}

function section(element: HTMLElement): HTMLElement {
    const span = element.querySelector<HTMLElement>(
        '[data-note-completed-section]',
    );
    if (span === null) {
        throw new Error('expected a completed section');
    }
    return span;
}

describe('applyCompletedFold', () => {
    it('folds the Completed section behind a collapsed toggle, counting tasks', () => {
        const note =
            'task one\n  - sub\n\nCompleted\ndone one\n  - done sub ✓\ndone two';
        const element = editor(note);
        expect(applyCompletedFold(element, LABEL)).toBe(true);

        const button = toggle(element);
        expect(button.getAttribute('aria-expanded')).toBe('false');
        expect(button.textContent).toBe('Completed (2)');
        expect(button.dataset.label).toBe('Completed');
        expect(button.getAttribute('contenteditable')).toBe('false');
        expect(button.querySelector('svg path')).not.toBeNull();

        const span = section(element);
        expect(span.classList.contains('hidden')).toBe(true);
        expect(span.textContent).toBe('done one  - done sub ✓done two');
        // The label line's own break opens the section.
        expect(span.firstChild?.nodeType).toBe(Node.ELEMENT_NODE);
        // Everything after the label line moved inside the section.
        expect(element.childNodes.length).toBe(7);
    });

    it('matches the label case-insensitively and keeps its case', () => {
        const element = editor('a\ncompleted\nb');
        expect(applyCompletedFold(element, LABEL)).toBe(true);
        expect(toggle(element).dataset.label).toBe('completed');
        expect(toggle(element).textContent).toBe('completed (1)');
        expect(noteEditorToNote(element, LABEL)).toBe('a\ncompleted\nb');
    });

    it('does not fold a note without a label line', () => {
        const element = editor('just a note');
        expect(applyCompletedFold(element, LABEL)).toBe(false);
        expect(element.innerHTML).toBe('just a note');
        expect(noteEditorToNote(element, LABEL)).toBe('just a note');
    });

    it('does not fold a label line that is formatted, not plain text', () => {
        const element = document.createElement('div');
        element.innerHTML = 'a<br><b>Completed</b><br>done';
        expect(applyCompletedFold(element, LABEL)).toBe(false);
        expect(
            element.querySelector('[data-note-completed-toggle]'),
        ).toBeNull();
    });

    it('shows a zero count when the label line has no tasks under it', () => {
        const element = editor('a\nCompleted');
        expect(applyCompletedFold(element, LABEL)).toBe(true);
        expect(toggle(element).textContent).toBe('Completed (0)');
        expect(
            element.querySelector('[data-note-completed-section]'),
        ).toBeNull();
        expect(noteEditorToNote(element, LABEL)).toBe('a\nCompleted');
    });

    it('does not count sub-task lines toward the count', () => {
        const element = editor('task\nCompleted\n  - sub ✓');
        applyCompletedFold(element, LABEL);
        expect(toggle(element).textContent).toBe('Completed (0)');
    });

    it('toggles the section, chevron and aria on click', () => {
        const element = editor('a\n\nCompleted\ndone');
        applyCompletedFold(element, LABEL);
        const button = toggle(element);
        const span = section(element);

        button.click();
        expect(span.classList.contains('hidden')).toBe(false);
        expect(button.getAttribute('aria-expanded')).toBe('true');
        expect(button.getAttribute('aria-label')).toContain('Hide');

        button.click();
        expect(span.classList.contains('hidden')).toBe(true);
        expect(button.getAttribute('aria-expanded')).toBe('false');
        expect(button.getAttribute('aria-label')).toContain('Show');
    });
});

describe('noteEditorToNote', () => {
    it('round-trips a plain note byte-for-byte, folded or not', () => {
        const note =
            'task one\n  - sub\n\nCompleted\ndone one\n  - done sub ✓\ndone two';
        const element = editor(note);
        applyCompletedFold(element, LABEL);
        expect(noteEditorToNote(element, LABEL)).toBe(note);
    });

    it('round-trips a rich note byte-for-byte', () => {
        const note = '<b>bold task</b><br><br>Completed<br><i>done</i>';
        const element = editor(note);
        applyCompletedFold(element, LABEL);
        expect(noteEditorToNote(element, LABEL)).toBe(note);
    });

    it('keeps the full text after the user expands the fold', () => {
        const note = 'a\n\nCompleted\ndone';
        const element = editor(note);
        applyCompletedFold(element, LABEL);
        toggle(element).click();
        expect(noteEditorToNote(element, LABEL)).toBe(note);
    });

    it('keeps the full text when the toggle was deleted', () => {
        const element = editor('a\n\nCompleted\ndone');
        applyCompletedFold(element, LABEL);
        toggle(element).remove();
        reconcileCompletedFold(element);
        expect(noteEditorToNote(element, LABEL)).toBe('a\n\ndone');
    });
});

describe('reconcileCompletedFold', () => {
    it('leaves an editor without a fold alone', () => {
        const element = editor('a\nb');
        reconcileCompletedFold(element);
        expect(element.innerHTML).toBe('a<br>b');
    });

    it('unwraps the section when the toggle is deleted', () => {
        const element = editor('a\n\nCompleted\ndone');
        applyCompletedFold(element, LABEL);
        toggle(element).remove();
        reconcileCompletedFold(element);
        expect(
            element.querySelector('[data-note-completed-section]'),
        ).toBeNull();
        expect(element.innerHTML).toBe('a<br><br><br>done');
    });

    it('keeps the section while the toggle still stands', () => {
        const element = editor('a\n\nCompleted\ndone');
        applyCompletedFold(element, LABEL);
        reconcileCompletedFold(element);
        expect(section(element).classList.contains('hidden')).toBe(true);
    });
});

describe('noteVisibleText', () => {
    it('cuts the note at the Completed line', () => {
        expect(noteVisibleText('a\nb\n\nCompleted\ndone')).toBe('a\nb');
    });

    it('returns the note when it has no Completed line', () => {
        expect(noteVisibleText('no section here')).toBe('no section here');
        expect(noteVisibleText('a\nb\nc')).toBe('a\nb\nc');
    });

    it('matches the label case-insensitively', () => {
        expect(noteVisibleText('a\ncompleted\ndone')).toBe('a');
    });

    it('is empty when the note is only its Completed section', () => {
        expect(noteVisibleText('Completed\ndone')).toBe('');
    });

    it('strips formatting, like the note shows it', () => {
        expect(noteVisibleText('<b>x</b><br>Completed<br>done')).toBe('x');
    });
});
