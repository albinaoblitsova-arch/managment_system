import * as A from 'fp-ts/Array';
import { flow } from 'fp-ts/function';
import * as O from 'fp-ts/Option';

import type { CustomField } from '~/types/task/CustomField';
import type { Task } from '~/types/task/Task';
import { TaskIndex, TaskLens } from '~/types/task/Task';

import { updateOrInsert } from '~/utils/array';

export type UpdateTaskCustomFieldParams = {
    id: string;
    name: string;
    value: CustomField['value'];
    onEmpty: () => CustomField;
};

export const updateTaskCustomFieldReducer = (
    kv: Task[],
    { id, name, value, onEmpty }: UpdateTaskCustomFieldParams,
) =>
    TaskIndex.index(id)
        .asTraversal()
        .modify(
            TaskLens('customFields').modify(
                flow(
                    O.fromNullable,
                    O.map(
                        updateOrInsert(
                            field => field.name === name,
                            item => ({ ...item, value }),
                            onEmpty,
                        ),
                    ),
                    O.getOrElse(flow(onEmpty, A.of)),
                ),
            ),
        )(kv);
