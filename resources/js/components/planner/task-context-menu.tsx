import { CircleCheck } from 'lucide-react';
import { weekEntrySource } from '@/lib/db/week-slots';
import {
    ArrowDownToLine,
    CalendarCheck,
    CalendarDays,
    ClipboardCopy,
    Copy,
    EllipsisVertical,
    ListPlus,
    ListTree,
    Tag,
    Trash2,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type {
    ComponentType,
    KeyboardEvent,
    MouseEventHandler,
    ReactElement,
    ReactNode,
    TouchEventHandler,
} from 'react';
import { ShortcutHint } from '@/components/planner/shortcut-hint';
import { TaskColorSwatch } from '@/components/planner/task-color-swatch';
import { Button } from '@/components/ui/button';
import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuRadioGroup,
    ContextMenuRadioItem,
    ContextMenuSeparator,
    ContextMenuShortcut,
    ContextMenuSub,
    ContextMenuSubContent,
    ContextMenuSubTrigger,
    ContextMenuTrigger,
} from '@/components/ui/context-menu';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useIsBelowLg } from '@/hooks/use-mobile';
import { useMenuShortcuts } from '@/hooks/use-menu-shortcuts';
import { useMobileTaskMove } from '@/hooks/use-mobile-task-move';
import { useSomedayLists } from '@/hooks/use-tasks';
import { useTaskColorName } from '@/hooks/use-task-labels';
import { t } from '@/lib/i18n';
import { TASK_COLORS } from '@/lib/db/types';
import type { Task, TaskColor } from '@/lib/db/types';
import type { ShortcutId } from '@/lib/planner/shortcuts';
import { isTaskColor } from '@/lib/planner/task-colors';
import { cn } from '@/lib/utils';

export type TaskContextMenuActions = {
    /** Opens the task details card. */
    onOpenCard: () => void;
    onToggleDone?: () => void;
    /** Copies the task's text to the clipboard (F22). */
    onCopyText: () => void;
    onColorChange: (color: TaskColor) => void;
    /** Moves the task to today (menu only; no key is free for it). */
    onMoveToToday: () => void;
    /** Opens a date picker; picking a day moves the task there. */
    onPickDate: () => void;
    /** Not offered for a task that is already in Someday. */
    onMoveToSomeday: () => void;
    onDuplicate: () => void;
    onDelete: () => void;
    /**
     * Moves the task to a Someday list (F30): 0 is Someday, a number above a
     * named list's column. Offered for every list but the task's own.
     */
    onMoveToList: (column: number, name: string) => void;
};

type Props = TaskContextMenuActions & {
    task: Task;
    /** The task's row: a DOM element that takes a ref and event handlers. */
    children: ReactElement;
};

type ItemProps = {
    onSelect?: () => void;
    variant?: 'default' | 'destructive';
    'data-shortcut'?: ShortcutId;
    children: ReactNode;
};

/**
 * The shadcn parts the task menu's items are built from: the context menu's
 * (right click) or the dropdown menu's (the row's "more" button). Both are
 * Radix menus, but each only accepts its own items.
 */
type MenuParts = {
    RadioGroup: ComponentType<{
        'aria-label': string;
        value: string;
        onValueChange: (value: string) => void;
        className?: string;
        children: ReactNode;
    }>;
    RadioItem: ComponentType<{
        value: string;
        'aria-label': string;
        className?: string;
        children: ReactNode;
    }>;
    Item: ComponentType<ItemProps>;
    Separator: ComponentType;
    Shortcut: ComponentType<{ children: ReactNode }>;
    Sub: ComponentType<{ children: ReactNode }>;
    SubTrigger: ComponentType<{ children: ReactNode }>;
    SubContent: ComponentType<{ children: ReactNode }>;
};

const CONTEXT_MENU_PARTS: MenuParts = {
    RadioGroup: ContextMenuRadioGroup,
    RadioItem: ContextMenuRadioItem,
    Item: ContextMenuItem,
    Separator: ContextMenuSeparator,
    Shortcut: ContextMenuShortcut,
    Sub: ContextMenuSub,
    SubTrigger: ContextMenuSubTrigger,
    SubContent: ContextMenuSubContent,
};

const DROPDOWN_MENU_PARTS: MenuParts = {
    RadioGroup: DropdownMenuRadioGroup,
    RadioItem: DropdownMenuRadioItem,
    Item: DropdownMenuItem,
    Separator: DropdownMenuSeparator,
    Shortcut: DropdownMenuShortcut,
    Sub: DropdownMenuSub,
    SubTrigger: DropdownMenuSubTrigger,
    SubContent: DropdownMenuSubContent,
};

/**
 * The menu's items that have a planner shortcut. `task.nextDay` (>) and
 * `task.nextWeek` (w) moved to the keyboard only: the menu offers "Today"
 * and "Pick a date" instead, and those have no keys.
 */
const MENU_SHORTCUTS: ShortcutId[] = [
    'task.someday',
    'task.duplicate',
    'task.delete',
];

/**
 * Opens the context menu of the trigger containing `element` at a point, with
 * the same `contextmenu` event a right click sends.
 */
export function openContextMenuAt(
    element: Element,
    x: number,
    y: number,
): void {
    element.dispatchEvent(
        new MouseEvent('contextmenu', {
            bubbles: true,
            cancelable: true,
            clientX: x,
            clientY: y,
        }),
    );
}

/**
 * Opens the context menu from the keyboard (Shift+F10 or the context menu
 * key) on a focused element inside the row, anchored to the row's start.
 * Browsers do not agree on whether, and where, they fire `contextmenu` for
 * those keys, so the event is dispatched here instead.
 */
function openFromKeyboard(event: KeyboardEvent<HTMLElement>): void {
    const isMenuKey =
        event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey);

    if (!isMenuKey) {
        return;
    }

    event.preventDefault();
    const row = event.currentTarget;
    const rect = row.getBoundingClientRect();
    const isRtl = getComputedStyle(row).direction === 'rtl';

    openContextMenuAt(row, isRtl ? rect.right : rect.left, rect.bottom);
}

/**
 * The task menu's items, the same in the context menu and the "more" button's
 * dropdown: a Labels submenu with nine color swatches in two rows (like the
 * dialog's color picker; each named after its label, in a tooltip), Add
 * sub-tasks (opens the task card) and Copy text, the quick moves, Duplicate
 * and Delete. Each item shows its key before its icon; the key's slot stays
 * (empty on touch devices) so the icon keeps its place at the end.
 */
function TaskMenuItems({
    task,
    parts: {
        RadioGroup,
        RadioItem,
        Item,
        Separator,
        Shortcut,
        Sub,
        SubTrigger,
        SubContent,
    },
    onOpenCard,
    onToggleDone,
    onCopyText,
    onColorChange,
    onMoveToToday,
    onPickDate,
    onMoveToSomeday,
    onDuplicate,
    onDelete,
    onMoveToList,
}: TaskContextMenuActions & { task: Task; parts: MenuParts }) {
    // Every Someday list but the task's own, shown named lists only (not
    // archived, not notes): the way to a list that is not on screen (F30).
    const lists = useSomedayLists();
    const targets = [
        { column: 0, name: t('planner.someday') },
        ...(lists ?? []).filter(
            (list) => !list.archived && typeof list.note !== 'string',
        ),
    ].filter(
        (list) =>
            task.date !== null || (task.someday_column ?? 0) !== list.column,
    );
    const colorName = useTaskColorName();
    const hint = (action: ShortcutId) => (
        <Shortcut>
            <ShortcutHint action={action} />
        </Shortcut>
    );

    return (
        <>
            <Item onSelect={onOpenCard}>
                {t('planner.taskDetails')}
                <Shortcut>{null}</Shortcut>
                <ListPlus />
            </Item>
            {onToggleDone && (
                <Item onSelect={onToggleDone}>
                    {t(task.done ? 'planner.markNotDone' : 'planner.markDone')}
                    <Shortcut>{null}</Shortcut>
                    <CircleCheck />
                </Item>
            )}
            <Separator />
            <Sub>
                <SubTrigger>
                    <Tag />
                    {t('planner.labels')}
                </SubTrigger>
                <SubContent>
                    <RadioGroup
                        aria-label={t('planner.taskColor')}
                        value={task.color}
                        onValueChange={(value) => {
                            if (isTaskColor(value)) {
                                onColorChange(value);
                            }
                        }}
                        className="grid grid-cols-5 justify-items-center gap-1 px-1 pb-1"
                    >
                        {TASK_COLORS.map((color) => (
                            <RadioItem
                                key={color}
                                value={color}
                                aria-label={colorName(color)}
                                // The swatch carries the check: hide the item's own
                                // indicator (its first child).
                                className="size-8 justify-center rounded-full p-0 *:first:hidden"
                            >
                                <TaskColorSwatch
                                    color={color}
                                    checked={color === task.color}
                                    label={colorName(color)}
                                />
                            </RadioItem>
                        ))}
                    </RadioGroup>
                </SubContent>
            </Sub>
            <Separator />
            <Item onSelect={onCopyText}>
                {t('planner.copyText')}
                <Shortcut>{null}</Shortcut>
                <ClipboardCopy />
            </Item>
            <Separator />
            <Item onSelect={onMoveToToday}>
                {t('planner.today')}
                <Shortcut>{null}</Shortcut>
                <CalendarCheck />
            </Item>
            <Item onSelect={onPickDate}>
                {t('planner.pickDate')}
                <Shortcut>{null}</Shortcut>
                <CalendarDays />
            </Item>
            {task.date !== null && (
                <Item data-shortcut="task.someday" onSelect={onMoveToSomeday}>
                    {t('planner.someday')}
                    {hint('task.someday')}
                    <ArrowDownToLine />
                </Item>
            )}
            {targets.length > 0 && (lists?.length ?? 0) > 0 && (
                <Sub>
                    <SubTrigger>
                        <ListTree className="me-2" />
                        {t('planner.moveToList')}
                    </SubTrigger>
                    <SubContent>
                        {targets.map((list) => (
                            <Item
                                key={list.column}
                                onSelect={() =>
                                    onMoveToList(list.column, list.name)
                                }
                            >
                                {list.name}
                            </Item>
                        ))}
                    </SubContent>
                </Sub>
            )}
            <Separator />
            <Item data-shortcut="task.duplicate" onSelect={onDuplicate}>
                {t('planner.duplicate')}
                {hint('task.duplicate')}
                <Copy />
            </Item>
            <Separator />
            <Item
                variant="destructive"
                data-shortcut="task.delete"
                onSelect={onDelete}
            >
                {t(
                    weekEntrySource(task.id)
                        ? 'planner.removeFromDay'
                        : 'common.delete',
                )}
                {hint('task.delete')}
                <Trash2 />
            </Item>
        </>
    );
}

/**
 * The context menu of a task row: right click on desktop, or Shift+F10 / the
 * context menu key on a focused row. A long press on a touch screen does not
 * open it (the row keeps that press for dragging, or on phones for editing
 * the text, see `TaskRow`); touch users get the same items from the row's
 * "more" button (`TaskMenuButton`). The actions are props so callers decide
 * what each one does.
 */
/**
 * Focus when a task menu closes: back to the task's row, wherever an action
 * moved it (when it is gone, Radix falls back to the element that had focus),
 * unless a press elsewhere closed it: focus stays where that press put it.
 * Returns the props for the menu's root and content.
 */
function useTaskMenuFocus(task: Task) {
    const closedFromOutside = useRef(false);

    return {
        onOpenChange: (open: boolean) => {
            if (open) {
                closedFromOutside.current = false;
            }
        },
        onInteractOutside: () => {
            closedFromOutside.current = true;
        },
        onCloseAutoFocus: (event: Event) => {
            const row = document.querySelector<HTMLElement>(
                `[data-task-id="${CSS.escape(task.id)}"] button`,
            );

            if (row && !closedFromOutside.current) {
                event.preventDefault();
                row.focus();
            }
        },
    };
}

export function TaskContextMenu({ task, children, ...actions }: Props) {
    const { onOpenChange, ...focusProps } = useTaskMenuFocus(task);
    const handleShortcut = useMenuShortcuts(MENU_SHORTCUTS);

    return (
        <ContextMenu onOpenChange={onOpenChange}>
            <ContextMenuTrigger asChild onKeyDown={openFromKeyboard}>
                {children}
            </ContextMenuTrigger>
            <ContextMenuContent
                aria-label={t('planner.taskMenu', { text: task.text })}
                onKeyDown={handleShortcut}
                {...focusProps}
                className="min-w-0"
            >
                <TaskMenuItems
                    task={task}
                    parts={CONTEXT_MENU_PARTS}
                    {...actions}
                />
            </ContextMenuContent>
        </ContextMenu>
    );
}

/**
 * A stationary touch hold of the "more" button this long starts moving tasks
 * (F90), like tapping the header's Move tasks button. A hold that moves past
 * the tolerance (a tap's wobble, a scroll) cancels it.
 */
export const MENU_GRIP_LONG_PRESS_MS = 500;
const MENU_GRIP_HOLD_TOLERANCE_PX = 10;

/**
 * Opens task actions and doubles as the pointer drag handle in Move tasks
 * mode. On phones a stationary hold of the plain (non-grip) button turns
 * move mode on (F90); a tap still opens the menu, and the hold's release
 * does not. A touch tap on the grip button toggles the menu on release.
 */
export function TaskMenuButton({
    task,
    className,
    showGrip = false,
    onGripMouseDown,
    onGripTouchStart,
    ...actions
}: TaskContextMenuActions & {
    task: Task;
    className?: string;
    showGrip?: boolean;
    onGripMouseDown?: MouseEventHandler<HTMLButtonElement>;
    onGripTouchStart?: TouchEventHandler<HTMLButtonElement>;
}) {
    const { onOpenChange, ...focusProps } = useTaskMenuFocus(task);
    const handleShortcut = useMenuShortcuts(MENU_SHORTCUTS);
    const [open, setOpen] = useState(false);
    const belowLg = useIsBelowLg();
    const { startMovingTasks } = useMobileTaskMove();
    const pointerType = useRef('');
    // The F90 hold: where a touch press on the plain button started and the
    // timer that turns move mode on if the finger stays put. In grip mode
    // the same ref holds the pending tap that toggles the menu on release.
    const holdStart = useRef<{ x: number; y: number } | null>(null);
    const holdTimer = useRef<number | undefined>(undefined);
    // The compat mouse click that a touch release still produces must not
    // toggle the menu after a fired hold or a grip tap (F90).
    const suppressClick = useRef(false);
    const cancelHold = () => {
        window.clearTimeout(holdTimer.current);
        holdStart.current = null;
    };
    useEffect(
        () => () => {
            window.clearTimeout(holdTimer.current);
        },
        [],
    );
    const changeOpen = (nextOpen: boolean) => {
        onOpenChange(nextOpen);
        setOpen(nextOpen);
    };

    return (
        <DropdownMenu open={open} onOpenChange={changeOpen}>
            <DropdownMenuTrigger
                asChild
                onPointerDown={(event) => {
                    // Wait for a click so the drag sensor can claim a swipe.
                    pointerType.current = event.pointerType;
                    suppressClick.current = false;
                    cancelHold();
                    if (showGrip) {
                        if (event.pointerType === 'mouse') {
                            onGripMouseDown?.(event);
                        }
                        // Hold off Radix's open-on-press; a touch tap toggles
                        // the menu on release, since a canceled pointerdown
                        // yields no click of its own.
                        event.preventDefault();
                        if (belowLg && event.pointerType === 'touch') {
                            if (open) {
                                // Radix's dismiss layer already closes the
                                // menu on this press; swallow the compat
                                // click the touch will still produce so it
                                // cannot reopen it.
                                suppressClick.current = true;
                            } else {
                                holdStart.current = {
                                    x: event.clientX,
                                    y: event.clientY,
                                };
                            }
                        }
                        return;
                    }
                    if (open) {
                        // A press with the menu open closes it, as before.
                        return;
                    }
                    // A stationary touch hold on phones starts move mode
                    // (F90), like the header's Move tasks button. Radix would
                    // open the menu on this press, so hold it off; a short
                    // tap opens it on release instead.
                    if (belowLg && event.pointerType === 'touch') {
                        event.preventDefault();
                        holdStart.current = {
                            x: event.clientX,
                            y: event.clientY,
                        };
                        holdTimer.current = window.setTimeout(() => {
                            holdStart.current = null;
                            suppressClick.current = true;
                            startMovingTasks();
                        }, MENU_GRIP_LONG_PRESS_MS);
                    }
                }}
                onPointerMove={(event) => {
                    const start = holdStart.current;
                    if (
                        start &&
                        event.pointerType === 'touch' &&
                        Math.hypot(
                            event.clientX - start.x,
                            event.clientY - start.y,
                        ) > MENU_GRIP_HOLD_TOLERANCE_PX
                    ) {
                        // A swipe or scroll, not a hold.
                        cancelHold();
                    }
                }}
                onPointerUp={() => {
                    // A tap: the press was held off, so toggle the menu now.
                    const wasArmed = holdStart.current !== null;
                    cancelHold();
                    if (wasArmed) {
                        if (showGrip) {
                            // Swallow the compat click this touch will still
                            // produce, so it cannot toggle the menu back.
                            suppressClick.current = true;
                        }
                        changeOpen(!open);
                    }
                }}
                onPointerCancel={cancelHold}
            >
                <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={t('planner.moreTaskActions', {
                        text: task.text,
                    })}
                    onClick={() => {
                        if (suppressClick.current) {
                            // The tail of a touch hold or grip tap (F90); the
                            // menu state was already decided on release.
                            suppressClick.current = false;
                            return;
                        }
                        if (showGrip) {
                            changeOpen(!open);
                        }
                    }}
                    onContextMenu={(event) => {
                        if (belowLg && pointerType.current === 'touch') {
                            event.preventDefault();
                            event.stopPropagation();
                        }
                    }}
                    onTouchStart={(event) => {
                        event.stopPropagation();
                        if (showGrip) {
                            onGripTouchStart?.(event);
                        }
                    }}
                    onMouseDown={(event) => event.stopPropagation()}
                    className={cn(
                        'mt-1 shrink-0 rounded-full text-muted-foreground hover:bg-transparent',
                        showGrip && 'cursor-grab touch-none',
                        className,
                    )}
                >
                    <span aria-hidden className="relative">
                        <EllipsisVertical className="size-4" />
                        {showGrip && (
                            <EllipsisVertical className="absolute end-1 top-0 size-4" />
                        )}
                    </span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                // Named like the context menu, not after its trigger.
                aria-labelledby={undefined}
                aria-label={t('planner.taskMenu', { text: task.text })}
                onKeyDown={handleShortcut}
                {...focusProps}
                // As wide as the swatch grid: the items fit inside it.
                className="w-auto min-w-0"
            >
                <TaskMenuItems
                    task={task}
                    parts={DROPDOWN_MENU_PARTS}
                    {...actions}
                />
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
