import { declareParams } from '@farfetched/core';

import {
    GET_PROJECT_INFO,
    GET_PROJECT_TASKS,
    GET_PROJECTS,
    GET_PROJECTS_BY_NAME,
} from '~/graphql/projects';

import type { ProjectInfo, ProjectListItem } from './contracts';
import {
    GetProjectInfoResponseContract,
    GetProjectsResponseContract,
    GetProjectTasksResponseContract,
} from './contracts';
import type { GetProjectTasksParams } from './lib';
import {
    projectInfoDTOToProjectInfo,
    projectListItemDTOToProjectListItem,
    transformGetProjectTasksParams,
    transformGetProjectTasksResponse,
} from './lib';

import { createGraphqlQuery } from '../base';

export const getProjectsQuery = createGraphqlQuery({
    initialData: [],
    request: {
        query: GET_PROJECTS,
    },
    response: {
        contract: GetProjectsResponseContract,
        mapData: ({ result }): ProjectListItem[] =>
            result.projects.data.map(projectListItemDTOToProjectListItem),
    },
});

export const createGetProjectsByNameQuery = () =>
    createGraphqlQuery({
        initialData: [],
        params: declareParams<{ name: string }>(),
        request: {
            query: GET_PROJECTS_BY_NAME,
        },
        response: {
            contract: GetProjectsResponseContract,
            mapData: ({ result }): ProjectListItem[] =>
                result.projects.data.map(projectListItemDTOToProjectListItem),
        },
    });

export const initialProjectInfo: ProjectInfo = {
    id: '',
    name: '',
    isPrivate: false,
    space: {
        id: '',
        name: '',
        isPrivate: false,
    },
    folder: {
        id: '',
        name: '',
    },
    allowedTaskStatuses: [],
    allowedTaskTypes: [],
    members: [],
    description: null,
};

export const createGetProjectInfoQuery = () =>
    createGraphqlQuery({
        initialData: initialProjectInfo,
        params: declareParams<{ id: string }>(),
        request: {
            query: GET_PROJECT_INFO,
        },
        response: {
            contract: GetProjectInfoResponseContract,
            mapData: ({ result }): ProjectInfo =>
                projectInfoDTOToProjectInfo(result.projects.data[0]),
        },
    });

export const createGetProjectTasksQuery = () =>
    createGraphqlQuery({
        params: declareParams<GetProjectTasksParams>(),
        request: {
            query: GET_PROJECT_TASKS,
            variables: transformGetProjectTasksParams,
        },
        response: {
            contract: GetProjectTasksResponseContract,
            mapData: ({ result }) => transformGetProjectTasksResponse(result),
        },
    });

export type GetProjectTasksQuery = ReturnType<typeof createGetProjectTasksQuery>;
