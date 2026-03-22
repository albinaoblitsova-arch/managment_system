import { Badge, Flex, Text } from '@mantine/core';

import type { ShortUserInfo } from '~/api/user/contracts';

import type { ProjectTaskGroup } from '~/types/project/ProjectTaskGroup';
import { SortDirection } from '~/types/SortDirection';
import type { Task } from '~/types/task/Task';
import type { TaskStatusNew } from '~/types/task/TaskStatus';
import { BackendStatusClosed } from '~/types/task/TaskStatus';
import { TaskGroupingType } from '~/types/TaskTypes';

import { getStringStatusText } from '~/utils/taskStatusUtils';

import { UserAvatar } from '~/components/UserAvatar';

const getTimeInfo = (tasks: Task[]) => ({
    timeSpent: tasks.reduce((acc, task) => acc + (task.timeSpent ?? 0), 0),
    estimate: tasks.reduce((acc, task) => acc + (task.estimate ?? 0), 0),
});

const foldTasksByStatus = (
    tasks: Task[],
    direction: SortDirection,
    statuses: TaskStatusNew[],
    showClosed: boolean,
): ProjectTaskGroup[] => {
    const tasksByStatus: Record<string, Task[]> = statuses.reduce<Record<string, Task[]>>(
        (acc, status) => {
            if (status.name !== BackendStatusClosed || showClosed) {
                acc[status.name] = [];
            }
            return acc;
        },
        {},
    );

    for (const task of tasks) {
        // eslint-disable-next-line no-prototype-builtins
        if (tasksByStatus.hasOwnProperty(task.status.name)) {
            tasksByStatus[task.status.name]?.push(task);
        } else {
            console.warn(`Invalid task status: ${task.status.name}`);
        }
    }

    return Object.entries(tasksByStatus)
        .map(([status, tasksList]) => ({
            tasks: tasksList,
            id: status,
            title: status,
            kind: TaskGroupingType.ByStatus,
            widget: (
                <Badge
                    style={{
                        backgroundColor: statuses.find(found => found.name === status)?.color,
                    }}
                >
                    {getStringStatusText(status)}
                </Badge>
            ),
            // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
            props: statuses.find(found => found.name === status)!,
            timeInfo: getTimeInfo(tasksList),
        }))
        .sort((a, b) => {
            if (direction === SortDirection.ASC) {
                return (
                    statuses.findIndex(status => status.name === a.id) -
                    statuses.findIndex(status => status.name === b.id)
                );
            }
            return (
                statuses.findIndex(status => status.name === b.id) -
                statuses.findIndex(status => status.name === a.id)
            );
        });
};

const getCustomFieldValue = (task: Task, fieldName: string): string | undefined => {
    if (!task.customFields) return undefined; // Добавлена проверка на наличие customFields

    const field = task.customFields.find(({ name }) => name === fieldName);
    return field?.value;
};

const foldTasksByTaskType = (tasks: Task[], direction: SortDirection): ProjectTaskGroup[] => {
    const tasksByTaskType: Record<string, Task[]> = {};

    // Группируем задачи по типу задачи
    for (const task of tasks) {
        const taskType = getCustomFieldValue(task, 'cf_dropdown_task_type') ?? 'Undefined';
        tasksByTaskType[taskType] ??= [];
        tasksByTaskType[taskType].push(task);
    }

    return Object.entries(tasksByTaskType)
        .map(([taskType, tasksList]) => ({
            tasks: tasksList,
            id: taskType,
            title: taskType,
            kind: TaskGroupingType.ByTaskType,
            widget: <Badge>{taskType}</Badge>,
            props: null,
            timeInfo: getTimeInfo(tasksList),
        }))
        .sort((a, b) => {
            if (direction === SortDirection.ASC) {
                return a.title.localeCompare(b.title);
            }
            return b.title.localeCompare(a.title);
        });
};

const foldTasksByAssignee = (tasks: Task[], direction: SortDirection): ProjectTaskGroup[] => {
    const tasksByAssignee: Record<string, { tasks: Task[]; user: ShortUserInfo | null }> = {};

    tasksByAssignee.Unassigned = { tasks: [], user: null };

    for (const task of tasks) {
        if (task.assignee.length === 0) {
            tasksByAssignee.Unassigned.tasks.push(task);
        } else {
            for (const assignee of task.assignee) {
                const key = assignee.name;
                tasksByAssignee[key] ??= { tasks: [], user: assignee };
                tasksByAssignee[key].tasks.push(task);
            }
        }
    }

    return Object.entries(tasksByAssignee)
        .map(([id, item]) => {
            if (item.user) {
                return {
                    id,
                    kind: TaskGroupingType.ByAssignee,
                    title: item.user.name,
                    tasks,
                    widget: (
                        <Flex gap="sm" align="center">
                            <UserAvatar name={item.user.name} src={item.user.avatarUrl} />
                            <Text size="sm" fw={500}>
                                {item.user.name}
                            </Text>
                        </Flex>
                    ),
                    props: item.user,
                    timeInfo: getTimeInfo(tasks),
                };
            }
            return {
                id: 'Unassigned',
                kind: TaskGroupingType.ByAssignee,
                title: 'Unassigned',
                tasks: item.tasks,
                widget: <UserAvatar />,
                props: null,
                timeInfo: getTimeInfo(item.tasks),
            };
        })
        .sort((a, b) => {
            if (direction === SortDirection.ASC) {
                return a.id.localeCompare(b.id);
            }
            return b.id.localeCompare(a.id);
        });
};

const groupByNone = (tasks: Task[]): ProjectTaskGroup[] => [
    {
        id: 'All',
        kind: TaskGroupingType.ByStatus,
        title: 'All',
        tasks,
        props: null,
        timeInfo: getTimeInfo(tasks),
    },
];

export const useTaskPresenter = (
    tasks: Task[],
    groupBy: TaskGroupingType | null,
    direction: SortDirection | null,
    selectedUserIds: string[],
    statuses: TaskStatusNew[],
    showClosed: boolean,
): ProjectTaskGroup[] => {
    let activeTasks = tasks;
    if (selectedUserIds.length > 0) {
        activeTasks = activeTasks.filter(task =>
            task.assignee.some(assignee => selectedUserIds.includes(assignee.id.toString())),
        );
    }

    if (!showClosed) {
        activeTasks = activeTasks.filter(task => task.status.name !== BackendStatusClosed);
    }

    if (groupBy === null || direction === null) {
        return groupByNone(activeTasks);
    }

    switch (groupBy) {
        case TaskGroupingType.ByAssignee:
            return foldTasksByAssignee(activeTasks, direction);
        case TaskGroupingType.ByTaskType: // Новый случай
            return foldTasksByTaskType(activeTasks, direction);
        case TaskGroupingType.ByStatus:
        default:
            return foldTasksByStatus(activeTasks, direction, statuses, showClosed);
    }
};
