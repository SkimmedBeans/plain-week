import { useDraggable, useDroppable } from '@dnd-kit/core';
import { Archive, ChevronUp, GripVertical, NotebookText } from 'lucide-react';
import { ArchivedListsDialog } from '@/components/planner/archived-lists';
import { ListNote } from '@/components/planner/list-note';
import { ListMenu } from '@/components/planner/list-menu';
import { useId, useState } from 'react';
import type { CSSProperties } from 'react';
import { TaskList } from '@/components/planner/task-list';
import {
    ListDialog,
    type ListCardIdentity,
} from '@/components/planner/list-dialog';
import {
    columnDroppableId,
    listDraggableId,
    usePlannerDnd,
} from '@/components/planner/planner-dnd';
import { Button } from '@/components/ui/button';
import { useIsBelowLg } from '@/hooks/use-mobile';
import { useMobileTaskMove } from '@/hooks/use-mobile-task-move';
import { useSomedayLists, useSomedayTasks } from '@/hooks/use-tasks';
import type { TaskColor } from '@/lib/db/types';
import { t } from '@/lib/i18n';
import {
    collapseKey,
    setListCollapsed,
    stripeColor,
} from '@/lib/planner/device-settings';
import { TASK_COLOR_STYLES } from '@/lib/planner/task-colors';
import { cn } from '@/lib/utils';

type Props = {
    paper?: boolean;
    /**
     * The list this column shows: Someday (column 0, no `id`) or a named
     * list (a row of the lists table).
     */
    list: { column: number; name: string; id?: string; color?: TaskColor };
    /** Monday of the shown week (the Someday tasks shown depend on it). */
    weekStart: Date;
    /** 'YYYY-MM-DD' of today. */
    today: string;
    onOpenTask: (taskId: string) => void;
    /**
     * The named list's index in the live order (every list, archived
     * included) — the index `moveListTo` writes against (drag reorder, F5).
     */
    index?: number;
    /** A named list can move one place earlier / later among the lists. */
    canMoveEarlier?: boolean;
    canMoveLater?: boolean;
    compactNoteRow?: boolean;
    measureTaskWidth?: boolean;
    onCloseNewNote?: () => void;
};

/** The insertion bar shown while a dragged list is over this column edge. */
function ListDropIndicator({
    edge,
}: {
    edge: 'start' | 'top' | 'end' | 'bottom';
}) {
    const before = edge === 'start' || edge === 'top';

    return (
        <div
            data-list-drop-indicator
            data-edge={edge}
            aria-hidden
            className={cn(
                'pointer-events-none absolute z-[11] rounded-full bg-primary',
                // Vertical bar in the horizontal (desktop) layout.
                'inset-y-0 w-0.5',
                before ? 'start-0' : 'end-0',
                // Horizontal bar in the stacked (phone) layout.
                'max-lg:inset-x-0 max-lg:inset-y-auto max-lg:h-0.5 max-lg:w-auto',
                before ? 'max-lg:top-0' : 'max-lg:bottom-0',
            )}
        />
    );
}

/**
 * One Someday column: the base list (column 0) or a named list, in the order
 * the week grid places them. Tasks move between Someday and any named list
 * like between days. The base header opens the dialog that creates a named
 * list; a named list's menu renames it or deletes it (deleting moves its
 * tasks to Someday, in one write). A named list's header is also its drag
 * handle: drag it over another column's edge to reorder the lists (F5).
 */
export function SomedaySection({
    paper = false,
    list,
    weekStart,
    today,
    onOpenTask,
    index = 0,
    canMoveEarlier = false,
    canMoveLater = false,
    compactNoteRow = false,
    measureTaskWidth = false,
    onCloseNewNote,
}: Props) {
    const titleId = useId();
    const instructionsId = useId();
    const tasks = useSomedayTasks(weekStart, today, list.column);
    const placement = { date: null, list: list.column } as const;
    const { activeListId, listIndicator } = usePlannerDnd();
    const isNamed = list.id !== undefined;
    // Narrowed once: property narrowing does not survive into closures.
    const namedListId = list.id;
    const color = list.color ?? 'none';
    const allLists = useSomedayLists();
    const fullList =
        list.id === undefined
            ? undefined
            : allLists?.find((item) => item.id === list.id);
    const isNote = typeof fullList?.note === 'string';
    // A note's header shows a notebook icon after its name. Task lists show
    // no count there (F44); collapsed chips keep theirs.
    const countBadge = isNote ? (
        <NotebookText
            aria-label={t('planner.isNote')}
            className="ms-2 size-4 shrink-0 text-muted-foreground"
        />
    ) : null;

    // A named list's header is the drag handle and its whole column the drop
    // target while a list is dragged; the base list never moves.
    const {
        attributes,
        listeners,
        setActivatorNodeRef,
        setNodeRef: setHandleRef,
    } = useDraggable({
        id: listDraggableId(list.id ?? ''),
        disabled: !isNamed,
        data: {
            type: 'listDrag',
            listId: list.id ?? '',
            name: list.name,
            index,
        },
    });
    const { setNodeRef: setColumnRef } = useDroppable({
        id: columnDroppableId(list.id ?? ''),
        disabled: !isNamed,
        data: {
            type: 'column',
            listId: list.id ?? '',
            name: list.name,
            index,
        },
    });
    // Move mode on phones (F87, F88): the header's ⋮ becomes the list's grip.
    const belowLg = useIsBelowLg();
    const { movingTasks } = useMobileTaskMove();
    const showGrip = belowLg && movingTasks && isNamed;
    const [archivedOpen, setArchivedOpen] = useState(false);
    const archivedCount =
        list.column === 0
            ? (allLists?.filter((item) => item.archived).length ?? 0)
            : 0;
    // The list card (F11): which list it is open on, null when closed.
    const [cardIdentity, setCardIdentity] = useState<ListCardIdentity | null>(
        null,
    );

    const listIndicatorEdge =
        listIndicator !== null && listIndicator.hit.listId === list.id
            ? listIndicator.edge
            : null;

    return (
        <section
            ref={isNamed ? setColumnRef : undefined}
            aria-labelledby={titleId}
            data-someday-list
            data-planner-jump={list.column === 0 ? 'someday' : undefined}
            tabIndex={list.column === 0 ? -1 : undefined}
            style={{ '--stripe': stripeColor(color) } as CSSProperties}
            className={cn(
                'relative flex min-h-0 min-w-0 flex-col max-lg:scroll-mt-32',
                paper &&
                    'rounded-lg border border-border bg-[color-mix(in_oklab,var(--stripe)_40%,var(--background))] p-3 lg:p-4',
                activeListId === list.id && 'opacity-60',
            )}
        >
            <h2
                ref={isNamed ? setHandleRef : undefined}
                {...listeners}
                className="flex cursor-grab items-center justify-between gap-2 border-b-2 border-foreground pb-3 text-lg leading-7 font-bold tracking-tight active:cursor-grabbing lg:text-xl"
            >
                {isNamed && namedListId !== undefined ? (
                    // The name opens the list card (F6); it is not a
                    // drag-stop: a click opens, a 5px move starts the drag.
                    <Button
                        type="button"
                        variant="ghost"
                        data-list-card-target={`named:${namedListId}`}
                        aria-label={list.name}
                        onClick={() =>
                            setCardIdentity({ kind: 'named', id: namedListId })
                        }
                        className="h-auto min-w-0 flex-1 justify-start gap-0 self-stretch rounded-none border-0 px-0 py-0 text-lg leading-7 font-bold tracking-tight text-inherit hover:bg-transparent hover:text-inherit active:not-aria-[haspopup]:translate-y-0 lg:text-xl dark:hover:bg-transparent"
                    >
                        <span
                            id={titleId}
                            className={cn(
                                'min-w-0 truncate',
                                color !== 'none' && 'rounded-full px-2.5',
                                TASK_COLOR_STYLES[color].pill,
                            )}
                        >
                            {list.name}
                        </span>
                        {countBadge}
                    </Button>
                ) : (
                    // The base Someday name opens its list card (F11); the
                    // "+" new-list button stays on the header only.
                    <Button
                        type="button"
                        variant="ghost"
                        data-list-card-target="someday"
                        aria-label={list.name}
                        onClick={() => setCardIdentity({ kind: 'someday' })}
                        className="h-auto min-w-0 flex-1 justify-start gap-0 self-stretch rounded-none border-0 px-0 py-0 text-lg leading-7 font-bold tracking-tight text-inherit hover:bg-transparent hover:text-inherit active:not-aria-[haspopup]:translate-y-0 lg:text-xl dark:hover:bg-transparent"
                    >
                        <span id={titleId} className="truncate">
                            {list.name}
                        </span>
                        {countBadge}
                    </Button>
                )}
                <span className="flex shrink-0 items-center gap-1">
                    {!compactNoteRow && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="text-muted-foreground"
                            aria-label={t('planner.collapseList', {
                                name: list.name,
                            })}
                            onClick={() =>
                                setListCollapsed(collapseKey(list), true)
                            }
                        >
                            <ChevronUp />
                        </Button>
                    )}
                    {list.column === 0 && archivedCount > 0 && (
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            className="text-muted-foreground"
                            aria-label={t('planner.archivedListsCount', {
                                count: archivedCount,
                            })}
                            onClick={() => setArchivedOpen(true)}
                        >
                            <Archive />
                        </Button>
                    )}
                    {list.column === 0 ? null : (
                        <>
                            <Button
                                ref={setActivatorNodeRef}
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                {...attributes}
                                aria-label={t('planner.moveList', {
                                    text: list.name,
                                })}
                                aria-describedby={instructionsId}
                                className="sr-only shrink-0 rounded-full hover:bg-transparent focus-visible:not-sr-only"
                            >
                                <GripVertical className="size-5" />
                            </Button>
                            <ListMenu
                                list={list}
                                fullList={fullList}
                                tasks={tasks}
                                canMoveEarlier={canMoveEarlier}
                                canMoveLater={canMoveLater}
                                triggerClassName="text-muted-foreground"
                                showGrip={showGrip}
                                onGripMouseDown={(event) =>
                                    listeners?.onMouseDown?.(event)
                                }
                                onGripTouchStart={(event) =>
                                    listeners?.onTouchStart?.(event)
                                }
                            />
                        </>
                    )}
                </span>
            </h2>
            {isNamed && (
                <span id={instructionsId} className="sr-only">
                    {t('planner.listDragInstructions')}
                </span>
            )}
            {isNote && fullList !== undefined ? (
                compactNoteRow ? null : (
                    <ListNote list={fullList} measureWidth />
                )
            ) : (
                <>
                    {measureTaskWidth && (
                        <span
                            data-list-width
                            aria-hidden="true"
                            className="invisible hidden h-0 overflow-hidden ps-1.5 pe-16 text-sm whitespace-pre"
                        >
                            {tasks
                                ?.filter((task) => !task.done)
                                .map((task) => task.text)
                                .join('\n')}
                        </span>
                    )}
                    <TaskList
                        placement={placement}
                        name={list.name}
                        tasks={tasks}
                        newTaskLabel={`New ${list.name} task`}
                        paper={paper}
                        foldCompleted={isNamed}
                        onOpenTask={onOpenTask}
                    />
                </>
            )}
            {listIndicatorEdge !== null && (
                <ListDropIndicator edge={listIndicatorEdge} />
            )}
            {list.column === 0 && (
                <ArchivedListsDialog
                    open={archivedOpen}
                    onOpenChange={setArchivedOpen}
                    weekStart={weekStart}
                    today={today}
                    onOpenTask={onOpenTask}
                />
            )}
            <ListDialog
                identity={
                    onCloseNewNote && namedListId !== undefined
                        ? { kind: 'named', id: namedListId }
                        : cardIdentity
                }
                focusNoteOnOpen={onCloseNewNote !== undefined}
                showNoteMenu={compactNoteRow}
                weekStart={weekStart}
                placement={placement}
                tasks={tasks}
                newTaskLabel={`New ${list.name} task`}
                onOpenTask={onOpenTask}
                onClose={onCloseNewNote ?? (() => setCardIdentity(null))}
            />
        </section>
    );
}
