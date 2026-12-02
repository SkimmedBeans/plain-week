import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ClipboardEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { NOTE_MAX, setListNote } from '@/lib/db/lists';
import type { SomedayList } from '@/lib/db/types';
import { t } from '@/lib/i18n';
import {
    NoteImagesFullError,
    addNoteImage,
    loadNoteImage,
    removeNoteImage,
    uploadPendingImages,
    watchImageUploads,
} from '@/lib/notes/images';
import { onAddPictureRequest } from '@/lib/notes/picture-requests';
import {
    applyCompletedFold,
    noteEditorToNote,
    noteVisibleText,
    reconcileCompletedFold,
} from '@/lib/notes/completed-fold';
import { noteToNoteHtml, sanitizeNoteHtml } from '@/lib/notes/rich';
import { cn } from '@/lib/utils';

/** How long typing pauses before the note is saved. */
const SAVE_DELAY_MS = 400;

/**
 * A named list converted to a note (F24): free text in place of tasks,
 * written to the local database as you type (after a short pause, and when
 * the field is left). A change synced from another device shows while the
 * field is not being edited.
 *
 * The editor keeps pasted formatting (F80): bold, italic, underline,
 * strikethrough and lists. A note without any of that is stored as plain
 * text, so existing notes stay byte-for-byte what they were.
 *
 * A note's "Completed" section (F24) is folded behind a "Completed (n)"
 * toggle, collapsed by default (F82): display only, the stored note keeps
 * every line.
 */
export function ListNote({
    list,
    className,
    measureWidth = false,
}: {
    list: SomedayList;
    className?: string;
    measureWidth?: boolean;
}) {
    const field = useRef<HTMLDivElement>(null);
    const started = useRef(false);
    const timer = useRef<number | undefined>(undefined);
    const draft = useRef<{ text: string } | null>(null);
    const writing = useRef<{ text: string } | null>(null);
    const [saveFailed, setSaveFailed] = useState(false);
    const note = list.note ?? '';
    const label = t('planner.completedSection');

    // Re-paints the stored note with the Completed fold applied (F82), so
    // the note opens with its done tasks folded, collapsed by default.
    const renderNote = (element: HTMLDivElement) => {
        element.innerHTML = noteToNoteHtml(note);
        applyCompletedFold(element, label);
    };

    const addPictures = async (files: File[]) => {
        for (const file of files) {
            try {
                await addNoteImage(list, file);
            } catch (error) {
                if (error instanceof NoteImagesFullError) {
                    toast.error(t('planner.picturesFull'));
                    break;
                }
                toast.error(t('planner.pictureFailed'));
            }
        }
    };

    const save = () => {
        window.clearTimeout(timer.current);
        timer.current = undefined;
        const pending = draft.current;
        if (pending === null || writing.current === pending) {
            return;
        }

        writing.current = pending;
        void setListNote(list.id, pending.text)
            .then((updated) => {
                if (updated === null) {
                    throw new Error('Note is unavailable');
                }
                if (draft.current === pending) {
                    draft.current = null;
                    setSaveFailed(false);
                }
            })
            .catch(() => {
                if (draft.current === pending) {
                    setSaveFailed(true);
                    toast.error(t('planner.noteSaveFailed'));
                }
            })
            .finally(() => {
                if (writing.current === pending) {
                    writing.current = null;
                }
            });
    };

    // Saves what is typed when the note goes away mid-pause.
    const saveRef = useRef(save);
    useEffect(() => {
        saveRef.current = save;
    });
    useEffect(() => {
        const saveWhenHidden = () => {
            if (document.visibilityState === 'hidden') {
                saveRef.current();
            }
        };
        document.addEventListener('visibilitychange', saveWhenHidden);
        return () => {
            document.removeEventListener('visibilitychange', saveWhenHidden);
            saveRef.current();
        };
    }, []);

    // First paint: show the stored note (plain text or rich, F80). While
    // not editing, a change from another device shows instead.
    useEffect(() => {
        const element = field.current;
        if (!element) {
            return;
        }
        if (!started.current) {
            started.current = true;
            renderNote(element);
            return;
        }
        if (
            document.activeElement !== element &&
            draft.current === null &&
            noteEditorToNote(element, label) !== note
        ) {
            renderNote(element);
        }
    }, [note]);

    useEffect(() => {
        watchImageUploads();
        void uploadPendingImages();
    }, []);

    // Pasted content lands at the caret as sanitized nodes (F80).
    const insertAtCaret = (content: HTMLElement) => {
        const element = field.current;
        if (!element) {
            return;
        }
        element.focus();
        const selection = window.getSelection();
        let range: Range;
        if (
            selection &&
            selection.rangeCount > 0 &&
            element.contains(selection.anchorNode)
        ) {
            range = selection.getRangeAt(0).cloneRange();
        } else {
            range = document.createRange();
            range.selectNodeContents(element);
            range.collapse(false);
        }
        range.deleteContents();
        let last: Node | null = null;
        while (content.firstChild) {
            const node = content.firstChild;
            content.removeChild(node);
            last = node;
            range.insertNode(node);
        }
        if (last) {
            range.setStartAfter(last);
            range.setEndAfter(last);
            selection?.removeAllRanges();
            selection?.addRange(range);
        }
    };

    // Every content change: store plain text or sanitized HTML (F80),
    // keeping the stored note within its bound (the old Textarea's
    // maxLength did this for plain text).
    const handleInput = () => {
        const element = field.current;
        if (!element) {
            return;
        }
        reconcileCompletedFold(element);
        const text = noteEditorToNote(element, label);
        if (text.length > NOTE_MAX) {
            renderNote(element);
            draft.current = null;
            window.clearTimeout(timer.current);
            timer.current = undefined;
            return;
        }
        draft.current = { text };
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(save, SAVE_DELAY_MS);
    };

    const handlePaste = (event: ClipboardEvent<HTMLDivElement>) => {
        const clipboard = event.clipboardData;
        if (!clipboard) {
            return;
        }
        const images = Array.from(clipboard.files).filter((file) =>
            file.type.startsWith('image/'),
        );
        if (images.length > 0) {
            event.preventDefault();
            void addPictures(images);
            return;
        }
        const html = clipboard.getData('text/html');
        const text = clipboard.getData('text/plain');
        if (html === '' && text === '') {
            return;
        }
        event.preventDefault();
        const container = document.createElement('div');
        if (html !== '') {
            container.innerHTML = sanitizeNoteHtml(html);
        } else {
            text.split(/\r?\n/).forEach((line, index) => {
                if (index > 0) {
                    container.appendChild(document.createElement('br'));
                }
                if (line !== '') {
                    container.appendChild(document.createTextNode(line));
                }
            });
        }
        insertAtCaret(container);
        handleInput();
    };

    return (
        <div
            className={cn(
                'flex flex-col gap-2 lg:min-h-0 lg:flex-1 lg:overflow-y-auto',
                className,
            )}
        >
            <div className={measureWidth ? 'grid min-w-0' : 'contents'}>
                {measureWidth && (
                    // The hidden text shares the editor's grid cell, so the
                    // card's intrinsic width follows the note's longest line.
                    // It holds the visible lines only (F82): the Completed
                    // section is folded, so its lines must not widen the card.
                    <span
                        data-note-width
                        aria-hidden="true"
                        className="invisible col-start-1 row-start-1 hidden h-0 overflow-hidden px-1.5 text-sm whitespace-pre"
                    >
                        {noteVisibleText(note)}
                    </span>
                )}
                <div
                    ref={field}
                    data-list-note
                    contentEditable
                    role="textbox"
                    aria-multiline="true"
                    aria-label={t('planner.noteLabel', { name: list.name })}
                    data-placeholder={t('planner.notePlaceholder')}
                    tabIndex={0}
                    onBlur={save}
                    onInput={handleInput}
                    onPaste={handlePaste}
                    className={cn(
                        'col-start-1 row-start-1 min-h-40 min-w-0 shrink-0 overflow-hidden px-1.5 py-2 leading-6 wrap-anywhere outline-none empty:before:text-muted-foreground empty:before:content-[attr(data-placeholder)] lg:text-sm',
                        measureWidth && 'lg:min-h-12',
                        !measureWidth && 'lg:min-h-80',
                    )}
                />
            </div>
            {saveFailed && (
                <div className="flex items-center gap-2 text-sm">
                    <span role="status">{t('planner.noteSaveFailed')}</span>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={save}
                    >
                        {t('planner.retryNoteSave')}
                    </Button>
                </div>
            )}
            <NotePictures list={list} onAdd={addPictures} />
        </div>
    );
}

/**
 * A note's pictures (F25), each from this device's copy (fetched from the
 * server the first time when it was added elsewhere), with a button that
 * adds one from the camera or files and one per picture that removes it.
 */
function NotePictures({
    list,
    onAdd,
}: {
    list: SomedayList;
    onAdd: (files: File[]) => Promise<void>;
}) {
    const input = useRef<HTMLInputElement>(null);
    const images = list.images ?? [];

    // "Add picture" in the note's ⋮ menu opens this note's picker (F34).
    useEffect(
        () => onAddPictureRequest(list.id, () => input.current?.click()),
        [list.id],
    );

    return (
        <div data-note-pictures className="flex flex-col gap-2 px-1.5">
            {images.map((id, index) => (
                <NotePicture
                    key={id}
                    id={id}
                    label={t('planner.notePicture', {
                        index: index + 1,
                        name: list.name,
                    })}
                    onRemove={() =>
                        void removeNoteImage(list, id).catch(() =>
                            toast.error(t('planner.noteSaveFailed')),
                        )
                    }
                />
            ))}
            <input
                ref={input}
                type="file"
                accept="image/*"
                hidden
                data-note-picture-input
                onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = '';
                    if (file) {
                        void onAdd([file]);
                    }
                }}
            />
        </div>
    );
}

function NotePicture({
    id,
    label,
    onRemove,
}: {
    id: string;
    label: string;
    onRemove: () => void;
}) {
    const [url, setUrl] = useState<string | null | undefined>(undefined);

    useEffect(() => {
        let current = true;
        let objectUrl: string | null = null;

        void loadNoteImage(id).then((blob) => {
            if (!current) {
                return;
            }
            objectUrl = blob ? URL.createObjectURL(blob) : null;
            setUrl(objectUrl);
        });

        return () => {
            current = false;
            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [id]);

    return (
        <figure className="relative">
            {url ? (
                <img
                    src={url}
                    alt={label}
                    data-note-picture
                    className="w-full rounded-md object-contain"
                />
            ) : (
                <div className="flex min-h-24 items-center justify-center rounded-md bg-muted px-3 py-4 text-center text-xs text-muted-foreground">
                    {url === null ? t('planner.pictureUnavailable') : null}
                </div>
            )}
            <Button
                type="button"
                variant="secondary"
                size="icon-sm"
                aria-label={`${t('planner.removePicture')}: ${label}`}
                onClick={onRemove}
                className="absolute end-1.5 top-1.5 rounded-full opacity-80"
            >
                <X />
            </Button>
        </figure>
    );
}
