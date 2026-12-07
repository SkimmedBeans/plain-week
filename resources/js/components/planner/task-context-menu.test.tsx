// @vitest-environment happy-dom
import {
    act,
    cleanup,
    fireEvent,
    render,
    screen,
    waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useLiveQuery } from 'dexie-react-hooks';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vite-plus/test';
import { ScopePromptProvider } from '@/components/planner/scope-prompt';
import { MENU_GRIP_LONG_PRESS_MS } from '@/components/planner/task-context-menu';
import { TaskList } from '@/components/planner/task-list';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { MobileTaskMoveContext } from '@/hooks/use-mobile-task-move';
import { db, wipeLocalDatabase } from '@/lib/db/database';
import { createList } from '@/lib/db/lists';
import { setLabelName } from '@/lib/db/labels';
import { createTask, listTasksIn, toggleDone } from '@/lib/db/tasks';
import { toDateKey } from '@/lib/db/dates';
import { toastAction } from '@/test/toasts';
import type { TaskPlacement } from '@/lib/db/tasks';
import type { Task } from '@/lib/db/types';

const DAY = '2026-10-12';

// In vitest's happy-dom environment `window.innerWidth = n` only shadows the
// global; the real window that `matchMedia` evaluates against stays put.
// Reach that window through the prototype `defaultView` getter and resize it.
function setViewportWidth(width: number): void {
    let proto = Object.getPrototypeOf(document) as object | null;
    while (proto && proto !== Object.prototype) {
        const desc = Object.getOwnPropertyDescriptor(proto, 'defaultView');
        if (desc?.get) {
            (
                desc.get.call(document) as unknown as { innerWidth: number }
            ).innerWidth = width;
            return;
        }
        proto = Object.getPrototypeOf(proto);
    }
    throw new Error('happy-dom defaultView getter not found');
}

function List({
    placement,
    onOpenTask = () => {},
}: {
    placement: TaskPlacement;
    onOpenTask?: (id: string) => void;
}) {
    const tasks = useLiveQuery(() => listTasksIn(placement), [placement]);

    return (
        <TooltipProvider>
            <ScopePromptProvider>
                <TaskList
                    placement={placement}
                    tasks={tasks}
                    newTaskLabel="New task"
                    onOpenTask={onOpenTask}
                />
                <Toaster />
            </ScopePromptProvider>
        </TooltipProvider>
    );
}

async function stored(id: string): Promise<Task | undefined> {
    return db.tasks.get(id);
}

async function setup(
    placement: TaskPlacement = { date: DAY },
    onOpenTask = vi.fn(),
) {
    const task = await createTask({ text: 'Plan trip', ...placement });
    const user = userEvent.setup();

    render(<List placement={placement} onOpenTask={onOpenTask} />);
    const button = await screen.findByRole('button', { name: 'Plan trip' });

    return { task, user, button, onOpenTask };
}

/** Right click on the task's row; resolves with the open menu. */
async function openMenu(button: HTMLElement) {
    fireEvent.contextMenu(button, { clientX: 10, clientY: 10 });

    return screen.findByRole('menu', { name: 'Task: Plan trip' });
}

function openLabels() {
    fireEvent.click(screen.getByRole('menuitem', { name: 'Labels' }));
}

async function select(name: string) {
    fireEvent.click(await screen.findByRole('menuitem', { name }));
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
}

beforeEach(async () => {
    await wipeLocalDatabase();
});

afterEach(() => {
    cleanup();
});

describe('TaskContextMenu', () => {
    it('moves the task to a named list from Move to list', async () => {
        const shed = await createList('Shed');
        const { task, button } = await setup();

        await openMenu(button);
        fireEvent.click(
            await screen.findByRole('menuitem', { name: 'Move to list' }),
        );
        await select('Shed');

        await waitFor(async () =>
            expect(await stored(task.id)).toMatchObject({
                date: null,
                someday_column: shed.column,
            }),
        );
    });

    it('opens on right click with the colors and actions, without opening the task', async () => {
        const { button, onOpenTask } = await setup();

        await openMenu(button);

        expect(screen.queryAllByRole('menuitemradio')).toHaveLength(0);
        openLabels();
        expect(
            screen
                .getAllByRole('menuitemradio')
                .map((item) => item.getAttribute('aria-label')),
        ).toEqual([
            'No color',
            'Pink',
            'Yellow',
            'Black',
            'Grey',
            'Cornflower',
            'Mango',
            'Green',
            'Lilac',
        ]);
        expect(
            screen
                .getByRole('menuitemradio', { name: 'No color' })
                .getAttribute('aria-checked'),
        ).toBe('true');
        expect(
            screen.getByRole('menuitem', { name: 'Task details' }),
        ).toBeTruthy();
        expect(screen.getByRole('menuitem', { name: 'Today' })).toBeTruthy();
        expect(onOpenTask).not.toHaveBeenCalled();
    });

    it('picks an item with its key while open', async () => {
        const { task, user, button } = await setup();

        await openMenu(button);
        await user.keyboard('s');
        await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
        await waitFor(async () =>
            expect((await stored(task.id))?.date).toBeNull(),
        );
    });

    it('opens from the keyboard with Shift+F10 and the context menu key', async () => {
        const { user, button } = await setup();

        button.focus();
        await user.keyboard('{Shift>}{F10}{/Shift}');
        await screen.findByRole('menu', { name: 'Task: Plan trip' });
        await user.keyboard('{Escape}');
        await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());

        button.focus();
        await user.keyboard('{ContextMenu}');
        await screen.findByRole('menu', { name: 'Task: Plan trip' });
    });

    it('returns focus to the row when it closes', async () => {
        const { user, button } = await setup();

        button.focus();
        await user.keyboard('{Shift>}{F10}{/Shift}');
        await screen.findByRole('menu');
        await user.keyboard('{Escape}');
        await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
        expect(document.activeElement).toBe(button);

        await user.keyboard('{Shift>}{F10}{/Shift}');
        openLabels();
        fireEvent.click(
            await screen.findByRole('menuitemradio', { name: 'Green' }),
        );
        await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
        expect(document.activeElement).toBe(
            screen.getByRole('button', { name: 'Plan trip' }),
        );
    });

    it('changes the color', async () => {
        const { task, button } = await setup();

        await openMenu(button);
        openLabels();
        fireEvent.click(screen.getByRole('menuitemradio', { name: 'Pink' }));

        await waitFor(async () =>
            expect((await stored(task.id))?.color).toBe('pink'),
        );

        await openMenu(button);
        openLabels();
        expect(
            screen
                .getByRole('menuitemradio', { name: 'Pink' })
                .getAttribute('aria-checked'),
        ).toBe('true');
    });

    it('names the colors after their labels', async () => {
        await setLabelName('pink', 'Deep work');
        const { task, user, button } = await setup();

        await openMenu(button);
        openLabels();
        const pink = await screen.findByRole('menuitemradio', {
            name: 'Deep work',
        });
        expect(
            screen.queryByRole('menuitemradio', { name: 'Pink' }),
        ).toBeNull();
        expect(
            screen.getByRole('menuitemradio', { name: 'No color' }),
        ).toBeTruthy();

        // The swatch is the last child (the item's own indicator is hidden).
        await user.hover(pink.lastElementChild!);
        expect((await screen.findByRole('tooltip')).textContent).toBe(
            'Deep work',
        );

        fireEvent.click(pink);
        await waitFor(async () =>
            expect((await stored(task.id))?.color).toBe('pink'),
        );
    });

    it('moves the task to today and Someday', async () => {
        const { task, button } = await setup();
        const todayKey = toDateKey(new Date());

        await openMenu(button);
        await select('Today');
        await waitFor(async () =>
            expect((await stored(task.id))?.date).toBe(todayKey),
        );

        cleanup();
        render(<List placement={{ date: todayKey }} />);
        await openMenu(
            await screen.findByRole('button', { name: 'Plan trip' }),
        );
        await select('Someday');
        await waitFor(async () =>
            expect(await stored(task.id)).toMatchObject({
                date: null,
            }),
        );
    });

    it('picks a date from the calendar popover', async () => {
        const { task, button, user } = await setup();

        await openMenu(button);
        await select('Pick a date');
        // The calendar opens on the task's own month (October 2026).
        await user.click(
            await screen.findByRole('button', { name: /October 20th, 2026/ }),
        );
        await waitFor(async () =>
            expect((await stored(task.id))?.date).toBe('2026-10-20'),
        );
    });

    it('schedules a Someday task for today and shares completion with the week entry', async () => {
        const { task, button } = await setup({ date: null, list: 0 });
        const today = toDateKey(new Date());
        await openMenu(button);
        await select('Today');

        await waitFor(async () =>
            expect(await stored(task.id)).toMatchObject({
                date: null,
                week_slot: { date: today },
            }),
        );
        cleanup();
        render(<List placement={{ date: today }} />);
        const weekTask = await screen.findByRole('button', {
            name: 'Plan trip',
        });
        const row = weekTask.closest('[data-task-id]');
        const weekId = task.id + '@week';
        expect(row?.getAttribute('data-task-id')).toBe(weekId);
        await act(() => toggleDone(weekId));
        expect((await stored(task.id))?.done).toBe(true);
        await act(() => toggleDone(task.id));
        await screen.findByRole('button', { name: 'Plan trip' });
    });

    it('does not offer Someday for a Someday task', async () => {
        const { button } = await setup({ date: null, list: 0 });

        await openMenu(button);

        expect(screen.queryByRole('menuitem', { name: 'Someday' })).toBeNull();
        expect(screen.getByRole('menuitem', { name: 'Today' })).toBeTruthy();
    });

    it('duplicates the task', async () => {
        const { button } = await setup();

        await openMenu(button);
        await select('Duplicate');

        await waitFor(async () =>
            expect(
                (await listTasksIn({ date: DAY })).map((t) => t.text),
            ).toEqual(['Plan trip', 'Plan trip']),
        );
        await screen.findByText('Task duplicated.');
    });

    it('deletes the task and restores it with Undo', async () => {
        const { task, user, button } = await setup();

        await openMenu(button);
        await select('Delete');

        await waitFor(() =>
            expect(
                screen.queryByRole('button', { name: 'Plan trip' }),
            ).toBeNull(),
        );
        expect((await stored(task.id))?.deleted_at).not.toBeNull();

        await user.click(await toastAction('Task deleted.'));

        await screen.findByRole('button', { name: 'Plan trip' });
        expect((await stored(task.id))?.deleted_at).toBeNull();
    });

    it('deletes with d d while open, not with one d', async () => {
        const { task, user, button } = await setup();

        await openMenu(button);
        await user.keyboard('d');
        // "d" alone neither deletes nor jumps to "Duplicate" (typeahead).
        expect(screen.getByRole('menu')).toBeTruthy();
        expect((await stored(task.id))?.deleted_at).toBeNull();
        await user.keyboard('d');
        await waitFor(async () =>
            expect((await stored(task.id))?.deleted_at).not.toBeNull(),
        );
    });

    it('does not open on a touch long press', async () => {
        const { button } = await setup();

        fireEvent.pointerDown(button, { pointerType: 'touch' });
        fireEvent.contextMenu(button, { clientX: 10, clientY: 10 });
        fireEvent.pointerUp(button, { pointerType: 'touch' });

        expect(screen.queryByRole('menu')).toBeNull();

        // A right click after the touch still opens it.
        fireEvent.pointerDown(button, { pointerType: 'mouse', button: 2 });
        await openMenu(button);
    });

    it("skips Radix's own touch long press", async () => {
        const { button } = await setup();

        vi.useFakeTimers();

        try {
            fireEvent.pointerDown(button, { pointerType: 'touch' });
            act(() => {
                vi.advanceTimersByTime(1000);
            });
            expect(screen.queryByRole('menu')).toBeNull();
        } finally {
            vi.useRealTimers();
        }
    });
});

describe('TaskMenuButton', () => {
    /** Opens the row's "more" button; resolves with the open menu. */
    async function openMoreMenu(user: ReturnType<typeof userEvent.setup>) {
        await user.click(
            screen.getByRole('button', { name: 'More actions for Plan trip' }),
        );

        return screen.findByRole('menu', { name: 'Task: Plan trip' });
    }

    it('opens the same items as the context menu, without opening the task', async () => {
        const { user, onOpenTask } = await setup();

        await openMoreMenu(user);

        expect(screen.queryAllByRole('menuitemradio')).toHaveLength(0);
        openLabels();
        expect(screen.getAllByRole('menuitemradio')).toHaveLength(9);
        expect(
            screen.getByRole('menuitem', { name: 'Task details' }),
        ).toBeTruthy();
        expect(screen.getByRole('menuitem', { name: 'Today' })).toBeTruthy();
        expect(onOpenTask).not.toHaveBeenCalled();
    });

    it('opens the task card from Task details', async () => {
        const { task, user, onOpenTask } = await setup();

        await openMoreMenu(user);
        await user.click(
            screen.getByRole('menuitem', { name: 'Task details' }),
        );

        expect(onOpenTask).toHaveBeenCalledWith(task.id);
    });

    it('copies the task text from Copy text', async () => {
        const { user } = await setup();
        const copy = vi.fn().mockReturnValue(true);
        Object.defineProperty(document, 'execCommand', {
            value: copy,
            configurable: true,
        });

        await openMoreMenu(user);
        await user.click(screen.getByRole('menuitem', { name: 'Copy text' }));

        await waitFor(() => expect(copy).toHaveBeenCalledWith('copy'));
    });

    it('runs the picked action', async () => {
        const { task, user } = await setup();

        await openMoreMenu(user);
        openLabels();
        fireEvent.click(screen.getByRole('menuitemradio', { name: 'Pink' }));
        await waitFor(async () =>
            expect((await stored(task.id))?.color).toBe('pink'),
        );

        await openMoreMenu(user);
        await user.keyboard('s');
        await waitFor(async () =>
            expect((await stored(task.id))?.date).toBeNull(),
        );
    });

    it('returns focus to the row when it closes', async () => {
        const { user } = await setup();

        await openMoreMenu(user);
        await user.keyboard('{Escape}');
        await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
        expect(document.activeElement).toBe(
            screen.getByRole('button', { name: 'Plan trip' }),
        );
    });

    it('opens from the keyboard', async () => {
        const { user } = await setup();

        const more = screen.getByRole('button', {
            name: 'More actions for Plan trip',
        });
        more.focus();
        await user.keyboard('{Enter}');

        expect(
            await screen.findByRole('menu', { name: 'Task: Plan trip' }),
        ).toBeTruthy();
    });

    it('opens on a single touch tap at phone width (F83)', async () => {
        setViewportWidth(390);
        try {
            await setup();

            const more = screen.getByRole('button', {
                name: 'More actions for Plan trip',
            });
            fireEvent.pointerDown(more, { pointerType: 'touch' });
            fireEvent.pointerUp(more, { pointerType: 'touch' });

            expect(
                await screen.findByRole('menu', { name: 'Task: Plan trip' }),
            ).toBeTruthy();
        } finally {
            setViewportWidth(1024);
        }
    });

    it('starts moving tasks on a stationary touch long press, without opening the menu (F90)', async () => {
        setViewportWidth(390);
        const start = vi.fn();
        try {
            await createTask({ text: 'Plan trip', date: DAY });
            render(
                <MobileTaskMoveContext.Provider
                    value={{
                        movingTasks: false,
                        toggleMovingTasks: () => {},
                        startMovingTasks: start,
                    }}
                >
                    <List placement={{ date: DAY }} />
                </MobileTaskMoveContext.Provider>,
            );
            const more = await screen.findByRole('button', {
                name: 'More actions for Plan trip',
            });

            vi.useFakeTimers();
            try {
                fireEvent.pointerDown(more, {
                    pointerType: 'touch',
                    clientX: 10,
                    clientY: 10,
                    isPrimary: true,
                });
                act(() => {
                    vi.advanceTimersByTime(MENU_GRIP_LONG_PRESS_MS);
                });
                expect(start).toHaveBeenCalledTimes(1);
                // The release's click must not open the menu.
                fireEvent.pointerUp(more, { pointerType: 'touch' });
                fireEvent.click(more);
                expect(screen.queryByRole('menu')).toBeNull();
            } finally {
                vi.useRealTimers();
            }
        } finally {
            setViewportWidth(1024);
        }
    });

    it('does not start moving tasks when the hold moves (F90)', async () => {
        setViewportWidth(390);
        const start = vi.fn();
        try {
            await createTask({ text: 'Plan trip', date: DAY });
            render(
                <MobileTaskMoveContext.Provider
                    value={{
                        movingTasks: false,
                        toggleMovingTasks: () => {},
                        startMovingTasks: start,
                    }}
                >
                    <List placement={{ date: DAY }} />
                </MobileTaskMoveContext.Provider>,
            );
            const more = await screen.findByRole('button', {
                name: 'More actions for Plan trip',
            });

            vi.useFakeTimers();
            try {
                fireEvent.pointerDown(more, {
                    pointerType: 'touch',
                    clientX: 10,
                    clientY: 10,
                    isPrimary: true,
                });
                fireEvent.pointerMove(more, {
                    pointerType: 'touch',
                    clientX: 25,
                    clientY: 10,
                });
                act(() => {
                    vi.advanceTimersByTime(MENU_GRIP_LONG_PRESS_MS);
                });
                expect(start).not.toHaveBeenCalled();
            } finally {
                vi.useRealTimers();
            }
        } finally {
            setViewportWidth(1024);
        }
    });

    it('keeps opening on a tap after a cancelled hold (F90)', async () => {
        setViewportWidth(390);
        try {
            await createTask({ text: 'Plan trip', date: DAY });
            render(<List placement={{ date: DAY }} />);
            const more = await screen.findByRole('button', {
                name: 'More actions for Plan trip',
            });

            // A hold that moves cancels itself; the next tap opens the menu.
            fireEvent.pointerDown(more, {
                pointerType: 'touch',
                clientX: 10,
                clientY: 10,
                isPrimary: true,
            });
            fireEvent.pointerMove(more, {
                pointerType: 'touch',
                clientX: 25,
                clientY: 10,
            });
            fireEvent.pointerUp(more, { pointerType: 'touch' });

            fireEvent.pointerDown(more, { pointerType: 'touch' });
            fireEvent.pointerUp(more, { pointerType: 'touch' });
            fireEvent.click(more);

            expect(
                await screen.findByRole('menu', { name: 'Task: Plan trip' }),
            ).toBeTruthy();
        } finally {
            setViewportWidth(1024);
        }
    });

    it('toggles the menu on a touch tap of the grip button, swallowing its click (F90)', async () => {
        setViewportWidth(390);
        try {
            await createTask({ text: 'Plan trip', date: DAY });
            render(
                <MobileTaskMoveContext.Provider
                    value={{
                        movingTasks: true,
                        toggleMovingTasks: () => {},
                        startMovingTasks: () => {},
                    }}
                >
                    <List placement={{ date: DAY }} />
                </MobileTaskMoveContext.Provider>,
            );
            const more = await screen.findByRole('button', {
                name: 'More actions for Plan trip',
            });

            // A touch tap on the grip opens the menu on release.
            fireEvent.pointerDown(more, {
                pointerType: 'touch',
                clientX: 10,
                clientY: 10,
                isPrimary: true,
            });
            fireEvent.pointerUp(more, { pointerType: 'touch' });
            expect(
                await screen.findByRole('menu', { name: 'Task: Plan trip' }),
            ).toBeTruthy();
            // The compat click the touch still produces must not close it.
            fireEvent.click(more);
            expect(
                screen.getByRole('menu', { name: 'Task: Plan trip' }),
            ).toBeTruthy();

            // A second grip tap closes it again, and its click does not
            // reopen it.
            fireEvent.pointerDown(more, { pointerType: 'touch' });
            fireEvent.pointerUp(more, { pointerType: 'touch' });
            fireEvent.click(more);
            expect(screen.queryByRole('menu')).toBeNull();
        } finally {
            setViewportWidth(1024);
        }
    });

    it('keeps toggling the grip menu on a mouse click (F90)', async () => {
        setViewportWidth(390);
        try {
            await createTask({ text: 'Plan trip', date: DAY });
            render(
                <MobileTaskMoveContext.Provider
                    value={{
                        movingTasks: true,
                        toggleMovingTasks: () => {},
                        startMovingTasks: () => {},
                    }}
                >
                    <List placement={{ date: DAY }} />
                </MobileTaskMoveContext.Provider>,
            );
            const more = await screen.findByRole('button', {
                name: 'More actions for Plan trip',
            });

            fireEvent.pointerDown(more, { pointerType: 'mouse' });
            fireEvent.click(more);
            expect(
                await screen.findByRole('menu', { name: 'Task: Plan trip' }),
            ).toBeTruthy();
        } finally {
            setViewportWidth(1024);
        }
    });
});
