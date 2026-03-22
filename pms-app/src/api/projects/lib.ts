import * as A from 'fp-ts/Array';
import { constNull, pipe } from 'fp-ts/function';
import * as O from 'fp-ts/Option';

import type { Condition } from '~/types/project/ProjectFilters';
import { ConditionType } from '~/types/project/ProjectFilters';
import type { Task } from '~/types/task/Task';
import type { TaskStatusNew } from '~/types/task/TaskStatus';
import { BackendStatusClosed } from '~/types/task/TaskStatus';

import { getAllowedStatuses } from '~/utils/taskUtils';
import { getUserTag } from '~/utils/userUtils';

import type {
    GetProjectTasksResponse,
    ProjectInfo,
    ProjectInfoDTO,
    ProjectListItem,
    ProjectListItemDTO,
    ProjectSpace,
    ProjectSpaceDTO,
    ProjectTaskItemDTO,
    TaskFiltersDto,
} from './contracts';
import { OperatorSet } from './contracts';

import { mapTaskStatus } from '../tasks/lib';
import { userBaseDTOToShortUserInfo } from '../user/lib';

export const projectSpaceDTOToProjectSpace = (space: ProjectSpaceDTO | null): ProjectSpace | null =>
    pipe(
        space,
        O.fromNullable,
        O.map(({ id, is_private, name }) => ({
            id,
            name,
            isPrivate: is_private ?? false,
        })),
        O.getOrElseW(() => null),
    );

export const projectAllowedTaskStatusesDTOToProjectAllowedTaskStatuses = (
    statuses: string[] | null,
): TaskStatusNew[] =>
    pipe(
        statuses,
        O.fromNullable,
        O.map(list =>
            pipe(
                list,
                A.map(status => mapTaskStatus(status, list)),
            ),
        ),
        O.getOrElseW(() => []),
    );

export const projectListItemDTOToProjectListItem = (
    project: ProjectListItemDTO,
): ProjectListItem => ({
    id: project.id,
    name: project.name,
    space: projectSpaceDTOToProjectSpace(project.space),
    folder: project.folder,
    isPrivate: project.is_private,
    allowedTaskStatuses: projectAllowedTaskStatusesDTOToProjectAllowedTaskStatuses(
        project.allowedTaskStatuses,
    ),
    allowedTaskTypes: project.allowedTaskTypes ?? [],
});

export const projectInfoDTOToProjectInfo = (project: ProjectInfoDTO): ProjectInfo => ({
    ...projectListItemDTOToProjectListItem(project),
    members: project.members.map(userBaseDTOToShortUserInfo),
    description: project.description,
});

export type GetProjectTasksParams = {
    projectId: string;
    showClosed: boolean;
    conditions: Condition[];
    showLastComment: boolean;
};

export const transformGetProjectTasksParams = (params: GetProjectTasksParams) => {
    const { projectId, showClosed, conditions, showLastComment } = params;

    const filters: TaskFiltersDto = { project_id: [projectId] };

    if (!showClosed)
        filters.status = { operator: OperatorSet.NotIn, values: [BackendStatusClosed] };
    for (const condition of conditions) {
        if (condition.type === null || condition.value === null) continue;

        switch (condition.type) {
            case ConditionType.Status:
                filters.status = { operator: condition.operator, values: condition.value };
                break;
            case ConditionType.Assignee:
                filters.assignee_id = condition.value;
                break;
            case ConditionType.Author:
                filters.author_id = condition.value;
                break;
            case ConditionType.Deadline:
                filters.due_date = { operator: condition.operator, date: condition.value };
                break;
            case ConditionType.CreatedAt:
                filters.start_date = { operator: condition.operator, date: condition.value };
                break;
            case ConditionType.Salesman:
                filters.cf_people_salesman = condition.value;
                break;
            case ConditionType.Manager:
                filters.cf_people_manager = condition.value;
                break;
            case ConditionType.TaskType:
                filters.cf_dropdown_task_type = {
                    operator: condition.operator,
                    values: condition.value,
                };
                break;
            default:
                console.error('Unknown condition type', condition);
                break;
        }
    }

    return {
        filters,
        projectId,
        showLastComment,
    };
};

const projectTaskItemDTOToTask = (
    task: ProjectTaskItemDTO,
    allowedTaskStatuses: string[],
    allowedTaskTypes: string[],
): Task => {
    const taskInfo: Task = {
        id: task.id,
        name: task.name,
        type: task.type,
        isMilestone: task.children !== undefined && task.children.length > 0,
        status: mapTaskStatus(task.status, allowedTaskStatuses),
        startDate: task.start_date,
        createdAt: task.created_at,
        dueDate: task.due_date,
        estimate: task.estimate,
        timeSpent: task.total_time_recorded,
        totalTime: 0,
        assignee: task.assignees.map(assignee => ({
            id: assignee.id,
            name: assignee.name,
            avatarUrl: assignee.avatar_url,
            guild: null,
            deactivatedAt: assignee.deactivated_at,
            tag: getUserTag(assignee),
        })),
        children: [],
        parentId: task.parent_id,
        parent: null,
        allowedTaskStatuses: getAllowedStatuses(allowedTaskStatuses, task.disallowed_statuses),
        allowedTaskTypes,
        customFields: task.customFields.map(customField => ({
            name: customField.name,
            value: customField.value ?? '',
            type: customField.type,
            options: customField.options ?? [],
        })),
        lastComment: pipe(
            task.lastComment,
            O.fromNullable,
            O.map(({ author, ...rest }) => ({
                ...rest,
                author: userBaseDTOToShortUserInfo(author),
            })),
            O.getOrElseW(constNull),
        ),
        specialActionPermissions: task.special_action_permissions,
    };

    if (task.children && task.children.length > 0) {
        taskInfo.children = task.children.map(child =>
            projectTaskItemDTOToTask(child, allowedTaskStatuses, allowedTaskTypes),
        );
    }

    return taskInfo;
};

export const transformGetProjectTasksResponse = (response: GetProjectTasksResponse): Task[] => {
    const { tasks, projects } = response;

    const allowedTaskStatuses = projects.data[0]?.allowedTaskStatuses ?? [];
    const allowedTaskTypes = projects.data[0]?.allowedTaskTypes ?? [];

    return tasks.data.map(task =>
        projectTaskItemDTOToTask(task, allowedTaskStatuses, allowedTaskTypes),
    );
};
