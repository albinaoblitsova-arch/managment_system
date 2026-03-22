import { declareParams } from '@farfetched/core';

import { GET_MY_TASKS, GET_TASK_BY_ID, GET_TASKS_BY_NAME } from '~/graphql/tasks';

import { TaskDetailsResponseContract, TasksListResponseContract } from './contracts';
import { taskDetailsDTOToTaskFull, TaskListItemDTOToTask } from './lib';

import { createGraphqlQuery } from '../base';

export const createGetTasksByNameQuery = () =>
    createGraphqlQuery({
        params: declareParams<{ name: string }>(),
        request: {
            query: GET_TASKS_BY_NAME,
        },
        response: {
            contract: TasksListResponseContract,
            mapData: ({ result }) => result.tasks.data.map(TaskListItemDTOToTask),
        },
    });

export const createGetMyTasksQuery = () =>
    createGraphqlQuery({
        initialData: [],
        params: declareParams<{ assignee_id: string }>(),
        request: {
            query: GET_MY_TASKS,
            variables: params => ({ assignee_id: [params.assignee_id] }),
        },
        response: {
            contract: TasksListResponseContract,
            mapData: ({ result }) => result.tasks.data.map(TaskListItemDTOToTask),
        },
    });

export const createGetTaskByIdQuery = () =>
    createGraphqlQuery({
        params: declareParams<{ id: string }>(),
        request: {
            query: GET_TASK_BY_ID,
        },
        response: {
            contract: TaskDetailsResponseContract,
            mapData: ({ result }) => taskDetailsDTOToTaskFull(result.tasks.data[0]),
        },
    });
