import { z } from 'zod';

export enum TaskGroupingType {
    ByStatus = 'ByStatus',
    ByAssignee = 'ByAssignee',
    ByPriority = 'ByPriority',
    ByTag = 'ByTag',
    ByDeadline = 'ByDeadline',
    ByTaskType = 'ByTaskType',
    ByManager = 'ByManager',
}

export const TaskGroupingTypeSchema = z.nativeEnum(TaskGroupingType);

export const TaskGroupingTypeView = {
    [TaskGroupingType.ByStatus]: 'По статусу',
    [TaskGroupingType.ByAssignee]: 'По исполнителю',
    [TaskGroupingType.ByTaskType]: 'По типу задачи',
    [TaskGroupingType.ByPriority]: 'По приоритету',
    [TaskGroupingType.ByTag]: 'По тегу',
    [TaskGroupingType.ByDeadline]: 'По дедлайну',
    [TaskGroupingType.ByManager]: 'По менеджеру',
};
