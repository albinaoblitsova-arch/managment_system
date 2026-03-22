import { declareParams } from '@farfetched/core';
import { z } from 'zod';

import { DELETE_TASK } from '~/graphql/tasks';

import { createGraphqlMutation } from '../../base';

type DeleteTaskMutationParams = {
    id: string;
};

export const createDeleteTaskMutation = () =>
    createGraphqlMutation({
        params: declareParams<DeleteTaskMutationParams>(),
        request: {
            query: DELETE_TASK,
        },
        response: {
            contract: z.object({
                deleteTask: z.boolean(),
            }),
        },
    });
