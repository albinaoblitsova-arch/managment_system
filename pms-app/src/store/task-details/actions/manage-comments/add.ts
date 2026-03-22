import type { Event } from 'effector';
import { createEffect, createEvent, sample } from 'effector';
import { persist } from 'effector-storage/local';

import { zodContract } from '@farfetched/zod';
import { z } from 'zod';

import { appStarted } from '~/store/shared/app-started';
import { createField } from '~/store/shared/field';
import { createArrayKV } from '~/store/shared/kv/array';
import type { RecordKVUpsertParams } from '~/store/shared/kv/record';
import { createRecordKV, getValueFromRecordKVWithDefault } from '~/store/shared/kv/record';
import { enqueueSnackbarFx } from '~/store/shared/notistack';
import { createSafeGate } from '~/store/shared/safe-gate';

import type { AddCommentMutationParams } from '~/api/comments';
import { createAddCommentMutation } from '~/api/comments';

import type { TaskFull } from '~/types/task/TaskFull';

import { addCommentFailedSnackbarParams } from '~/utils/notifications/task/comments';

import type { Attachment } from './shared';

type NewCommentFieldGateProps = {
    clearContent?: () => void;
};

type NewCommentFieldSafeGateProps = Required<NewCommentFieldGateProps>;

export const createTaskDetailsAddCommentModel = (currentTaskValidated: Event<TaskFull>) => {
    const NewCommentFieldSafeGate = createSafeGate<
        NewCommentFieldGateProps,
        NewCommentFieldSafeGateProps
    >({
        isValid: (props): props is NewCommentFieldSafeGateProps => props.clearContent !== undefined,
    });

    const addCommentMutation = createAddCommentMutation();
    const addCommentInitiated = createEvent();

    const clearContentFx = createEffect(
        (clearContent: NewCommentFieldSafeGateProps['clearContent']) => {
            clearContent();
        },
    );

    const newCommentField = createField<string>('');
    const newCommentAttachments = createArrayKV<Attachment>({ initialValue: [] });

    const newCommentDraftsKV = createRecordKV<string>({
        initialValue: {},
        onCreate: kv => {
            persist({
                pickup: appStarted,
                store: kv,
                contract: zodContract(z.record(z.string(), z.string())),
                key: 'newCommentDrafts',
            });
        },
    });

    const newCommentFieldCleared = createEvent();

    sample({
        clock: sample({
            clock: NewCommentFieldSafeGate.gate.open,
            source: currentTaskValidated,
        }),
        source: newCommentDraftsKV.$kv,
        fn: (savedComments, task) =>
            getValueFromRecordKVWithDefault({
                kv: savedComments,
                key: task.id,
                defaultValue: '',
            }),
        target: newCommentField.change,
    });

    sample({
        clock: newCommentField.change,
        source: currentTaskValidated,
        fn: (task, comment): RecordKVUpsertParams<string> => ({ key: task.id, value: comment }),
        target: newCommentDraftsKV.upsert,
    });

    sample({
        clock: newCommentFieldCleared,
        source: currentTaskValidated,
        filter: NewCommentFieldSafeGate.gate.status,
        fn: ({ id }) => id,
        target: newCommentDraftsKV.remove,
    });
    sample({ clock: newCommentFieldCleared, target: newCommentField.reinit });

    const reinit = createEvent();

    sample({
        clock: sample({ clock: addCommentInitiated, source: currentTaskValidated }),
        source: newCommentField.$value,
        fn: (text, task): AddCommentMutationParams => ({
            task_id: task.id,
            text,
        }),
        target: addCommentMutation.start,
    });

    sample({
        clock: addCommentMutation.finished.success,
        source: NewCommentFieldSafeGate.validated,
        fn: ({ clearContent }) => clearContent,
        target: clearContentFx,
    });

    sample({
        clock: addCommentMutation.finished.success,
        target: [newCommentAttachments.reinit, newCommentFieldCleared],
    });

    sample({
        clock: addCommentMutation.finished.failure,
        fn: addCommentFailedSnackbarParams,
        target: enqueueSnackbarFx,
    });

    sample({
        clock: reinit,
        target: [newCommentAttachments.reinit, newCommentField.reinit],
    });

    return {
        NewCommentFieldGate: NewCommentFieldSafeGate.gate,
        newCommentField,
        newCommentAttachments,
        $isAdding: addCommentMutation.$pending,
        addCommentInitiated,

        addCommentMutation,
        reinit,
    };
};

export type TaskDetailsAddCommentModel = ReturnType<typeof createTaskDetailsAddCommentModel>;
