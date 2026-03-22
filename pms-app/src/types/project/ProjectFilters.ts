import { z } from 'zod';

import {
    OperatorComparison,
    OperatorComparisonSchema,
    OperatorSet,
    OperatorSetSchema,
} from '~/api/projects/contracts';

import { ISODateContract } from '~/utils/opaque/iso-date';

export enum ConditionType {
    Status = 'Status',
    Tag = 'Tag',
    Deadline = 'Deadline',
    Priority = 'Priority',
    Assignee = 'Assignee',
    Archived = 'Archived',
    CreatedAt = 'CreatedAt',
    Author = 'Author',
    ClosedAt = 'ClosedAt',
    Salesman = 'Salesman',
    Manager = 'Manager',
    TaskType = 'TaskType',
}

const ConditionTypeSchema = z.nativeEnum(ConditionType);

export const makeConditionType = (value: string | null): ConditionType | null => {
    if (value === null) return null;
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    return ConditionType[value as keyof typeof ConditionType] ?? null;
};

export const ConditionTypeLabels = {
    [ConditionType.Status]: 'Статус',
    [ConditionType.Tag]: 'Тег',
    [ConditionType.Deadline]: 'Дедлайн',
    [ConditionType.Priority]: 'Приоритет',
    [ConditionType.Assignee]: 'Исполнитель',
    [ConditionType.Archived]: 'Архивный',
    [ConditionType.CreatedAt]: 'Дата создания',
    [ConditionType.Author]: 'Автор',
    [ConditionType.ClosedAt]: 'Дата закрытия',
    [ConditionType.Salesman]: 'Salesman',
    [ConditionType.Manager]: 'Manager',
    [ConditionType.TaskType]: 'Тип задачи',
};

/** @public */
export const ConditionTypeOptionsSchema = z.object({
    value: ConditionTypeSchema,
    label: z.string(),
});
export type ConditionTypeOption = z.infer<typeof ConditionTypeOptionsSchema>;

// NOTE: Uncomment option when backend is ready
export const ConditionTypeOptions: ConditionTypeOption[] = [
    { value: ConditionType.Status, label: ConditionTypeLabels[ConditionType.Status] },
    // { value: ConditionType.Tag, label: ConditionTypeLabels[ConditionType.Tag] },
    { value: ConditionType.Deadline, label: ConditionTypeLabels[ConditionType.Deadline] },
    // { value: ConditionType.Priority, label: ConditionTypeLabels[ConditionType.Priority] },
    { value: ConditionType.Assignee, label: ConditionTypeLabels[ConditionType.Assignee] },
    // { value: ConditionType.Archived, label: ConditionTypeLabels[ConditionType.Archived] },
    { value: ConditionType.CreatedAt, label: ConditionTypeLabels[ConditionType.CreatedAt] },
    { value: ConditionType.Author, label: ConditionTypeLabels[ConditionType.Author] },
    // { value: ConditionType.ClosedAt, label: ConditionTypeLabels[ConditionType.ClosedAt] },
    { value: ConditionType.Salesman, label: ConditionTypeLabels[ConditionType.Salesman] },
    { value: ConditionType.Manager, label: ConditionTypeLabels[ConditionType.Manager] },
    { value: ConditionType.TaskType, label: ConditionTypeLabels[ConditionType.TaskType] },
];

/** @public */
export const OperatorOptionSchema = z.object({
    value: z.string(),
    label: z.string(),
});
type OperatorOption = z.infer<typeof OperatorOptionSchema>;

const OperatorSetLabels = {
    [OperatorSet.In]: 'Является',
    [OperatorSet.NotIn]: 'НЕ',
};

const OperatorComparisonLabels = {
    [OperatorComparison.Equal]: 'Равно',
    [OperatorComparison.NotEqual]: 'Не равно',
    [OperatorComparison.Greater]: 'Больше',
    [OperatorComparison.Less]: 'Меньше',
    [OperatorComparison.GreaterOrEqual]: 'Больше или равно',
    [OperatorComparison.LessOrEqual]: 'Меньше или равно',
};

export const OperatorSetOptions: OperatorOption[] = [
    { value: OperatorSet.In, label: OperatorSetLabels[OperatorSet.In] },
    { value: OperatorSet.NotIn, label: OperatorSetLabels[OperatorSet.NotIn] },
];

export const OperatorComparisonOptions: OperatorOption[] = [
    { value: OperatorComparison.Equal, label: OperatorComparisonLabels[OperatorComparison.Equal] },
    {
        value: OperatorComparison.NotEqual,
        label: OperatorComparisonLabels[OperatorComparison.NotEqual],
    },
    {
        value: OperatorComparison.Greater,
        label: OperatorComparisonLabels[OperatorComparison.Greater],
    },
    { value: OperatorComparison.Less, label: OperatorComparisonLabels[OperatorComparison.Less] },
    {
        value: OperatorComparison.GreaterOrEqual,
        label: OperatorComparisonLabels[OperatorComparison.GreaterOrEqual],
    },
    {
        value: OperatorComparison.LessOrEqual,
        label: OperatorComparisonLabels[OperatorComparison.LessOrEqual],
    },
];

const ConditionEmptySchema = z.object({
    id: z.string(),
    type: z.null(),
});
export type ConditionEmpty = z.infer<typeof ConditionEmptySchema>;

const ConditionSetStatusSchema = z.object({
    id: z.string(),
    type: z.literal(ConditionType.Status),
    operator: OperatorSetSchema,
    value: z.array(z.string()),
});
export type ConditionSetStatus = z.infer<typeof ConditionSetStatusSchema>;

const ConditionSetAssigneeSchema = z.object({
    id: z.string(),
    type: z.literal(ConditionType.Assignee),
    operator: z.null(),
    value: z.array(z.string()),
});
export type ConditionSetAssignee = z.infer<typeof ConditionSetAssigneeSchema>;

const ConditionSetAuthorSchema = z.object({
    id: z.string(),
    type: z.literal(ConditionType.Author),
    operator: z.null(),
    value: z.array(z.string()),
});
export type ConditionSetAuthor = z.infer<typeof ConditionSetAuthorSchema>;

const ConditionSetSalesmanSchema = z.object({
    id: z.string(),
    type: z.literal(ConditionType.Salesman),
    operator: z.null(),
    value: z.array(z.string()),
});
export type ConditionSetSalesman = z.infer<typeof ConditionSetSalesmanSchema>;

const ConditionSetManagerSchema = z.object({
    id: z.string(),
    type: z.literal(ConditionType.Manager),
    operator: z.null(),
    value: z.array(z.string()),
});
export type ConditionSetManager = z.infer<typeof ConditionSetManagerSchema>;

const ConditionComparisonDeadlineSchema = z.object({
    id: z.string(),
    type: z.literal(ConditionType.Deadline),
    operator: OperatorComparisonSchema,
    value: ISODateContract.nullable(),
});
export type ConditionComparisonDeadline = z.infer<typeof ConditionComparisonDeadlineSchema>;

const ConditionComparisonCreatedAtSchema = z.object({
    id: z.string(),
    type: z.literal(ConditionType.CreatedAt),
    operator: OperatorComparisonSchema,
    value: ISODateContract.nullable(),
});
export type ConditionComparisonCreatedAt = z.infer<typeof ConditionComparisonCreatedAtSchema>;

const ConditionSetTaskTypeSchema = z.object({
    id: z.string(),
    type: z.literal(ConditionType.TaskType),
    operator: OperatorSetSchema,
    value: z.array(z.string()),
});
export type ConditionSetTaskType = z.infer<typeof ConditionSetTaskTypeSchema>;

const ConditionNotEmptySchema = z.union([
    ConditionSetStatusSchema,
    ConditionSetAssigneeSchema,
    ConditionSetAuthorSchema,
    ConditionComparisonDeadlineSchema,
    ConditionComparisonCreatedAtSchema,
    ConditionSetSalesmanSchema,
    ConditionSetManagerSchema,
    ConditionSetTaskTypeSchema,
]);
export type ConditionNotEmpty = z.infer<typeof ConditionNotEmptySchema>;

export const ConditionSchema = z.union([ConditionEmptySchema, ConditionNotEmptySchema]);
export type Condition = z.infer<typeof ConditionSchema>;

export type ConditionBlock = {
    id: string;
    conditions: Condition[];
};
