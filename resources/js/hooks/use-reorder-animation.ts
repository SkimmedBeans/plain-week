import { useCallback, useRef } from 'react';

/** How long an item takes to slide to its new place (F89). */
export const REORDER_ANIMATION_MS = 180;

type Place = { left: number; top: number };

function prefersReducedMotion(): boolean {
    return (
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
}

/** Where each child sits, relative to the container (scrolling ignored). */
function placesOf(container: HTMLElement): Map<Element, Place> {
    const origin = container.getBoundingClientRect();
    const places = new Map<Element, Place>();

    for (const child of container.children) {
        const rect = child.getBoundingClientRect();
        places.set(child, {
            left: rect.left - origin.left,
            top: rect.top - origin.top,
        });
    }

    return places;
}

/**
 * Slides the container's children that changed place since `before` from
 * their old place to the new one (FLIP). New and removed children are left
 * alone, so typing a task, the swipe-to-delete slide (F16) and the drop line
 * are unchanged.
 */
export function slideMovedChildren(
    container: HTMLElement,
    before: Map<Element, Place>,
): Map<Element, Place> {
    const after = placesOf(container);

    after.forEach((place, child) => {
        const old = before.get(child);
        const dx = old ? old.left - place.left : 0;
        const dy = old ? old.top - place.top : 0;

        if (
            !old ||
            (Math.abs(dx) < 1 && Math.abs(dy) < 1) ||
            typeof (child as HTMLElement).animate !== 'function'
        ) {
            return;
        }

        (child as HTMLElement).animate(
            [
                { transform: `translate(${dx}px, ${dy}px)` },
                { transform: 'translate(0, 0)' },
            ],
            { duration: REORDER_ANIMATION_MS, easing: 'ease-out' },
        );
    });

    return after;
}

/**
 * A ref callback that animates reordering inside a container (F89): after a
 * drop, a menu move or a write from another device, its direct children
 * slide to their new places instead of jumping. It watches the container's
 * child list, so only changes that move, add or remove children animate.
 * Off with reduced motion and where the browser lacks MutationObserver or
 * Web Animations (tests).
 */
export function useReorderAnimation<T extends HTMLElement>(): (
    element: T | null,
) => void {
    const observer = useRef<MutationObserver | null>(null);
    const observed = useRef<T | null>(null);

    return useCallback((element: T | null) => {
        // An inline ref callback is called with null and then the same
        // element on every render: keep watching it, or the reorder that
        // render made would be missed. A null alone changes nothing (a
        // detached element's observer is simply never called again).
        if (element === null || element === observed.current) {
            return;
        }

        observer.current?.disconnect();
        observer.current = null;
        observed.current = element;

        if (
            typeof MutationObserver === 'undefined' ||
            typeof element.animate !== 'function' ||
            prefersReducedMotion()
        ) {
            return;
        }

        let places = placesOf(element);
        observer.current = new MutationObserver(() => {
            places = slideMovedChildren(element, places);
        });
        observer.current.observe(element, { childList: true });

        // A row that grows (wrapped text, an expanded list) moves the ones
        // below without a child-list change: keep the snapshot current so
        // the next reorder starts from where things really are.
        if (typeof ResizeObserver !== 'undefined') {
            const resize = new ResizeObserver(() => {
                places = placesOf(element);
            });
            resize.observe(element);
            const disconnect = observer.current.disconnect.bind(
                observer.current,
            );
            observer.current.disconnect = () => {
                disconnect();
                resize.disconnect();
            };
        }
    }, []);
}
