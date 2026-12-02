// @vitest-environment happy-dom
import {
    cleanup,
    render,
    screen,
    waitFor,
    within,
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
import { TaskList } from '@/components/planner/task-list';
import { Toaster } from '@/components/ui/sonner';
import { wipeLocalDatabase } from '@/lib/db/database';
import { createList } from '@/lib/db/lists';
import { createTask, listTasksIn, toggleDone } from '@/lib/db/tasks';

const DAY = '2026-10-12';
const LABEL = 'New task for Mon 12 Oct';

function Day({ onOpenTask = () => {} }: { onOpenTask?: (id: string) => void }) {
    const tasks = useLiveQuery(() => listTasksIn({ date: DAY }), []);

    return (
        <ScopePromptProvider>
            <TaskList
                placement={{ date: DAY }}
                tasks={tasks}
                newTaskLabel={LABEL}
                onOpenTask={onOpenTask}
            />
            <Toaster />
        </ScopePromptProvider>
    );
}

// The test week is current: its days are not folded as past (F29).
beforeEach(async () => {
    vi.useFakeTimers({
        toFake: ['Date'],
        now: new Date('2026-10-12T08:00:00'),
    });
    await wipeLocalDatabase();
});

afterEach(() => {
    vi.useRealTimers();
    cleanup();
});

describe('TaskList', () => {
    it('shows one empty row, then the ruled filler that focuses it', async () => {
        const user = userEvent.setup();
        render(<Day />);

        const input = screen.getByLabelText(LABEL);
        const filler =
            document.querySelector<HTMLElement>('[data-list-filler]')!;

        expect(filler.previousElementSibling?.contains(input)).toBe(true);
        expect(filler.getAttribute('aria-hidden')).toBe('true');

        await user.click(filler);

        expect(document.activeElement).toBe(input);
    });

    it('creates a task with Enter, with smart time, and keeps typing below it', async () => {
        const user = userEvent.setup();
        render(<Day />);

        await user.click(screen.getByLabelText(LABEL));
        await user.keyboard('17:30 Gym{Enter}');

        const row = await screen.findByRole('button', { name: '17:30 Gym' });
        const [task] = await listTasksIn({ date: DAY });

        expect(task).toMatchObject({ text: 'Gym', time: '17:30' });
        expect(row.textContent).toContain('17:30');

        // Focus stays in the empty row, now right below the new task.
        const emptyRow = screen.getByLabelText(LABEL);
        expect(document.activeElement).toBe(emptyRow);
        expect(
            row
                .closest('[data-task-id]')
                ?.nextElementSibling?.contains(emptyRow),
        ).toBe(true);

        await user.keyboard('Read{Enter}');
        await screen.findByRole('button', { name: 'Read' });

        expect((await listTasksIn({ date: DAY })).map((t) => t.text)).toEqual([
            'Gym',
            'Read',
        ]);
    });

    it('keeps typing after Enter', async () => {
        const user = userEvent.setup();
        render(<Day />);

        await user.click(screen.getByLabelText(LABEL));
        await user.keyboard('One{Enter}');
        await screen.findByRole('button', { name: 'One' });

        await waitFor(() =>
            expect(document.activeElement).toBe(screen.getByLabelText(LABEL)),
        );
        await user.keyboard('Two{Enter}');
        await screen.findByRole('button', { name: 'Two' });
    });

    it('cancels with Escape', async () => {
        const user = userEvent.setup();
        render(<Day />);

        await user.click(screen.getByLabelText(LABEL));
        await user.keyboard('Nope{Escape}');

        expect(document.activeElement).not.toBe(screen.getByLabelText(LABEL));
        expect(await listTasksIn({ date: DAY })).toEqual([]);
    });

    it('leaves the list with Escape right after Enter', async () => {
        const user = userEvent.setup();
        render(<Day />);

        await user.click(screen.getByLabelText(LABEL));
        await user.keyboard('One{Enter}{Escape}');
        await screen.findByRole('button', { name: 'One' });

        expect(document.activeElement).toBe(document.body);
    });

    describe('with a leading date', () => {
        beforeEach(() => {
            vi.useFakeTimers({ toFake: ['Date'] });
            vi.setSystemTime(new Date(2026, 9, 12, 9, 0));
        });

        afterEach(() => {
            vi.useRealTimers();
        });

        it('creates the task on that day, says where, and keeps the row', async () => {
            const user = userEvent.setup();
            render(<Day />);

            const row = screen.getByLabelText(LABEL);
            await user.click(row);
            await user.keyboard('14 oct 17:30 Gym{Enter}');

            expect(await screen.findByText('Added to Wed 14 Oct')).toBeTruthy();
            await waitFor(async () =>
                expect(await listTasksIn({ date: '2026-10-14' })).toEqual([
                    expect.objectContaining({ text: 'Gym', time: '17:30' }),
                ]),
            );
            expect(await listTasksIn({ date: DAY })).toEqual([]);
            expect(document.activeElement).toBe(row);
        });

        it('stays in the list when the date is this day', async () => {
            const user = userEvent.setup();
            render(<Day />);

            await user.click(screen.getByLabelText(LABEL));
            await user.keyboard('12 Oct Read{Enter}');

            await screen.findByRole('button', { name: 'Read' });
            expect(screen.queryByText('Added to Mon 12 Oct')).toBeNull();
        });

        it('says the year when the date is in another one', async () => {
            const user = userEvent.setup();
            render(<Day />);

            await user.click(screen.getByLabelText(LABEL));
            await user.keyboard('1 ene Trip{Enter}');

            expect(
                await screen.findByText('Added to Fri 1 Jan 2027'),
            ).toBeTruthy();
            expect(await listTasksIn({ date: '2027-01-01' })).toEqual([
                expect.objectContaining({ text: 'Trip' }),
            ]);
        });

        it('takes a Someday task out of Someday', async () => {
            const user = userEvent.setup();
            render(<Someday />);

            await user.click(screen.getAllByLabelText(SOMEDAY_LABEL)[0]);
            await user.keyboard('20 Oct Call{Enter}');

            expect(await screen.findByText('Added to Tue 20 Oct')).toBeTruthy();
            expect(await listTasksIn({ date: '2026-10-20' })).toEqual([
                expect.objectContaining({ text: 'Call' }),
            ]);
            expect(await listTasksIn({ date: null, list: 0 })).toEqual([]);
        });

        it('leaves a trailing date in the text', async () => {
            const user = userEvent.setup();
            render(<Day />);

            await user.click(screen.getByLabelText(LABEL));
            await user.keyboard('Gym 31 Dec{Enter}');

            await screen.findByRole('button', { name: 'Gym 31 Dec' });
        });
    });

    it('creates the task when the row loses focus with text', async () => {
        const user = userEvent.setup();
        render(<Day />);

        await user.click(screen.getByLabelText(LABEL));
        await user.keyboard('Blurred');
        await user.click(document.body);

        await screen.findByRole('button', { name: 'Blurred' });
    });

    it('ignores blank input', async () => {
        const user = userEvent.setup();
        render(<Day />);

        await user.click(screen.getByLabelText(LABEL));
        await user.keyboard('   {Enter}');
        await user.click(document.body);

        expect(await listTasksIn({ date: DAY })).toEqual([]);
    });

    it('folds the completed tasks of a past day until unfolded', async () => {
        vi.setSystemTime(new Date('2026-10-14T08:00:00'));
        const done = await createTask({ text: 'Was done', date: DAY });
        await toggleDone(done.id);
        await createTask({ text: 'Still open', date: DAY });
        const user = userEvent.setup();
        render(<Day />);

        await screen.findByRole('button', { name: 'Still open' });
        expect(screen.queryByText('Was done')).toBeNull();

        await user.click(
            screen.getByRole('button', {
                name: 'Completed (1), Show completed tasks',
            }),
        );
        expect(await screen.findByText('Was done')).toBeTruthy();

        await user.click(
            screen.getByRole('button', {
                name: 'Completed (1), Hide completed tasks',
            }),
        );
        expect(screen.queryByText('Was done')).toBeNull();
    });

    it('opens a task with Enter or Space', async () => {
        const task = await createTask({ text: 'Open me', date: DAY });
        const onOpenTask = vi.fn();
        const user = userEvent.setup();
        render(<Day onOpenTask={onOpenTask} />);

        const row = await screen.findByRole('button', { name: 'Open me' });
        row.focus();
        await user.keyboard('{Enter}');
        await user.keyboard(' ');

        expect(onOpenTask).toHaveBeenCalledTimes(2);
        expect(onOpenTask).toHaveBeenCalledWith(task.id);
    });

    it('edits the text in place on a click and saves it with Enter', async () => {
        const task = await createTask({ text: 'Buy milk', date: DAY });
        const onOpenTask = vi.fn();
        const user = userEvent.setup();
        render(<Day onOpenTask={onOpenTask} />);

        await user.click(
            await screen.findByRole('button', { name: 'Buy milk' }),
        );
        const field = screen.getByRole<HTMLTextAreaElement>('textbox', {
            name: 'Edit the text of Buy milk',
        });
        expect(document.activeElement).toBe(field);

        field.select();
        await user.keyboard('Buy oat milk{Enter}');

        await waitFor(async () =>
            expect((await listTasksIn({ date: DAY }))[0].text).toBe(
                'Buy oat milk',
            ),
        );
        expect(
            screen.queryByRole('textbox', { name: /Edit the text/ }),
        ).toBeNull();
        expect(onOpenTask).not.toHaveBeenCalled();
        expect((await listTasksIn({ date: DAY }))[0].id).toBe(task.id);
    });

    it('cancels an inline edit with Esc and keeps an emptied text', async () => {
        await createTask({ text: 'Keep me', date: DAY });
        const user = userEvent.setup();
        render(<Day />);

        await user.click(
            await screen.findByRole('button', { name: 'Keep me' }),
        );
        let field = screen.getByRole('textbox', { name: /Edit the text/ });
        await user.type(field, ' changed{Escape}', { skipClick: true });
        expect((await listTasksIn({ date: DAY }))[0].text).toBe('Keep me');

        await user.click(
            await screen.findByRole('button', { name: 'Keep me' }),
        );
        field = screen.getByRole<HTMLTextAreaElement>('textbox', {
            name: /Edit the text/,
        });
        (field as HTMLTextAreaElement).select();
        await user.keyboard('{Backspace}{Enter}');
        expect((await listTasksIn({ date: DAY }))[0].text).toBe('Keep me');
    });

    it('opens the card on a double tap', async () => {
        const task = await createTask({ text: 'Twice', date: DAY });
        const onOpenTask = vi.fn();
        const user = userEvent.setup();
        render(<Day onOpenTask={onOpenTask} />);

        await user.click(await screen.findByRole('button', { name: 'Twice' }));
        await user.click(
            screen.getByRole('textbox', { name: /Edit the text/ }),
        );

        expect(onOpenTask).toHaveBeenCalledWith(task.id);
        expect(
            screen.queryByRole('textbox', { name: /Edit the text/ }),
        ).toBeNull();
    });

    it('marks a task that has sub-tasks', async () => {
        await createTask({
            text: 'Pack',
            date: DAY,
            subtasks: [
                { id: 'a', text: 'Socks', done: true },
                { id: 'b', text: 'Shoes', done: false },
            ],
        });
        render(<Day />);

        expect(
            await screen.findByRole('button', {
                name: 'Pack 1 of 2 sub-tasks done',
            }),
        ).toBeTruthy();
        expect(screen.getByTestId('subtask-badge').textContent).toBe('1/2');
    });

    it('opens a link in the text in a new tab instead of the task', async () => {
        await createTask({ text: 'Read https://example.com/a', date: DAY });
        const onOpenTask = vi.fn();
        const open = vi.spyOn(window, 'open').mockReturnValue(null);
        const user = userEvent.setup();
        render(<Day onOpenTask={onOpenTask} />);

        await user.click(await screen.findByText('https://example.com/a'));

        expect(open).toHaveBeenCalledWith(
            'https://example.com/a',
            '_blank',
            'noopener,noreferrer',
        );
        expect(onOpenTask).not.toHaveBeenCalled();

        await user.click(screen.getByText('Read', { exact: false }));
        expect(
            screen.getByRole('textbox', { name: /Edit the text/ }),
        ).toBeTruthy();
        expect(onOpenTask).not.toHaveBeenCalled();
        open.mockRestore();
    });

    it('toggles done without opening the task', async () => {
        await createTask({ text: 'Finish', date: DAY });
        const onOpenTask = vi.fn();
        const user = userEvent.setup();
        render(<Day onOpenTask={onOpenTask} />);

        await user.click(
            await screen.findByRole('button', { name: 'Mark as done' }),
        );

        await waitFor(async () => {
            expect((await listTasksIn({ date: DAY }))[0].done).toBe(true);
        });
        await screen.findByRole('button', { name: 'Mark as not done' });
        await screen.findByRole('button', { name: 'Finish (done)' });
        expect(onOpenTask).not.toHaveBeenCalled();
    });
});

const SOMEDAY_LABEL = 'New Someday task';

function Someday() {
    const tasks = useLiveQuery(() => listTasksIn({ date: null, list: 0 }), []);

    return (
        <ScopePromptProvider>
            <TaskList
                placement={{ date: null, list: 0 }}
                tasks={tasks}
                newTaskLabel={SOMEDAY_LABEL}
                onOpenTask={() => {}}
            />
            <Toaster />
        </ScopePromptProvider>
    );
}

describe('TaskList with tasks', () => {
    const list = () =>
        document.querySelector<HTMLElement>('[data-list="someday"]')!;

    it('clears this Someday list’s completed tasks and restores them together', async () => {
        const user = userEvent.setup();
        const otherList = await createList('Other list');
        await createTask({ text: 'Open', date: null, list: 0 });
        for (const [text, column] of [
            ['First', 0],
            ['Second', 0],
            ['Other', otherList.column],
        ] as const) {
            const task = await createTask({ text, date: null, list: column });
            await toggleDone(task.id);
        }
        render(<Someday />);

        await user.click(
            await screen.findByRole('button', { name: 'Clear completed' }),
        );
        await waitFor(() => {
            expect(screen.queryByText('First')).toBeNull();
            expect(screen.queryByText('Second')).toBeNull();
            expect(
                screen.queryByRole('button', { name: 'Clear completed' }),
            ).toBeNull();
        });
        expect(screen.getByRole('button', { name: 'Open' })).toBeDefined();
        expect(
            await listTasksIn({ date: null, list: otherList.column }),
        ).toMatchObject([{ text: 'Other', done: true }]);

        await user.click(await screen.findByRole('button', { name: 'Undo' }));
        await screen.findByRole('button', { name: 'First (done)' });
        await screen.findByRole('button', { name: 'Second (done)' });
    });

    it('keeps one empty row after the last task', async () => {
        render(<Someday />);

        expect(screen.getAllByLabelText(SOMEDAY_LABEL)).toHaveLength(1);

        for (const text of ['S0', 'S1', 'S2']) {
            await createTask({ text, date: null, list: 0 });
        }

        await screen.findByRole('button', { name: 'S2' });
        expect(screen.getAllByLabelText(SOMEDAY_LABEL)).toHaveLength(1);

        // No empty row sits between tasks.
        const order = [
            ...list().querySelectorAll('[data-task-id], [data-new-task-row]'),
        ].map((row) => (row.matches('[data-task-id]') ? 'task' : 'empty'));

        expect(order).toEqual(['task', 'task', 'task', 'empty']);
    });

    it('keeps the empty row above the Completed section', async () => {
        const user = userEvent.setup();
        render(<Someday />);

        for (const text of ['Open', 'First', 'Second']) {
            await createTask({ text, date: null, list: 0 });
        }
        await screen.findByRole('button', { name: 'Second' });

        const order = () =>
            [
                ...list().querySelectorAll(
                    '[data-task-id], [data-completed-label], [data-new-task-row]',
                ),
            ].map((row) =>
                row.matches('[data-task-id]')
                    ? 'task'
                    : row.matches('[data-completed-label]')
                      ? 'completed'
                      : 'empty',
            );

        // All open: the row is last.
        expect(order()).toEqual(['task', 'task', 'task', 'empty']);

        // A done task: the row sits between the open tasks and the
        // Completed section, with the label just below it.
        const firstRow = list().querySelector<HTMLElement>('[data-task-id]')!;
        await user.click(
            within(firstRow).getByRole('button', { name: 'Mark as done' }),
        );
        await screen.findByRole('button', { name: 'Open (done)' });

        expect(order()).toEqual(['task', 'task', 'empty', 'completed', 'task']);

        // A new task lands above the row, in the open group.
        await user.click(screen.getByLabelText(SOMEDAY_LABEL));
        await user.keyboard('Fresh{Enter}');
        await screen.findByRole('button', { name: 'Fresh' });

        expect(order()).toEqual([
            'task',
            'task',
            'task',
            'empty',
            'completed',
            'task',
        ]);
    });
});

const NAMED_LABEL = 'New Ideas task';

// A named list in the Lists view: its done tasks start folded (F86).
function NamedList({
    column,
    onOpenTask = () => {},
}: {
    column: number;
    onOpenTask?: (id: string) => void;
}) {
    const tasks = useLiveQuery(
        () => listTasksIn({ date: null, list: column }),
        [],
    );

    return (
        <ScopePromptProvider>
            <TaskList
                placement={{ date: null, list: column }}
                name="Ideas"
                tasks={tasks}
                newTaskLabel={NAMED_LABEL}
                foldCompleted
                onOpenTask={onOpenTask}
            />
            <Toaster />
        </ScopePromptProvider>
    );
}

describe('TaskList in a named list (F86)', () => {
    it('folds the completed tasks until unfolded', async () => {
        const list = await createList('Ideas');
        const done = await createTask({
            text: 'Was done',
            date: null,
            list: list.column,
        });
        await toggleDone(done.id);
        await createTask({ text: 'Still open', date: null, list: list.column });
        const user = userEvent.setup();
        render(<NamedList column={list.column} />);

        await screen.findByRole('button', { name: 'Still open' });
        expect(screen.queryByText('Was done')).toBeNull();

        await user.click(
            screen.getByRole('button', {
                name: 'Completed (1), Show completed tasks',
            }),
        );
        expect(await screen.findByText('Was done')).toBeTruthy();

        await user.click(
            screen.getByRole('button', {
                name: 'Completed (1), Hide completed tasks',
            }),
        );
        expect(screen.queryByText('Was done')).toBeNull();
    });

    it('shows only the toggle, not the section, when everything is done', async () => {
        const list = await createList('Ideas');
        const done = await createTask({
            text: 'Was done',
            date: null,
            list: list.column,
        });
        await toggleDone(done.id);
        render(<NamedList column={list.column} />);

        await screen.findByRole('button', {
            name: 'Completed (1), Show completed tasks',
        });
        expect(screen.queryByText('Was done')).toBeNull();
        expect(screen.getByLabelText(NAMED_LABEL)).toBeTruthy();
    });

    it('keeps Clear completed usable while the section is folded', async () => {
        const list = await createList('Ideas');
        const done = await createTask({
            text: 'Was done',
            date: null,
            list: list.column,
        });
        await toggleDone(done.id);
        await createTask({ text: 'Still open', date: null, list: list.column });
        const user = userEvent.setup();
        render(<NamedList column={list.column} />);

        await screen.findByRole('button', { name: 'Still open' });
        await user.click(
            await screen.findByRole('button', { name: 'Clear completed' }),
        );

        await waitFor(() => {
            expect(screen.queryByText('Was done')).toBeNull();
            expect(
                screen.queryByRole('button', { name: /Completed \(/ }),
            ).toBeNull();
            expect(
                screen.queryByRole('button', { name: 'Clear completed' }),
            ).toBeNull();
        });
        expect(
            screen.getByRole('button', { name: 'Still open' }),
        ).toBeDefined();
        expect(
            await listTasksIn({ date: null, list: list.column }),
        ).toMatchObject([{ text: 'Still open', done: false }]);
    });

    it('shows no Completed section for a list without completed tasks', async () => {
        const list = await createList('Ideas');
        await createTask({ text: 'Only open', date: null, list: list.column });
        render(<NamedList column={list.column} />);

        await screen.findByRole('button', { name: 'Only open' });
        expect(
            screen.queryByRole('button', { name: /Completed \(/ }),
        ).toBeNull();
        expect(
            screen.queryByRole('button', { name: 'Clear completed' }),
        ).toBeNull();
        expect(screen.getByLabelText(NAMED_LABEL)).toBeTruthy();
    });

    it('does not fold the base Someday list', async () => {
        const done = await createTask({
            text: 'Was done',
            date: null,
            list: 0,
        });
        await toggleDone(done.id);
        render(<Someday />);

        expect(await screen.findByText('Was done')).toBeTruthy();
        expect(
            screen.queryByRole('button', { name: /Show completed/ }),
        ).toBeNull();
        expect(
            screen.queryByRole('button', { name: 'Clear completed' }),
        ).toBeDefined();
    });
});
