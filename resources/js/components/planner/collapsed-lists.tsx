import { ChevronDown, NotebookText } from 'lucide-react';
import { useState } from 'react';
import {
    ListDialog,
    type ListCardIdentity,
} from '@/components/planner/list-dialog';
import { ListMenu } from '@/components/planner/list-menu';
import { Button } from '@/components/ui/button';
import { useSomedayLists, useSomedayTasks } from '@/hooks/use-tasks';
import type { TaskColor } from '@/lib/db/types';
import { t } from '@/lib/i18n';
import { collapseKey, setListCollapsed } from '@/lib/planner/device-settings';
import { TASK_COLOR_STYLES } from '@/lib/planner/task-colors';
import { cn } from '@/lib/utils';

export type CollapsibleList = {
    column: number;
    name: string;
    id?: string;
    color?: TaskColor;
    note?: string | null;
};

type Props = {
    lists: CollapsibleList[];
    namedLists: CollapsibleList[];
    weekStart: Date;
    today: string;
    onOpenTask: (taskId: string) => void;
    /** Extra classes for the row: spacing and order differ per view (F52). */
    className?: string;
};

/**
 * The collapsed Someday lists (F26), as a row of chips after the expanded
 * ones: they give their grid space back. A chip shows the list's name and
 * open-task count in its title color; pressing it opens the list card, and
 * its chevron expands the list again.
 *
 * Phones (F52): the chips stack as one full-width row per list, so the row
 * can sit directly under the Add / Expand all bar of the Lists and Notes
 * views; desktop keeps the wrapping chip row.
 */
export function CollapsedLists({
    lists,
    namedLists,
    weekStart,
    today,
    onOpenTask,
    className,
}: Props) {
    if (lists.length === 0) {
        return null;
    }

    return (
        <ul
            data-collapsed-lists
            aria-label={t('planner.collapsedLists')}
            className={cn(
                'flex shrink-0 flex-wrap gap-2 max-lg:flex-col',
                className,
            )}
        >
            {lists.map((list) => (
                <CollapsedListChip
                    key={collapseKey(list)}
                    list={list}
                    namedLists={namedLists}
                    weekStart={weekStart}
                    today={today}
                    onOpenTask={onOpenTask}
                />
            ))}
        </ul>
    );
}

export function CollapsedListChip({
    list,
    namedLists,
    weekStart,
    today,
    onOpenTask,
    /** `div` in the phone in-place flow (F78); `li` in the chip row. */
    as = 'li',
}: Omit<Props, 'lists'> & { list: CollapsibleList; as?: 'li' | 'div' }) {
    const tasks = useSomedayTasks(weekStart, today, list.column);
    const allLists = useSomedayLists();
    const fullList =
        list.id === undefined
            ? undefined
            : allLists?.find((item) => item.id === list.id);
    const open = tasks?.filter((task) => !task.done).length ?? 0;
    const color = list.color ?? 'none';
    const [card, setCard] = useState<ListCardIdentity | null>(null);
    const identity: ListCardIdentity =
        list.id === undefined
            ? { kind: 'someday' }
            : { kind: 'named', id: list.id };
    const id = list.id;
    const index = namedLists.findIndex((named) => named.id === id);
    const placement = { date: null, list: list.column } as const;

    const Wrapper = as;

    return (
        <Wrapper
            data-planner-jump={list.column === 0 ? 'someday' : undefined}
            tabIndex={list.column === 0 ? -1 : undefined}
            className={cn(
                'flex items-center rounded-full border border-border max-lg:w-full max-lg:scroll-mt-32',
                TASK_COLOR_STYLES[color].pill,
                color !== 'none' && 'border-transparent',
            )}
        >
            <Button
                type="button"
                variant="ghost"
                size="sm"
                data-list-card-target={
                    list.id === undefined ? 'someday' : `named:${list.id}`
                }
                aria-label={
                    typeof list.note === 'string'
                        ? `${list.name}, ${t('planner.isNote')}`
                        : t('planner.collapsedListChip', {
                              name: list.name,
                              count: open,
                          })
                }
                onClick={() => setCard(identity)}
                className="rounded-full pe-1 font-semibold text-inherit hover:bg-transparent hover:text-inherit max-lg:min-w-0 max-lg:flex-1 max-lg:justify-start dark:hover:bg-transparent"
            >
                <span className="max-lg:truncate">{list.name}</span>
                {typeof list.note === 'string' ? (
                    <NotebookText className="opacity-70" />
                ) : (
                    <span className="shrink-0 font-normal tabular-nums opacity-70">
                        · {open}
                    </span>
                )}
            </Button>
            <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={t('planner.expandList', { name: list.name })}
                onClick={() => setListCollapsed(collapseKey(list), false)}
                className="rounded-full text-inherit opacity-70 hover:bg-transparent hover:text-inherit dark:hover:bg-transparent"
            >
                <ChevronDown />
            </Button>
            {list.id !== undefined && (
                <ListMenu
                    list={list}
                    fullList={fullList}
                    tasks={tasks}
                    canMoveEarlier={index > 0}
                    canMoveLater={index < namedLists.length - 1}
                    triggerClassName="rounded-full"
                />
            )}
            <ListDialog
                identity={card}
                weekStart={weekStart}
                placement={placement}
                tasks={tasks}
                newTaskLabel={`New ${list.name} task`}
                onOpenTask={onOpenTask}
                onClose={() => setCard(null)}
            />
        </Wrapper>
    );
}
