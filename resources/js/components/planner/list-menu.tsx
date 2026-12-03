import { AlertDialog, Dialog } from '@/components/back-closable-dialog';
import { EllipsisVertical, GripVertical } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent, MouseEventHandler, TouchEventHandler } from 'react';
import { TaskColorSwatch } from '@/components/planner/task-color-swatch';
import { Button } from '@/components/ui/button';
import {
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuPortal,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import {
    deleteList,
    moveList,
    renameList,
    setListArchived,
    setListColor,
    LIST_NAME_MAX,
} from '@/lib/db/lists';
import type { PlannerTask } from '@/lib/recurrence/expand';
import { TASK_COLORS, type TaskColor } from '@/lib/db/types';
import type { SomedayList } from '@/lib/db/types';
import { toastWithUndo } from '@/lib/planner/undo';
import { isTaskColor, TASK_COLOR_STYLES } from '@/lib/planner/task-colors';
import { requestAddPicture } from '@/lib/notes/picture-requests';
import { listToNoteWithUndo, noteToTasks } from '@/lib/planner/note-actions';
import { copyListTasks, copyWithToast } from '@/lib/planner/clipboard';
import { noteToPlainText } from '@/lib/notes/rich';
import { t } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

type Props = {
    /**
     * The named list this menu belongs to (a column with an `id`): the
     * expanded list's header or its collapsed chip (F77).
     */
    list: { column: number; name: string; id?: string; color?: TaskColor };
    /** The named list's live row, once loaded. */
    fullList?: SomedayList;
    /** The list's tasks (for "Copy all tasks"). */
    tasks?: PlannerTask[];
    /** A named list can move one place earlier / later among the lists. */
    canMoveEarlier?: boolean;
    canMoveLater?: boolean;
    /** Extra classes for the trigger (the chip's round button). */
    triggerClassName?: string;
    /**
     * Move mode on phones (F87, F88): the trigger shows a grip and a press
     * that moves drags the list (these start the list's drag); a tap still
     * opens the menu.
     */
    showGrip?: boolean;
    onGripMouseDown?: MouseEventHandler<HTMLButtonElement>;
    onGripTouchStart?: TouchEventHandler<HTMLButtonElement>;
};

/**
 * The named list's options menu (F77): the one menu a list has, with the
 * same items whether the list is expanded (in its column header) or
 * collapsed (in its chip). Move up/down moves among the visible lists of
 * the same kind (`visibleOnly`); rename, color, pictures, conversion,
 * copy, archive and delete all go through the usual list writes.
 */
export function ListMenu({
    list,
    fullList,
    tasks,
    canMoveEarlier = false,
    canMoveLater = false,
    triggerClassName,
    showGrip = false,
    onGripMouseDown,
    onGripTouchStart,
}: Props) {
    const [menuOpen, setMenuOpen] = useState(false);
    // Narrowed once: property narrowing does not survive into closures.
    const namedListId = list.id;
    const color = list.color ?? 'none';
    const isNote = typeof fullList?.note === 'string';
    const [renameOpen, setRenameOpen] = useState(false);
    const [renameName, setRenameName] = useState('');
    const [deleteOpen, setDeleteOpen] = useState(false);

    const archive = () => {
        if (list.id === undefined) {
            return;
        }
        const id = list.id;

        void setListArchived(id, true).then(
            (updated) => {
                if (updated === null) {
                    toast.error(
                        t(
                            isNote
                                ? 'planner.noteArchiveFailed'
                                : 'planner.listArchiveFailed',
                        ),
                    );

                    return;
                }
                toastWithUndo(
                    t(
                        isNote
                            ? 'planner.noteArchived'
                            : 'planner.listArchived',
                        { name: list.name },
                    ),
                    () => void setListArchived(id, false),
                );
            },
            () =>
                toast.error(
                    t(
                        isNote
                            ? 'planner.noteArchiveFailed'
                            : 'planner.listArchiveFailed',
                    ),
                ),
        );
    };

    const move = (direction: -1 | 1) => {
        if (list.id === undefined) {
            return;
        }

        void moveList(list.id, direction, { visibleOnly: true }).catch(() =>
            toast.error(t('planner.moveListFailed')),
        );
    };

    const submitRename = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (list.id === undefined || renameName.trim() === '') {
            return;
        }

        void renameList(list.id, renameName).then((updated) => {
            if (updated !== null) {
                setRenameOpen(false);
            } else {
                toast.error(t('planner.renameFailed'));
            }
        });
    };

    const confirmDelete = () => {
        if (list.id === undefined) {
            return;
        }

        void deleteList(list.id).then((deleted) => {
            if (deleted === null) {
                toast.error(t('planner.listDeleteFailed'));
            }
        });
    };

    return (
        <>
            <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
                <DropdownMenuTrigger
                    asChild
                    onPointerDown={(event) => {
                        // In move mode a press may be a drag: open on the
                        // click instead, so the drag sensor can claim it.
                        if (showGrip) {
                            if (event.pointerType === 'mouse') {
                                onGripMouseDown?.(event);
                            }
                            event.preventDefault();
                        }
                    }}
                >
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        data-list-grip={showGrip || undefined}
                        onClick={
                            showGrip ? () => setMenuOpen(!menuOpen) : undefined
                        }
                        onTouchStart={(event) => {
                            if (showGrip) {
                                event.stopPropagation();
                                onGripTouchStart?.(event);
                            }
                        }}
                        className={cn(
                            triggerClassName,
                            // The browser must not take the press for a
                            // scroll, or the drag never starts on a phone.
                            showGrip && 'cursor-grab touch-none',
                        )}
                        aria-label={
                            isNote
                                ? t('planner.noteOptions', { name: list.name })
                                : t('planner.listOptions', { name: list.name })
                        }
                    >
                        {showGrip ? <GripVertical /> : <EllipsisVertical />}
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem
                        onClick={() => {
                            setRenameName(list.name);
                            setRenameOpen(true);
                        }}
                    >
                        {t('planner.renameAction')}
                    </DropdownMenuItem>
                    {namedListId !== undefined && (
                        <DropdownMenuSub>
                            <DropdownMenuSubTrigger>
                                {t('planner.listTitleColor')}
                            </DropdownMenuSubTrigger>
                            <DropdownMenuPortal>
                                <DropdownMenuSubContent>
                                    <DropdownMenuRadioGroup
                                        aria-label={t('planner.listTitleColor')}
                                        value={color}
                                        onValueChange={(value) => {
                                            if (
                                                isTaskColor(value) &&
                                                value !== color
                                            ) {
                                                void setListColor(
                                                    namedListId,
                                                    value,
                                                ).catch(() =>
                                                    toast.error(
                                                        t(
                                                            'planner.listColorFailed',
                                                        ),
                                                    ),
                                                );
                                            }
                                        }}
                                    >
                                        {TASK_COLORS.map((option) => (
                                            <DropdownMenuRadioItem
                                                key={option}
                                                value={option}
                                            >
                                                <TaskColorSwatch
                                                    color={option}
                                                    checked={false}
                                                />
                                                {
                                                    TASK_COLOR_STYLES[option]
                                                        .label
                                                }
                                            </DropdownMenuRadioItem>
                                        ))}
                                    </DropdownMenuRadioGroup>
                                </DropdownMenuSubContent>
                            </DropdownMenuPortal>
                        </DropdownMenuSub>
                    )}
                    {isNote && fullList !== undefined && (
                        <DropdownMenuItem
                            onClick={() => requestAddPicture(fullList.id)}
                        >
                            {t('planner.addPicture')}
                        </DropdownMenuItem>
                    )}
                    {fullList !== undefined && (
                        <DropdownMenuItem
                            onClick={() =>
                                void (isNote
                                    ? noteToTasks(fullList)
                                    : listToNoteWithUndo(fullList))
                            }
                        >
                            {isNote
                                ? t('planner.convertToTasks')
                                : t('planner.convertToNote')}
                        </DropdownMenuItem>
                    )}
                    <DropdownMenuItem
                        onClick={() =>
                            void (isNote && fullList
                                ? copyWithToast(
                                      noteToPlainText(fullList.note ?? ''),
                                      t('planner.noteCopied'),
                                  )
                                : copyListTasks(tasks ?? []))
                        }
                    >
                        {t(
                            isNote
                                ? 'planner.copyNoteText'
                                : 'planner.copyAllTasks',
                        )}
                    </DropdownMenuItem>
                    {/* Lists run left to right on desktop and top
                    to bottom on phones. */}
                    <DropdownMenuItem
                        disabled={!canMoveEarlier}
                        onClick={() => move(-1)}
                    >
                        <span className="max-lg:hidden">
                            {t('planner.moveListLeft')}
                        </span>
                        <span className="lg:hidden">
                            {t('planner.moveListUp')}
                        </span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        disabled={!canMoveLater}
                        onClick={() => move(1)}
                    >
                        <span className="max-lg:hidden">
                            {t('planner.moveListRight')}
                        </span>
                        <span className="lg:hidden">
                            {t('planner.moveListDown')}
                        </span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={archive}>
                        {t(
                            isNote
                                ? 'planner.archiveNote'
                                : 'planner.archiveList',
                        )}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        variant="destructive"
                        onClick={() => setDeleteOpen(true)}
                    >
                        {isNote
                            ? t('planner.deleteNote')
                            : t('planner.deleteList')}
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
            <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {t('planner.renameListTitle')}
                        </DialogTitle>
                        <DialogDescription>
                            {t('planner.renameListDescription')}
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitRename} className="space-y-4">
                        <Input
                            autoFocus
                            value={renameName}
                            maxLength={LIST_NAME_MAX}
                            aria-label={t('planner.newListName')}
                            onChange={(event) =>
                                setRenameName(event.target.value)
                            }
                        />
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={() => setRenameOpen(false)}
                            >
                                {t('common.cancel')}
                            </Button>
                            <Button
                                type="submit"
                                disabled={renameName.trim() === ''}
                            >
                                {t('planner.renameAction')}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
            <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            {t('planner.deleteListTitle', {
                                name: list.name,
                            })}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {isNote
                                ? t('planner.deleteNoteDescription')
                                : t('planner.deleteListDescription')}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>
                            {t('common.cancel')}
                        </AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDelete}>
                            {t('common.delete')}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
