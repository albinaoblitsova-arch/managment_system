import type { EventCallable, Store } from 'effector';
import { createEvent, merge, sample } from 'effector';

import { or } from 'patronum';

import type { DisclosureModel } from '~/store/shared/disclosure';
import { createDisclosure } from '~/store/shared/disclosure';
import type { TaskRangeUpdateModel } from '~/store/task-actions/task-range-update';
import { createTaskRangeUpdateModel } from '~/store/task-actions/task-range-update';
import { createVacationRangeUpdateModel } from '~/store/vacations/dates-update';

import { TaskType } from '~/types/task/TaskType';

import { NullableISODateIso } from '~/utils/opaque/iso-date';

import type { TaskDetailsActionFactory } from '../shared';

type CurrentTaskUpdateRangeInitiatedParams = {
    startDate: Date | null;
    dueDate: Date | null;
};

type CurrentTaskUpdateRangeModel = {
    updateInitiated: EventCallable<CurrentTaskUpdateRangeInitiatedParams>;
    $range: Store<{ startDate: Date | null; dueDate: Date | null }>;
    taskRangeDropdown: DisclosureModel;
};

type TaskUpdateRangeModel = {
    updateInitiated: TaskRangeUpdateModel['taskRangeUpdateInitiated'];
};

type TaskDetailsUpdateRangeModel = {
    task: CurrentTaskUpdateRangeModel;
    subtask: TaskUpdateRangeModel;
};

export const createTaskDetailsUpdateRangeModel: TaskDetailsActionFactory<
    TaskDetailsUpdateRangeModel
> = ({ $currentTask, currentTaskValidated }) => {
    const currentTaskRangeUpdateInitiated = createEvent<CurrentTaskUpdateRangeInitiatedParams>();

    const taskRangeUpdateModel = createTaskRangeUpdateModel();
    const taskRangeDropdown = createDisclosure(false);

    const subtaskRangeUpdateModel = createTaskRangeUpdateModel();
    const vacationUpdateDatesModel = createVacationRangeUpdateModel();

    sample({
        clock: currentTaskRangeUpdateInitiated,
        source: currentTaskValidated,
        filter: task => task.type !== TaskType.Vacation,
        fn: ({ id }, params) => ({ ...params, taskId: id }),
        target: taskRangeUpdateModel.taskRangeUpdateInitiated,
    });

    sample({
        clock: currentTaskRangeUpdateInitiated,
        source: currentTaskValidated,
        filter: (task, { startDate, dueDate }) =>
            task.type === TaskType.Vacation && startDate !== null && dueDate !== null,
        fn: ({ id }, params) => ({ ...params, taskId: id }),
        target: vacationUpdateDatesModel.taskRangeUpdateInitiated,
    });

    const updateTask = merge([
        sample({
            clock: taskRangeUpdateModel.taskRangeUpdateSucceed,
            fn: ({ result }) => result,
        }),
        sample({
            clock: vacationUpdateDatesModel.taskRangeUpdateSucceed,
            fn: ({ result }) => result,
        }),
    ]);

    const updateSubtask = sample({
        clock: subtaskRangeUpdateModel.taskRangeUpdateSucceed,
        fn: ({ result }) => result,
    });

    return {
        $isUpdating: or(
            taskRangeUpdateModel.$isUpdating,
            subtaskRangeUpdateModel.$isUpdating,
            vacationUpdateDatesModel.$isUpdating,
        ),
        task: {
            updateInitiated: currentTaskRangeUpdateInitiated,
            $range: $currentTask.map(task => ({
                startDate: NullableISODateIso.from(task?.startDate ?? null),
                dueDate: NullableISODateIso.from(task?.dueDate ?? null),
            })),
            taskRangeDropdown,
        },
        subtask: {
            updateInitiated: subtaskRangeUpdateModel.taskRangeUpdateInitiated,
        },

        updateTask,
        updateSubtask,

        refresh: merge([
            taskRangeUpdateModel.taskRangeUpdateFinishedFinally,
            subtaskRangeUpdateModel.taskRangeUpdateFinishedFinally,
            vacationUpdateDatesModel.taskRangeUpdateFinishedFinally,
        ]),

        abortRefresh: merge([
            taskRangeUpdateModel.taskRangeUpdateStarted,
            subtaskRangeUpdateModel.taskRangeUpdateStarted,
            vacationUpdateDatesModel.taskRangeUpdateStarted,
        ]),
    };
};
