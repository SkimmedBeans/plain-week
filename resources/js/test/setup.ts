import 'fake-indexeddb/auto';
import { afterAll, vi } from 'vitest';

/**
 * Node >= 22 declares a native `localStorage` global (experimental
 * webstorage) that returns `undefined` unless `--localstorage-file` is set.
 * In this vitest + happy-dom + Node combination that accessor shadows any
 * DOM storage implementation: `localStorage` and `window.localStorage`
 * both read as `undefined` (verified by probing the global's own property
 * descriptor and its prototype chain). When the global is unusable, install
 * a minimal in-memory Storage so tests that touch storage work. On
 * environments where a real `localStorage` exists this is a no-op.
 */
function createMemoryStorage(): Storage {
    const values = new Map<string, string>();
    return {
        get length() {
            return values.size;
        },
        clear() {
            values.clear();
        },
        getItem(key: string) {
            return values.has(key) ? (values.get(key) as string) : null;
        },
        key(index: number) {
            return [...values.keys()][index] ?? null;
        },
        removeItem(key: string) {
            values.delete(key);
        },
        setItem(key: string, value: string) {
            values.set(key, String(value));
        },
    } as Storage;
}

if (typeof globalThis.localStorage === 'undefined') {
    const descriptor = Object.getOwnPropertyDescriptor(
        globalThis,
        'localStorage',
    );
    if (descriptor?.configurable !== false) {
        Object.defineProperty(globalThis, 'localStorage', {
            value: createMemoryStorage(),
            configurable: true,
            writable: true,
        });
    }
}

/**
 * Sonner unmounts a dismissed toast from a 200 ms `setTimeout` it never clears
 * (`TIME_BEFORE_UNMOUNT` in sonner's dist), started after two
 * `requestAnimationFrame` ticks. If a test file ends inside that window, the
 * timer fires after the DOM environment is torn down and React's setState
 * throws "window is not defined" as an unhandled error. Files that showed a
 * toast wait it out here, while `window` still exists. This hook is
 * registered first, so it runs after each file's own `afterAll`.
 */
const SONNER_SETTLE_MS = 400;

afterAll(async () => {
    if (typeof window === 'undefined') {
        return;
    }

    // Same module instance as the test file's, so its history is shared.
    const { toast } = await import('sonner');

    if (toast.getHistory().length === 0) {
        return;
    }

    vi.useRealTimers();
    await new Promise((resolve) => setTimeout(resolve, SONNER_SETTLE_MS));
});
