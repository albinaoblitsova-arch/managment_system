import { declareParams } from '@farfetched/core';

import { createGraphqlMutation } from '~/api/base';
import { TaskCopyResponseContract } from '~/api/tasks/contracts';
import { taskDetailsDTOToTaskFull } from '~/api/tasks/lib';

import { COPY_TASK } from '~/graphql/tasks';

export type CopyTaskInput = Readonly<{
    copy_assignees?: boolean;
    copy_comments?: boolean;
    copy_custom_fields?: boolean;
    copy_dates?: boolean;
    copy_estimate?: boolean;
    copy_subtasks?: boolean;
    new_name?: string;
    task_id: string;
}>;

export const createCopyTaskMutation = () =>
    createGraphqlMutation({
        params: declareParams<CopyTaskInput>(),
        request: {
            query: COPY_TASK,
            variables: ({ task_id, ...input }) => ({ input: { ...input, task_id } }),
        },
        response: {
            contract: TaskCopyResponseContract,
            mapData: ({ result }) => taskDetailsDTOToTaskFull(result.copyTask),
        },
    });
