import { Lens } from 'monocle-ts';

import { z } from 'zod';

import { TaskSpecialActionPermission } from '~/types/task/TaskSpecialActionPermission';
import type { TaskStatusNew } from '~/types/task/TaskStatus';
import { TaskType } from '~/types/task/TaskType';

import type { ISODate } from '~/utils/opaque/iso-date';
import { ISODateContract, ISODateTimeContract } from '~/utils/opaque/iso-date';

import { CustomFieldDTOContract, TaskCommentDTOContract } from '../tasks/contracts';
import type { ShortUserInfo } from '../user/contracts';
import { UserBaseDTOContract } from '../user/contracts';

export const ProjectActionResultDTOContract = z.object({
    id: z.string(),
    name: z.string(),
    is_private: z.boolean(),
    is_archived: z.boolean(),
    space_id: z.string().nullable(),
    folder_id: z.string().nullable(),
});

export const ProjectSpaceDTOContract = z.object({
    id: z.string(),
    name: z.string(),
    is_private: z.boolean().optional(),
});

export type ProjectSpaceDTO = z.infer<typeof ProjectSpaceDTOContract>;

export const ProjectFolderDTOContract = z.object({
    id: z.string(),
    name: z.string(),
});

const ProjectListItemDTOContract = z.object({
    id: z.string(),
    name: z.string(),
    is_private: z.boolean(),
    space: ProjectSpaceDTOContract.nullable(),
    folder: ProjectFolderDTOContract.nullable(),
    allowedTaskStatuses: z.array(z.string()).nullable(),
    allowedTaskTypes: z.array(z.string()).nullable(),
});

const ProjectTaskItemDTOContractBase = z.object({
    id: z.string(),
    name: z.string(),
    status: z.string(),
    start_date: ISODateContract.nullable(),
    due_date: ISODateContract.nullable(),
    created_at: ISODateTimeContract,
    estimate: z.number().nullable(),
    total_time_recorded: z.number().nullable(),
    assignees: z.array(UserBaseDTOContract),
    parent_id: z.string().nullable(),
    customFields: z.array(CustomFieldDTOContract),
    lastComment: TaskCommentDTOContract.optional().nullable(),
    type: z.nativeEnum(TaskType),
    disallowed_statuses: z.array(z.string()),
    special_action_permissions: z.array(z.nativeEnum(TaskSpecialActionPermission)),
});

export type ProjectTaskItemDTO = z.infer<typeof ProjectTaskItemDTOContractBase> & {
    children?: ProjectTaskItemDTO[];
};

const ProjectTaskItemDTOContract: z.ZodType<ProjectTaskItemDTO> =
    ProjectTaskItemDTOContractBase.extend({
        children: z.lazy(() => z.array(ProjectTaskItemDTOContract)).optional(),
    });

export const GetProjectTasksResponseContract = z.object({
    tasks: z.object({
        data: z.array(ProjectTaskItemDTOContract),
    }),
    projects: z.object({
        data: z.array(
            z.object({
                allowedTaskStatuses: z.array(z.string()),
                allowedTaskTypes: z.array(z.string()),
            }),
        ),
    }),
});

export type GetProjectTasksResponse = z.infer<typeof GetProjectTasksResponseContract>;

/** @public */
export const ProjectInfoDTOContract = ProjectListItemDTOContract.extend({
    members: z.array(UserBaseDTOContract),
    description: z.string().nullable(),
});

export const GetProjectInfoResponseContract = z.object({
    projects: z.object({
        data: z.array(ProjectInfoDTOContract).nonempty(),
    }),
});

export const GetProjectsResponseContract = z.object({
    projects: z.object({
        data: z.array(ProjectListItemDTOContract),
    }),
});

export type ProjectListItemDTO = z.infer<typeof ProjectListItemDTOContract>;
export type ProjectInfoDTO = z.infer<typeof ProjectInfoDTOContract>;

export type ProjectSpace = {
    id: string;
    name: string;
    isPrivate: boolean;
};

type ProjectFolder = {
    id: string;
    name: string;
};

export type ProjectListItem = {
    id: string;
    name: string;
    space: ProjectSpace | null;
    folder: ProjectFolder | null;
    allowedTaskStatuses: TaskStatusNew[];
    allowedTaskTypes: string[];
    isPrivate: boolean;
};

export type ProjectInfo = ProjectListItem & {
    members: ShortUserInfo[];
    description: string | null;
};

export const ProjectInfoLens = Lens.fromProp<ProjectInfo>();

export enum OperatorSet {
    NotIn = 'NOT_IN',
    In = 'IN',
}
export const OperatorSetSchema = z.nativeEnum(OperatorSet);

export enum OperatorComparison {
    Equal = 'EQ',
    NotEqual = 'NEQ',
    Greater = 'GT',
    Less = 'LT',
    GreaterOrEqual = 'GTE',
    LessOrEqual = 'LTE',
}

export const OperatorComparisonSchema = z.nativeEnum(OperatorComparison);

type TaskStatusFilter = {
    operator: OperatorSet;
    values: string[];
};

type DateFilter = {
    operator: OperatorComparison;
    date: ISODate;
};

type IntFilter = {
    operator: OperatorComparison;
    value: number;
};

type TaskTypeFilter = {
    operator: OperatorSet;
    values: string[];
};

export type TaskFiltersDto = {
    // Search API
    name?: string;
    description?: string;
    // Filter API
    project_id?: string[];
    status?: TaskStatusFilter;
    due_date?: DateFilter;
    start_date?: DateFilter;
    estimate?: IntFilter;
    // User API
    author_id?: string[];
    assignee_id?: string[];
    cf_people_salesman?: string[];
    cf_people_manager?: string[];
    cf_dropdown_task_type?: TaskTypeFilter;
};
