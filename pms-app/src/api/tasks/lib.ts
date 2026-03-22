import * as A from 'fp-ts/Array';

import type { CustomField } from '~/types/task/CustomField';
import type { HomeTask, Task } from '~/types/task/Task';
import type { TaskFull } from '~/types/task/TaskFull';
import type { TaskStatusNew } from '~/types/task/TaskStatus';

import { colorPairs } from '~/utils/taskStatusUtils';
import { getAllowedStatuses, getIsMilestoneProperty } from '~/utils/taskUtils';

import type {
    TaskChildDTO,
    TaskCustomFieldDTO,
    TaskDetailsDTO,
    TaskListItemDTO,
} from './contracts';

import { nullableUserBaseDTOToShortUserInfo, userBaseDTOToShortUserInfo } from '../user/lib';

export const mapTaskStatus = (status: string, allowedStatuses: string[]): TaskStatusNew => {
    const normalizedStatus = status.trim().toLowerCase();
    const normalizedAllowedStatuses = allowedStatuses.map(s => s.trim().toLowerCase());

    const statusIndex = normalizedAllowedStatuses.indexOf(normalizedStatus);
    const noop = {
        name: status,
        color: '#808080', // Серый цвет по умолчанию
        textColor: '#FFFFFF',
    };
    if (statusIndex === -1) {
        console.warn(`Unknown status: ${status}. Using default color.`);
        return noop;
    }

    const colorIndex = statusIndex % colorPairs.length;
    const color = colorPairs[colorIndex];

    if (color === undefined) return noop;

    const mappedStatus = {
        name: status,
        color: color[0],
        textColor: color[1],
    };

    return mappedStatus;
};

export const TaskListItemDTOToTask = (taskDTO: TaskListItemDTO): HomeTask => ({
    id: taskDTO.id.toString(),
    name: taskDTO.name,
    totalTime: taskDTO.total_time_recorded,
    status: mapTaskStatus(taskDTO.status, taskDTO.project.allowedTaskStatuses),
    startDate: taskDTO.start_date,
    dueDate: taskDTO.due_date,
    estimate: taskDTO.estimate,
    allowedTaskStatuses: getAllowedStatuses(
        taskDTO.project.allowedTaskStatuses,
        taskDTO.disallowed_statuses,
    ),
    allowedTaskTypes: taskDTO.project.allowedTaskTypes,
    type: taskDTO.type,
    isMilestone: getIsMilestoneProperty(taskDTO.parent_id, taskDTO.children.length),
    specialActionPermissions: taskDTO.special_action_permissions,
});

const mapCustomFields = A.map<TaskCustomFieldDTO, CustomField>(field => ({
    type: field.type,
    name: field.name,
    value: field.value ?? '',
    options: field.options ?? [],
}));

const mapChildTaskDTO = (
    child: TaskChildDTO,
    parentId: string,
    allowedTaskStatuses: string[],
    allowedTaskTypes: string[],
): Task => ({
    id: child.id.toString(),
    name: child.name,
    type: child.type,
    isMilestone: false,
    status: mapTaskStatus(child.status, allowedTaskStatuses),
    startDate: child.start_date ?? null,
    createdAt: child.created_at,
    dueDate: child.due_date ?? null,
    estimate: child.estimate ?? null,
    timeSpent: child.total_time_recorded ?? 0,
    totalTime: 0,
    assignee: child.assignees.map(userBaseDTOToShortUserInfo),
    children: [],
    parentId,
    customFields: mapCustomFields(child.customFields),
    allowedTaskStatuses: getAllowedStatuses(allowedTaskStatuses, child.disallowed_statuses),
    allowedTaskTypes,
    parent: child.parent
        ? {
              id: child.parent.id,
              name: child.parent.name,
          }
        : null,
    specialActionPermissions: child.special_action_permissions,
});

/** @public */
export const taskDetailsDTOToTaskFull = (taskDetailsDTO: TaskDetailsDTO): TaskFull => ({
    id: taskDetailsDTO.id.toString(),
    name: taskDetailsDTO.name,
    type: taskDetailsDTO.type,
    isMilestone: getIsMilestoneProperty(
        taskDetailsDTO.parent?.id ?? null,
        taskDetailsDTO.children.length,
    ),
    description: taskDetailsDTO.description,
    dueDate: taskDetailsDTO.due_date,
    startDate: taskDetailsDTO.start_date,
    estimate: taskDetailsDTO.estimate,
    timeSpent: taskDetailsDTO.total_time_recorded ?? 0,
    author: nullableUserBaseDTOToShortUserInfo(taskDetailsDTO.author),
    createdAt: taskDetailsDTO.created_at,
    totalTime: 0,
    status: mapTaskStatus(taskDetailsDTO.status, taskDetailsDTO.project.allowedTaskStatuses),
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    assignee: (taskDetailsDTO.assignees ?? []).map(userBaseDTOToShortUserInfo),
    project: {
        id: taskDetailsDTO.project.id,
        name: taskDetailsDTO.project.name,
        space: {
            id: taskDetailsDTO.project.space.id,
            name: taskDetailsDTO.project.space.name,
            isPrivate: taskDetailsDTO.project.space.is_private,
        },
        allowedTaskStatuses:
            // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
            taskDetailsDTO.project.allowedTaskStatuses.map(status =>
                mapTaskStatus(status, taskDetailsDTO.project.allowedTaskStatuses),
            ) ?? [],
        allowedTaskTypes: taskDetailsDTO.project.allowedTaskTypes,
        isPrivate: taskDetailsDTO.project.is_private,
    },
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    comments: (taskDetailsDTO.comments ?? []).map(comment => ({
        id: comment.id,
        text: comment.text,
        datetime: comment.datetime,
        author: userBaseDTOToShortUserInfo(comment.author),
    })),

    children: taskDetailsDTO.children.map(child =>
        mapChildTaskDTO(
            child,
            taskDetailsDTO.id.toString(),
            taskDetailsDTO.project.allowedTaskStatuses,
            taskDetailsDTO.project.allowedTaskTypes,
        ),
    ),
    weeekId: taskDetailsDTO.weeek_id?.toString() ?? null,
    parentId: taskDetailsDTO.parent?.id ?? null,
    time_recorded_by_users: taskDetailsDTO.time_recorded_by_users.map(({ user, ...rest }) => ({
        user: userBaseDTOToShortUserInfo(user),
        ...rest,
    })),
    parent: taskDetailsDTO.parent
        ? {
              id: taskDetailsDTO.parent.id,
              name: taskDetailsDTO.parent.name,
          }
        : null,
    allowedTaskStatuses: getAllowedStatuses(
        taskDetailsDTO.project.allowedTaskStatuses,
        taskDetailsDTO.disallowed_statuses,
    ),
    allowedTaskTypes: taskDetailsDTO.project.allowedTaskTypes,
    isBugOnProduction: taskDetailsDTO.is_bug_on_prod,
    customFields: mapCustomFields(taskDetailsDTO.customFields),
    specialActionPermissions: taskDetailsDTO.special_action_permissions,
    validationErrors: taskDetailsDTO.validation_errors,
});
