// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vite-plus/test';
import { slideMovedChildren } from './use-reorder-animation';

function at(element: Element, top: number) {
    element.getBoundingClientRect = () =>
        ({ left: 0, top, width: 100, height: 40 }) as DOMRect;
}

describe('slideMovedChildren', () => {
    it('slides only the children that changed place, from where they were', () => {
        const container = document.createElement('div');
        at(container, 0);
        const spies = new Map<Element, ReturnType<typeof vi.fn>>();
        const make = () => {
            const child = document.createElement('div');
            const spy = vi.fn();
            spies.set(child, spy);
            child.animate = spy as unknown as HTMLElement['animate'];
            return child;
        };
        const [a, b, c] = [make(), make(), make()];
        container.append(a, b, c);
        const before = new Map<Element, { left: number; top: number }>([
            [a, { left: 0, top: 0 }],
            [b, { left: 0, top: 40 }],
            [c, { left: 0, top: 80 }],
        ]);

        // a moved to the end: b and c move up, a moves down.
        container.append(a);
        at(b, 0);
        at(c, 40);
        at(a, 80);
        const fresh = make();
        at(fresh, 120);
        container.append(fresh);

        const after = slideMovedChildren(container, before);

        expect(spies.get(a)).toHaveBeenCalledWith(
            [
                { transform: 'translate(0px, -80px)' },
                { transform: 'translate(0, 0)' },
            ],
            expect.objectContaining({ duration: 180 }),
        );
        expect(spies.get(b)).toHaveBeenCalledWith(
            [
                { transform: 'translate(0px, 40px)' },
                { transform: 'translate(0, 0)' },
            ],
            expect.anything(),
        );
        // A new child just appears.
        expect(spies.get(fresh)).not.toHaveBeenCalled();
        expect(after.get(a)).toEqual({ left: 0, top: 80 });
    });
});
