/**
 * A note's "Completed" section as a fold (F82).
 *
 * A note converted from a list (F24) ends with a "Completed" line and the
 * done tasks under it. Showing a note folds that section behind a
 * "Completed (n)" toggle (the planner's done-tasks fold, F29), collapsed by
 * default, so the note shows its open text first. The fold is display only:
 * the serializer (`noteEditorToNote`) restores the label line and inlines
 * the section, so the stored, exported and synced note is byte-for-byte the
 * full text whatever the fold is showing.
 */

import { t } from '@/lib/i18n';
import {
    htmlToPlainText,
    isRichNote,
    noteToPlainText,
    sanitizeNoteHtml,
} from './rich';

/**
 * The label line as a stored note holds it: `parsePlainTextList` reads it
 * case-insensitively, and English is the bundled language, so the note text
 * F24 writes is "Completed".
 */
const COMPLETED_LABEL = 'completed';

/** A sub-task line ("  - text") under its task: not a task of its own. */
const SUBTASK_LINE = /^\s+[-•*]\s+/;

const SVG_NS = 'http://www.w3.org/2000/svg';
const CHEVRON_RIGHT = 'm9 18 6-6-6-6';
const CHEVRON_DOWN = 'm6 9 6 6 6-6';

/** One line of the editor: its nodes, and the break that closes it. */
type Line = { nodes: Node[]; br: Element | null };

/**
 * The editor's top-level child nodes as lines: a line runs to the next
 * `<br>`, so every line but possibly the last is closed by a break.
 */
function topLevelLines(element: HTMLElement): Line[] {
    const lines: Line[] = [];
    let current: Node[] = [];
    for (const child of Array.from(element.childNodes)) {
        const isBreak =
            child.nodeType === Node.ELEMENT_NODE &&
            (child as Element).tagName.toUpperCase() === 'BR';
        if (isBreak) {
            lines.push({ nodes: current, br: child as Element });
            current = [];
        } else {
            current.push(child);
        }
    }
    lines.push({ nodes: current, br: null });
    return lines;
}

/** A line's text: text nodes verbatim, elements by their text. */
function lineText(nodes: Node[]): string {
    return nodes
        .map((node) =>
            node.nodeType === Node.TEXT_NODE
                ? (node.nodeValue ?? '')
                : node.nodeType === Node.ELEMENT_NODE
                  ? ((node as Element).textContent ?? '')
                  : '',
        )
        .join('');
}

/** The "Completed" label line: a single text node holding the label. */
function isLabelLine(nodes: Node[], label: string): boolean {
    return (
        nodes.length === 1 &&
        nodes[0].nodeType === Node.TEXT_NODE &&
        (nodes[0].nodeValue ?? '').trim().toLocaleLowerCase() ===
            label.toLocaleLowerCase()
    );
}

/**
 * The done tasks a section shows: the non-empty lines after the label that
 * are not sub-task lines (a sub-task stays counted under its task).
 */
function countCompleted(lines: Line[], labelIndex: number): number {
    let count = 0;
    for (const line of lines.slice(labelIndex + 1)) {
        const text = lineText(line.nodes);
        if (text.trim() !== '' && !SUBTASK_LINE.test(text)) {
            count += 1;
        }
    }
    return count;
}

/** Replaces an element by its children, in place. */
function unwrap(element: Element): void {
    const parent = element.parentNode;
    if (parent === null) {
        return;
    }
    while (element.firstChild !== null) {
        parent.insertBefore(element.firstChild, element);
    }
    parent.removeChild(element);
}

/**
 * Folds a note's "Completed" section (F82).
 *
 * Finds the first line that is a single text node equal to `label`
 * (case-insensitively, the "Completed" line F24 writes), replaces it with
 * a `contenteditable="false"` toggle — chevron + "label (n)", the F29 look,
 * collapsed by default — and wraps every node after the break that closes
 * the label line in a hidden `<span data-note-completed-section>`. `n`
 * counts the done tasks (non-empty lines that are not sub-tasks). Clicking
 * the toggle expands or folds the section.
 *
 * Returns whether a fold was applied (the note has no label line).
 */
export function applyCompletedFold(
    element: HTMLElement,
    label: string,
): boolean {
    const lines = topLevelLines(element);
    const labelIndex = lines.findIndex((line) =>
        isLabelLine(line.nodes, label),
    );
    if (labelIndex === -1) {
        return false;
    }

    const labelNode = lines[labelIndex].nodes[0];
    const original = (labelNode.nodeValue ?? '').trim();
    const count = countCompleted(lines, labelIndex);

    let section: HTMLElement | null = null;

    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('contenteditable', 'false');
    button.setAttribute('data-note-completed-toggle', '');
    button.dataset.label = original;
    button.className =
        'inline-flex cursor-pointer select-none items-center gap-1 rounded-md px-1 font-medium text-xs text-muted-foreground hover:bg-accent';

    const svg = document.createElementNS(SVG_NS, 'svg');
    for (const [name, value] of [
        ['width', '14'],
        ['height', '14'],
        ['viewBox', '0 0 24 24'],
        ['fill', 'none'],
        ['stroke', 'currentColor'],
        ['stroke-width', '2'],
        ['stroke-linecap', 'round'],
        ['stroke-linejoin', 'round'],
        ['class', 'shrink-0'],
    ]) {
        svg.setAttribute(name, value);
    }
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', CHEVRON_RIGHT);
    svg.appendChild(path);
    button.appendChild(svg);
    button.appendChild(document.createTextNode(`${original} (${count})`));

    const setExpanded = (expanded: boolean) => {
        button.setAttribute('aria-expanded', String(expanded));
        button.setAttribute(
            'aria-label',
            `${original} (${count}), ${
                expanded
                    ? t('planner.hideCompleted')
                    : t('planner.showCompleted')
            }`,
        );
        section?.classList.toggle('hidden', !expanded);
        path.setAttribute('d', expanded ? CHEVRON_DOWN : CHEVRON_RIGHT);
        svg.classList.toggle('rtl:rotate-180', !expanded);
    };

    button.addEventListener('click', () => {
        if (section === null) {
            return;
        }
        setExpanded(button.getAttribute('aria-expanded') !== 'true');
    });

    setExpanded(false);

    // Wrap the section: from the break that closes the label line to the
    // end, so the fold shows its content on the lines after the toggle.
    const br = lines[labelIndex].br;
    if (br !== null) {
        const span = document.createElement('span');
        span.setAttribute('data-note-completed-section', '');
        span.className = 'hidden';
        let node: Node | null = br;
        while (node !== null) {
            const next: Node | null = node.nextSibling;
            span.appendChild(node);
            node = next;
        }
        element.appendChild(span);
        section = span;
    }

    labelNode.parentNode?.replaceChild(button, labelNode);
    return true;
}

/**
 * The editor's content back to a stored note, fold-aware (F82, the
 * `editorToNote` replacement for folded notes): the toggle becomes its
 * label line and the section span its content, so the stored, exported and
 * synced text is byte-for-byte the full note whatever the fold is showing.
 */
export function noteEditorToNote(element: HTMLElement, label: string): string {
    const clone = element.cloneNode(true) as HTMLElement;
    const toggle = clone.querySelector<HTMLButtonElement>(
        '[data-note-completed-toggle]',
    );
    if (toggle !== null) {
        toggle.replaceWith(
            document.createTextNode(toggle.dataset.label ?? label),
        );
    }
    const section = clone.querySelector('[data-note-completed-section]');
    if (section !== null) {
        unwrap(section);
    }
    const html = sanitizeNoteHtml(clone.innerHTML);
    return isRichNote(html) ? html : htmlToPlainText(html);
}

/**
 * Keeps the fold and the note's text in step as the user edits (F82).
 *
 * The toggle is one non-editable unit, so deleting it removes the
 * "Completed" label line from the note: unwrap the section span then, or
 * the done tasks would stay hidden and leave the editor. Called on every
 * input before the content is serialized.
 */
export function reconcileCompletedFold(element: HTMLElement): void {
    const section = element.querySelector('[data-note-completed-section]');
    if (section === null) {
        return;
    }
    if (element.querySelector('[data-note-completed-toggle]') === null) {
        unwrap(section);
    }
}

/**
 * The note's text as the editor shows it (F82): without the "Completed"
 * section the fold hides, trailing blank lines dropped. For the desktop
 * card's hidden width measurer, so the card fits the visible lines, not the
 * folded ones.
 */
export function noteVisibleText(note: string): string {
    const lines = noteToPlainText(note).split('\n');
    const labelIndex = lines.findIndex(
        (line) => line.trim().toLocaleLowerCase() === COMPLETED_LABEL,
    );
    const visible = labelIndex === -1 ? lines : lines.slice(0, labelIndex);
    return visible.join('\n').replace(/\n+$/, '');
}
