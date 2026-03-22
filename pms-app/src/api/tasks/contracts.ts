import { z } from 'zod';

import { CustomFieldType } from '~/types/task/CustomField';
import { TaskSpecialActionPermission } from '~/types/task/TaskSpecialActionPermission';
import { TaskType } from '~/types/task/TaskType';

import { ISODateContract, ISODateTimeContract } from '~/utils/opaque/iso-date';

import { UserBaseDTOContract } from '../user/contracts';

// TASK LIST ITEM
const TaskListItemChildContract = z.object({
    id: z.string(),
});

const TaskListItemContract = z.object({
    id: z.string(),
    name: z.string(),
    status: z.string(),
    start_date: ISODateContract.nullable(),
    due_date: ISODateContract.nullable(),
    estimate: z.number().nullable(),
    total_time_recorded: z.number().nullable(),
    project: z.object({
        allowedTaskStatuses: z.array(z.string()),
        allowedTaskTypes: z.array(z.string()),
    }),
    children: z.array(TaskListItemChildContract),
    parent_id: z.string().nullable(),
    type: z.nativeEnum(TaskType),
    disallowed_statuses: z.array(z.string()),
    special_action_permissions: z.array(z.nativeEnum(TaskSpecialActionPermission)),
});

export const TasksListResponseContract = z.object({
    tasks: z.object({
        data: z.array(TaskListItemContract),
    }),
});

export type TaskListItemDTO = z.infer<typeof TaskListItemContract>;
/** @public */
export type TasksListDTO = z.infer<typeof TasksListResponseContract>;

// TASK DETAILS
const TaskDetailsSpaceDTOContract = z.object({
    id: z.string(),
    name: z.string(),
    is_private: z.boolean(),
});

const TaskDetailsProjectDTOContract = z.object({
    id: z.string(),
    name: z.string(),
    space: TaskDetailsSpaceDTOContract,
    allowedTaskStatuses: z.array(z.string()),
    allowedTaskTypes: z.array(z.string()),
    is_private: z.boolean(),
});

export const TaskCommentDTOContract = z.object({
    id: z.string(),
    text: z.string(),
    datetime: ISODateTimeContract,
    author: UserBaseDTOContract,
});
export type TaskCommentDTO = z.infer<typeof TaskCommentDTOContract>;

const TaskDetailsTimeSpentDTOContract = z.object({
    user: UserBaseDTOContract,
    id: z.string(),
    time_in_seconds: z.number(),
    date: ISODateContract,
});

const TaskDetailsParentDTOContract = z
    .object({
        id: z.string(),
        name: z.string(),
    })
    .nullable();

const CustomFieldTypeContract = z.nativeEnum(CustomFieldType);
const CustomFieldOptionDTOContract = z.object({
    label: z.string(),
    value: z.string(),
});

export const CustomFieldDTOContract = z.object({
    type: CustomFieldTypeContract,
    name: z.string(),
    options: z.array(CustomFieldOptionDTOContract).nullable(),
    value: z.string().nullable(),
});

const TaskChildDTOContract = z.object({
    id: z.string(),
    name: z.string(),
    status: z.string(),
    start_date: ISODateContract.nullable(),
    due_date: ISODateContract.nullable(),
    created_at: ISODateTimeContract,
    estimate: z.number().nullable(),
    total_time_recorded: z.number().nullable(),
    assignees: z.array(UserBaseDTOContract),
    parent: TaskDetailsParentDTOContract,
    customFields: z.array(CustomFieldDTOContract),
    type: z.nativeEnum(TaskType),
    disallowed_statuses: z.array(z.string()),
    special_action_permissions: z.array(z.nativeEnum(TaskSpecialActionPermission)),
});

const TaskDTOContract = z.object({
    id: z.string(),
    name: z.string(),
    description: z.string().nullable(),
    start_date: ISODateContract.nullable(),
    due_date: ISODateContract.nullable(),
    status: z.string(),
    created_at: ISODateTimeContract,
    estimate: z.number().nullable(),
    total_time_recorded: z.number().nullable(),
    assignees: z.array(UserBaseDTOContract),
    project: TaskDetailsProjectDTOContract,
    parent: TaskDetailsParentDTOContract,
    type: z.nativeEnum(TaskType),
    disallowed_statuses: z.array(z.string()),
    special_action_permissions: z.array(z.nativeEnum(TaskSpecialActionPermission)),
});

export const TaskDetailsDTOContract = TaskDTOContract.extend({
    comments: z.array(TaskCommentDTOContract),
    children: z.array(TaskChildDTOContract),
    time_recorded_by_users: z.array(TaskDetailsTimeSpentDTOContract),
    customFields: z.array(CustomFieldDTOContract),
    is_bug_on_prod: z.boolean(),
    weeek_id: z.number().nullable(),
    author: UserBaseDTOContract.nullable(),
    validation_errors: z.array(z.string()),
});

export const TaskDetailsResponseContract = z.object({
    tasks: z.object({
        data: z.array(TaskDetailsDTOContract).nonempty(),
    }),
});

/** @public */
export const TaskCreateResponseContract = z.object({
    createTask: TaskDetailsDTOContract,
});

/** @public */
export const TaskUpdateResponseContract = z.object({
    updateTask: TaskDetailsDTOContract,
});

export const TaskCopyResponseContract = z.object({
    copyTask: TaskDetailsDTOContract,
});

/** @public */
export type TaskChildDTO = z.infer<typeof TaskChildDTOContract>;
/** @public */
export type TaskDTO = z.infer<typeof TaskDTOContract>;
/** @public */
export type TaskDetailsDTO = z.infer<typeof TaskDetailsDTOContract>;

export type TaskCustomFieldDTO = z.infer<typeof CustomFieldDTOContract>;
