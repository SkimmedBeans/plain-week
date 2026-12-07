import { createContext, use } from 'react';

export const MobileTaskMoveContext = createContext({
    movingTasks: false,
    toggleMovingTasks: () => {},
    /** Turns move mode on without toggling (a held "more" button, F90). */
    startMovingTasks: () => {},
});

export function useMobileTaskMove() {
    return use(MobileTaskMoveContext);
}
