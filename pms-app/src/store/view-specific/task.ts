import { createEvent, sample } from 'effector';
import { createGate } from 'effector-react';

import { condition } from 'patronum';

import { setDefault, setInModal } from '../app-status';
import { $querySearchParams } from '../shared/routing/model';
import { navigateToSameSourceWithoutTaskIdFx } from '../shared/routing/task';

export const TaskPageGate = createGate();

export const $taskId = $querySearchParams.map(params => params.get('taskId'));
export const $isTaskOpened = $taskId.map(id => id !== null);

/** @public */
export const $nonEmptyTaskId = $taskId.map(id => id ?? '');

export const taskClosed = createEvent();

export const taskOpened = sample({
    clock: $taskId,
    filter: Boolean,
    fn: id => ({ id }),
});

sample({
    clock: taskClosed,
    target: navigateToSameSourceWithoutTaskIdFx,
});

condition({
    source: $isTaskOpened,
    if: $isTaskOpened,
    then: setInModal,
    else: setDefault,
});
