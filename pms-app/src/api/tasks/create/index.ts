import { declareParams } from '@farfetched/core';

import { CREATE_TASK } from '~/graphql/tasks';

import type { CreateTaskInput } from './lib';

import { createGraphqlMutation } from '../../base';
import { TaskCreateResponseContract } from '../contracts';
import { taskDetailsDTOToTaskFull } from '../lib';

/** @public */
export const createCreateTaskMutation = () =>
    createGraphqlMutation({
        params: declareParams<CreateTaskInput>(),
        request: {
            query: CREATE_TASK,
            variables: data => ({ task: { ...data, is_bug_on_prod: false } }),
        },
        response: {
            contract: TaskCreateResponseContract,
            mapData: ({ result }) => taskDetailsDTOToTaskFull(result.createTask),
        },
    });
