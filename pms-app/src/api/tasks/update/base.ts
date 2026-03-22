import type { Json } from '@farfetched/core';
import { declareParams } from '@farfetched/core';

import { createGraphqlMutation } from '~/api/base';

import type { ISODate } from '~/utils/opaque/iso-date';

import { UPDATE_TASK_BY_ID } from '~/graphql/tasks';

import { TaskUpdateResponseContract } from '../contracts';
import { taskDetailsDTOToTaskFull } from '../lib';

type UpdateTaskInput = {
    name?: string;
    description?: string;
    due_date?: ISODate | null;
    start_date?: ISODate | null;
    status?: string | null;
    estimate?: number | null;
    project_id?: string | null;

    update_children_status?: boolean; // default: false
};
export const createTaskUpdateMutation = <Params extends { id: string } & Partial<UpdateTaskInput>>(
    variables?: (params: Params) => Json,
) =>
    createGraphqlMutation({
        params: declareParams<Params>(),
        request: {
            query: UPDATE_TASK_BY_ID,
            variables: variables ?? (({ id, ...task }) => ({ id, task })),
        },
        response: {
            contract: TaskUpdateResponseContract,
            mapData: ({ result }) => taskDetailsDTOToTaskFull(result.updateTask),
        },
    });
