import { createEvent, sample } from 'effector';

import { createRecordKV } from '~/store/shared/kv/record';

type TaskNameChangeSubmittedPayload = {
    id: string;
    name: string;
};

type TaskNameEditStartedPayload = {
    id: string;
};

type TaskNameEditFinishedPayload = {
    id: string;
};

type TaskNameDraftEditedPayload = {
    id: string;
    name: string;
};

export const createTaskItemNameUpdateModel = () => {
    const taskNameDraftsKv = createRecordKV<string>({ initialValue: {} });
    const taskNamesEditingKv = createRecordKV<boolean>({ initialValue: {} });

    const taskNameEditStarted = createEvent<TaskNameEditStartedPayload>();
    const taskNameDraftEdited = createEvent<TaskNameDraftEditedPayload>();
    const taskNameEditFinished = createEvent<TaskNameEditFinishedPayload>();
    const taskNameChangeSubmitted = createEvent<TaskNameChangeSubmittedPayload>();

    sample({
        clock: taskNameDraftEdited,
        fn: ({ id, name }) => ({ key: id, value: name }),
        target: taskNameDraftsKv.upsert,
    });

    sample({
        clock: taskNameEditStarted,
        fn: ({ id }) => ({ key: id, value: true }),
        target: taskNamesEditingKv.upsert,
    });

    sample({
        clock: [taskNameEditFinished, taskNameChangeSubmitted],
        fn: ({ id }) => id,
        target: [taskNamesEditingKv.remove, taskNameDraftsKv.remove],
    });

    return {
        taskNameDraftEdited,
        taskNameEditStarted,
        taskNameEditFinished,
        taskNameChangeSubmitted,

        $taskNameDrafts: taskNameDraftsKv.$kv,
        $taskNamesEditing: taskNamesEditingKv.$kv,
    };
};

export type TaskItemNameUpdateModel = ReturnType<typeof createTaskItemNameUpdateModel>;
