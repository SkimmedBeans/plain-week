// @vitest-environment happy-dom
import {
    cleanup,
    render,
    screen,
    waitFor,
    within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';
import {
    CollapsedLists,
    type CollapsibleList,
} from '@/components/planner/collapsed-lists';
import { ScopePromptProvider } from '@/components/planner/scope-prompt';
import { Toaster } from '@/components/ui/sonner';
import { MobileTaskMoveContext } from '@/hooks/use-mobile-task-move';
import { wipeLocalDatabase } from '@/lib/db/database';
import { convertListToNote, createList, queryLists } from '@/lib/db/lists';
import type { SomedayList } from '@/lib/db/types';

const WEEK_START = new Date(2026, 9, 12); // Monday 12 October 2026
const TODAY = '2026-10-14';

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

const BASE: CollapsibleList = { column: 0, name: 'Someday' };

function chip(list: SomedayList): CollapsibleList {
    return {
        column: list.column,
        name: list.name,
        id: list.id,
        color: list.color,
        note: list.note,
    };
}

function Chips({
    lists,
    namedLists,
    moving = false,
}: {
    lists: CollapsibleList[];
    namedLists: CollapsibleList[];
    moving?: boolean;
}) {
    return (
        <ScopePromptProvider>
            <MobileTaskMoveContext.Provider
                value={{
                    movingTasks: moving,
                    toggleMovingTasks: () => {},
                    startMovingTasks: () => {},
                }}
            >
                <CollapsedLists
                    lists={lists}
                    namedLists={namedLists}
                    weekStart={WEEK_START}
                    today={TODAY}
                    onOpenTask={() => {}}
                />
            </MobileTaskMoveContext.Provider>
            <Toaster />
        </ScopePromptProvider>
    );
}

beforeEach(async () => {
    await wipeLocalDatabase();
});

afterEach(() => {
    cleanup();
});

describe('CollapsedLists', () => {
    it('offers the full list menu on a collapsed chip, even for a single list (F77)', async () => {
        const list = await createList('Ideas');
        const user = userEvent.setup();
        render(<Chips lists={[BASE, chip(list)]} namedLists={[chip(list)]} />);

        await user.click(
            screen.getByRole('button', {
                name: 'More options for the Ideas list',
            }),
        );
        const menu = await screen.findByRole('menu');
        expect(
            within(menu).getByRole('menuitem', { name: 'Rename' }),
        ).toBeTruthy();
        expect(
            within(menu).getByRole('menuitem', { name: 'Title color' }),
        ).toBeTruthy();
        expect(
            within(menu).getByRole('menuitem', { name: /Convert to note/ }),
        ).toBeTruthy();
        expect(
            within(menu).getByRole('menuitem', { name: /Copy all tasks/ }),
        ).toBeTruthy();
        expect(
            within(menu).getByRole('menuitem', { name: /Move left/ }),
        ).toBeTruthy();
        expect(
            within(menu).getByRole('menuitem', { name: /Move right/ }),
        ).toBeTruthy();
        expect(
            within(menu).getByRole('menuitem', { name: 'Archive list' }),
        ).toBeTruthy();
        expect(
            within(menu).getByRole('menuitem', { name: 'Delete list' }),
        ).toBeTruthy();

        // A lone list cannot move: both move items are disabled.
        expect(
            within(menu)
                .getByRole('menuitem', { name: /Move left/ })
                .getAttribute('aria-disabled'),
        ).toBe('true');
        expect(
            within(menu)
                .getByRole('menuitem', { name: /Move right/ })
                .getAttribute('aria-disabled'),
        ).toBe('true');
    });

    it('moves a collapsed list up from its chip menu (F77)', async () => {
        const first = await createList('Shed');
        const second = await createList('Homelab');
        const user = userEvent.setup();
        render(
            <Chips
                lists={[BASE, chip(first), chip(second)]}
                namedLists={[chip(first), chip(second)]}
            />,
        );

        await user.click(
            screen.getByRole('button', {
                name: 'More options for the Homelab list',
            }),
        );
        const menu = await screen.findByRole('menu');
        await user.click(
            within(menu).getByRole('menuitem', { name: /Move up/ }),
        );

        await waitFor(async () =>
            expect((await queryLists()).map((list) => list.name)).toEqual([
                'Homelab',
                'Shed',
            ]),
        );
    });

    it('keeps the base Someday chip without a menu', async () => {
        const list = await createList('Ideas');
        render(<Chips lists={[BASE, chip(list)]} namedLists={[chip(list)]} />);

        expect(
            screen.queryAllByRole('button', { name: /More options/ }),
        ).toHaveLength(1);
    });

    it('offers the note menu items on a note chip (F77)', async () => {
        const list = await createList('Ideas');
        await convertListToNote(list.id);
        const note = (await queryLists())[0];
        const user = userEvent.setup();
        render(<Chips lists={[BASE, chip(note)]} namedLists={[chip(note)]} />);

        // The note label needs the live list query to resolve first.
        const trigger = await screen.findByRole('button', {
            name: 'More options for note “Ideas”',
        });
        await user.click(trigger);
        const menu = await screen.findByRole('menu');
        expect(
            within(menu).getByRole('menuitem', { name: 'Add picture' }),
        ).toBeTruthy();
        expect(
            within(menu).getByRole('menuitem', { name: /Convert to tasks/ }),
        ).toBeTruthy();
        expect(
            within(menu).getByRole('menuitem', { name: 'Copy note text' }),
        ).toBeTruthy();
        expect(
            within(menu).getByRole('menuitem', { name: 'Archive note' }),
        ).toBeTruthy();
        expect(
            within(menu).getByRole('menuitem', { name: 'Delete note' }),
        ).toBeTruthy();
    });

    it('turns the chip menu into its drag grip on a phone in move mode (F87, F88)', async () => {
        const list = await createList('Ideas');
        setViewportWidth(390); // Below the planner's desktop breakpoint.

        // In move mode the chip's ⋮ becomes its grip, like the Week page's
        // task rows: it drags the list, and the browser must not take the
        // press for a scroll (touch-action: none), or nothing moves.
        render(
            <Chips
                lists={[BASE, chip(list)]}
                namedLists={[chip(list)]}
                moving
            />,
        );
        const grip = screen.getByRole('button', {
            name: 'More options for the Ideas list',
        });
        expect(grip.closest('[data-collapsed-lists]')).not.toBeNull();
        expect(grip.hasAttribute('data-list-grip')).toBe(true);
        expect(grip.className).toContain('touch-none');
        // The keyboard handle stays sr-only: there is one visible grip.
        expect(
            screen
                .getByRole('button', { name: 'Move the Ideas list' })
                .className.includes('sr-only'),
        ).toBe(true);

        // Out of move mode the ⋮ is a plain menu button again.
        cleanup();
        render(<Chips lists={[BASE, chip(list)]} namedLists={[chip(list)]} />);
        const menu = screen.getByRole('button', {
            name: 'More options for the Ideas list',
        });
        expect(menu.hasAttribute('data-list-grip')).toBe(false);
        expect(menu.className).not.toContain('touch-none');
    });
});
