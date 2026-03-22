import type { Event, EventCallable, Store } from 'effector';
import { createApi, createEvent, createStore, sample } from 'effector';
import { persist } from 'effector-storage/local';

type TaskDetailsHideNearlyExceededWarningModelParams = Readonly<{
    currentTaskId: Event<{ id: string }>;
}>;

type TaskDetailsHideNearlyExceededWarningModel = Readonly<{
    $isNearlyExceededWarningHidden: Store<boolean>;
    hideNearlyExceededWarning: EventCallable<void>;
    showNearlyExceededWarning: EventCallable<void>;
}>;

export const createTaskHideNearlyExceededWarningModel = ({
    currentTaskId,
}: TaskDetailsHideNearlyExceededWarningModelParams): TaskDetailsHideNearlyExceededWarningModel => {
    const $tasksWithHiddenWarnings = createStore<readonly string[]>([]);

    const $isNearlyExceededWarningHidden = createStore<boolean>(false);
    const hideNearlyExceededWarning = createEvent();
    const showNearlyExceededWarning = createEvent();

    const { hide, show } = createApi($tasksWithHiddenWarnings, {
        hide: (taskIds, hideTaskId: string) => [...taskIds, hideTaskId],
        show: (taskIds, showTaskId: string) => taskIds.filter(taskId => taskId !== showTaskId),
    });

    sample({
        clock: $tasksWithHiddenWarnings,
        source: currentTaskId,
        fn: (currentTask, taskIds) => taskIds.some(taskId => taskId === currentTask.id),
        target: $isNearlyExceededWarningHidden,
    });

    persist({
        pickup: currentTaskId, // ??
        store: $tasksWithHiddenWarnings,
        key: 'tasksWithHiddenNearlyExceededWarnings',
    });

    sample({
        clock: hideNearlyExceededWarning,
        source: currentTaskId,
        fn: task => task.id,
        target: hide,
    });

    sample({
        clock: showNearlyExceededWarning,
        source: currentTaskId,
        fn: task => task.id,
        target: show,
    });

    return {
        $isNearlyExceededWarningHidden,
        hideNearlyExceededWarning,
        showNearlyExceededWarning,
    };
};
