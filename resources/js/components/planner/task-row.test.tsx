// @vitest-environment happy-dom
import {
    act,
    cleanup,
    fireEvent,
    render,
    screen,
} from '@testing-library/react';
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
import { TEXT_LONG_PRESS_MS } from '@/components/planner/task-row';
import { TaskList } from '@/components/planner/task-list';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { wipeLocalDatabase } from '@/lib/db/database';
import { createTask, listTasksIn } from '@/lib/db/tasks';

const DAY = '2026-10-12';
const LABEL = 'Buy milk';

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
    onOpenTask = () => {},
}: {
    onOpenTask?: (id: string) => void;
}) {
    const tasks = useLiveQuery(() => listTasksIn({ date: DAY }), []);

    return (
        <TooltipProvider>
            <ScopePromptProvider>
                <TaskList
                    placement={{ date: DAY }}
                    tasks={tasks}
                    newTaskLabel="New task"
                    onOpenTask={onOpenTask}
                />
                <Toaster />
            </ScopePromptProvider>
        </TooltipProvider>
    );
}

async function setup(onOpenTask: (id: string) => void) {
    const task = await createTask({ text: LABEL, date: DAY });
    render(<List onOpenTask={onOpenTask} />);
    const button = await screen.findByRole('button', { name: LABEL });

    return { task, button, onOpenTask };
}

/**
 * happy-dom has no layout, so the caret API resolves the pressed point to
 * the given node and offset instead.
 */
function stubCaret(offsetNode: Node, offset: number): void {
    Object.defineProperty(document, 'caretPositionFromPoint', {
        value: () => ({ offsetNode, offset }),
        configurable: true,
    });
}

function editorField(): HTMLTextAreaElement {
    return screen.getByRole('textbox', {
        name: `Edit the text of ${LABEL}`,
    }) as HTMLTextAreaElement;
}

beforeEach(async () => {
    await wipeLocalDatabase();
});

afterEach(() => {
    cleanup();
    setViewportWidth(1024);
    delete (document as Partial<Document>).caretPositionFromPoint;
});

describe('TaskRow press and hold (F91)', () => {
    it('opens inline editing at the pressed position on a stationary touch hold (F91)', async () => {
        setViewportWidth(390);
        const onOpenTask = vi.fn();
        const { button } = await setup(onOpenTask);

        const span = button.querySelector('[data-task-text]')!;
        stubCaret(span.firstChild!, 4);

        vi.useFakeTimers();
        try {
            fireEvent.pointerDown(button, {
                pointerType: 'touch',
                clientX: 10,
                clientY: 10,
                pointerId: 1,
                isPrimary: true,
            });
            act(() => {
                vi.advanceTimersByTime(TEXT_LONG_PRESS_MS);
            });

            const field = editorField();
            expect(document.activeElement).toBe(field);
            expect(field.selectionStart).toBe(4);
            expect(onOpenTask).not.toHaveBeenCalled();
            expect(screen.queryByRole('menu')).toBeNull();

            // The browser retargets the release to the element under the
            // finger; the editor takes it, and its click must not open the
            // card.
            fireEvent.pointerUp(field, {
                pointerType: 'touch',
                clientX: 10,
                clientY: 10,
                pointerId: 1,
            });
            fireEvent.click(field);
            expect(onOpenTask).not.toHaveBeenCalled();
        } finally {
            vi.useRealTimers();
        }
    });

    it('cancels the hold when the finger moves, and the next tap opens the card (F91)', async () => {
        setViewportWidth(390);
        const onOpenTask = vi.fn();
        const { button } = await setup(onOpenTask);

        fireEvent.pointerDown(button, {
            pointerType: 'touch',
            clientX: 10,
            clientY: 10,
            pointerId: 1,
            isPrimary: true,
        });
        fireEvent.pointerMove(button, {
            pointerType: 'touch',
            clientX: 25,
            clientY: 10,
            pointerId: 1,
        });
        vi.useFakeTimers();
        try {
            act(() => {
                vi.advanceTimersByTime(TEXT_LONG_PRESS_MS);
            });
            expect(screen.queryByRole('textbox')).toBeNull();
        } finally {
            vi.useRealTimers();
        }
        fireEvent.pointerUp(button, { pointerType: 'touch' });

        // A tap after the cancelled hold still opens the card (F19).
        fireEvent.pointerDown(button, { pointerType: 'touch' });
        fireEvent.pointerUp(button, { pointerType: 'touch' });
        fireEvent.click(button);
        expect(onOpenTask).toHaveBeenCalledTimes(1);
    });

    it('keeps the tap card on a press shorter than the hold (F91)', async () => {
        setViewportWidth(390);
        const onOpenTask = vi.fn();
        const { button } = await setup(onOpenTask);

        fireEvent.pointerDown(button, {
            pointerType: 'touch',
            clientX: 10,
            clientY: 10,
            pointerId: 1,
            isPrimary: true,
        });
        vi.useFakeTimers();
        try {
            act(() => {
                vi.advanceTimersByTime(TEXT_LONG_PRESS_MS - 50);
            });
        } finally {
            vi.useRealTimers();
        }
        fireEvent.pointerUp(button, { pointerType: 'touch' });
        fireEvent.click(button);

        expect(screen.queryByRole('textbox')).toBeNull();
        expect(onOpenTask).toHaveBeenCalledTimes(1);
    });

    it('does not arm the hold at desktop width, where a touch hold drags (F91)', async () => {
        const onOpenTask = vi.fn();
        const { button } = await setup(onOpenTask);

        vi.useFakeTimers();
        try {
            fireEvent.pointerDown(button, {
                pointerType: 'touch',
                clientX: 10,
                clientY: 10,
                pointerId: 1,
                isPrimary: true,
            });
            act(() => {
                vi.advanceTimersByTime(TEXT_LONG_PRESS_MS * 2);
            });
            expect(screen.queryByRole('textbox')).toBeNull();
        } finally {
            vi.useRealTimers();
        }
        fireEvent.pointerUp(button, { pointerType: 'touch' });
        expect(onOpenTask).not.toHaveBeenCalled();
    });
});
