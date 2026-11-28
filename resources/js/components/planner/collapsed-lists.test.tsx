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
import { wipeLocalDatabase } from '@/lib/db/database';
import { convertListToNote, createList, queryLists } from '@/lib/db/lists';
import type { SomedayList } from '@/lib/db/types';

const WEEK_START = new Date(2026, 9, 12); // Monday 12 October 2026
const TODAY = '2026-10-14';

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
}: {
    lists: CollapsibleList[];
    namedLists: CollapsibleList[];
}) {
    return (
        <ScopePromptProvider>
            <CollapsedLists
                lists={lists}
                namedLists={namedLists}
                weekStart={WEEK_START}
                today={TODAY}
                onOpenTask={() => {}}
            />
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
});
