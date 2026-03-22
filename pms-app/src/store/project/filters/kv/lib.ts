import * as B from 'fp-ts/boolean';
import { flow, pipe } from 'fp-ts/function';
import * as O from 'fp-ts/Option';
import { Lens } from 'monocle-ts';

import { z } from 'zod';

import type { RecordKVUpsertParams } from '~/store/shared/kv/record';
import { getValueFromRecordKVWithDefault } from '~/store/shared/kv/record';

import type { Condition } from '~/types/project/ProjectFilters';
import { ConditionSchema, ConditionType } from '~/types/project/ProjectFilters';
import { SortDirection, SortDirectionSchema } from '~/types/SortDirection';
import { type SortType, SortTypeSchema } from '~/types/SortType';
import { TaskGroupingType, TaskGroupingTypeSchema } from '~/types/TaskTypes';

export const ProjectFiltersSchema = z.object({
    groupBy: TaskGroupingTypeSchema.nullable(),
    sortOrder: SortDirectionSchema.nullable(),
    selectedUserIds: z.array(z.string()),
    dueDateSort: SortTypeSchema.nullable(),
    showClosed: z.boolean(),
    showAsSeparateTasks: z.boolean(),
    conditions: z.array(ConditionSchema),
    showLastComment: z.boolean(),
    showInitial: z.boolean(),
});
export type ProjectFilters = z.infer<typeof ProjectFiltersSchema>;

const ProjectFiltersLens = Lens.fromProp<ProjectFilters>();

export const defaultFilters: ProjectFilters = {
    groupBy: null,
    sortOrder: null,
    selectedUserIds: [],
    dueDateSort: null,
    showClosed: false,
    showAsSeparateTasks: false,
    conditions: [],
    showLastComment: false,
    showInitial: false,
};

export type SetGroupByPayload = {
    projectId: string;
    groupBy: TaskGroupingType;
};

export const setGroupByReducer = (
    kv: Record<string, ProjectFilters>,
    { projectId, groupBy }: SetGroupByPayload,
): RecordKVUpsertParams<ProjectFilters> =>
    pipe(
        getValueFromRecordKVWithDefault({ kv, key: projectId, defaultValue: defaultFilters }),
        ProjectFiltersLens('groupBy').set(groupBy),
        ProjectFiltersLens('sortOrder').modify(
            flow(
                O.fromNullable,
                O.getOrElse((): SortDirection => SortDirection.ASC),
            ),
        ),
        value => ({ key: projectId, value }),
    );

export type SetSortOrderPayload = {
    projectId: string;
    sortOrder: SortDirection;
};

export const setSortOrderReducer = (
    kv: Record<string, ProjectFilters>,
    { projectId, sortOrder }: SetSortOrderPayload,
): RecordKVUpsertParams<ProjectFilters> =>
    pipe(
        getValueFromRecordKVWithDefault({ kv, key: projectId, defaultValue: defaultFilters }),
        ProjectFiltersLens('sortOrder').set(sortOrder),
        ProjectFiltersLens('groupBy').modify(
            flow(
                O.fromNullable,
                O.getOrElse((): TaskGroupingType => TaskGroupingType.ByStatus),
            ),
        ),
        value => ({ key: projectId, value }),
    );

export type RemoveSortAndGroupPayload = {
    projectId: string;
};

export const removeSortAndGroupReducer = (
    kv: Record<string, ProjectFilters>,
    { projectId }: RemoveSortAndGroupPayload,
): RecordKVUpsertParams<ProjectFilters> =>
    pipe(
        getValueFromRecordKVWithDefault({ kv, key: projectId, defaultValue: defaultFilters }),
        ProjectFiltersLens('groupBy').set(null),
        ProjectFiltersLens('sortOrder').set(null),
        value => ({ key: projectId, value }),
    );

export type SetSelectedUserIdsPayload = {
    projectId: string;
    selectedUserIds: string[];
};

export const setSelectedUserIdsReducer = (
    kv: Record<string, ProjectFilters>,
    { projectId, selectedUserIds }: SetSelectedUserIdsPayload,
): RecordKVUpsertParams<ProjectFilters> =>
    pipe(
        getValueFromRecordKVWithDefault({ kv, key: projectId, defaultValue: defaultFilters }),
        ProjectFiltersLens('selectedUserIds').set(selectedUserIds),
        value => ({ key: projectId, value }),
    );

export type SetDueDateSortPayload = {
    projectId: string;
    dueDateSort: SortType | null;
};

export const setDueDateSortReducer = (
    kv: Record<string, ProjectFilters>,
    { projectId, dueDateSort }: SetDueDateSortPayload,
): RecordKVUpsertParams<ProjectFilters> =>
    pipe(
        getValueFromRecordKVWithDefault({ kv, key: projectId, defaultValue: defaultFilters }),
        ProjectFiltersLens('dueDateSort').set(dueDateSort),
        value => ({ key: projectId, value }),
    );

export type SetShowAsSeparateTasksPayload = {
    projectId: string;
    showAsSeparateTasks: boolean;
};

export const setShowAsSeparateTasksReducer = (
    kv: Record<string, ProjectFilters>,
    { projectId, showAsSeparateTasks }: SetShowAsSeparateTasksPayload,
): RecordKVUpsertParams<ProjectFilters> =>
    pipe(
        getValueFromRecordKVWithDefault({ kv, key: projectId, defaultValue: defaultFilters }),
        ProjectFiltersLens('showAsSeparateTasks').set(showAsSeparateTasks),
        value => ({ key: projectId, value }),
    );

export type SetShowClosedPayload = {
    projectId: string;
    showClosed: boolean;
};

export const setShowClosedReducer = (
    kv: Record<string, ProjectFilters>,
    { projectId, showClosed }: SetShowClosedPayload,
): RecordKVUpsertParams<ProjectFilters> =>
    pipe(
        getValueFromRecordKVWithDefault({ kv, key: projectId, defaultValue: defaultFilters }),
        ProjectFiltersLens('showClosed').set(showClosed),
        value => ({ key: projectId, value }),
    );

export type SetFilterConditionsPayload = {
    projectId: string;
    conditions: Condition[];
};

export const setFilterConditionsReducer = (
    kv: Record<string, ProjectFilters>,
    { projectId, conditions }: SetFilterConditionsPayload,
): RecordKVUpsertParams<ProjectFilters> =>
    pipe(
        getValueFromRecordKVWithDefault({ kv, key: projectId, defaultValue: defaultFilters }),
        ProjectFiltersLens('conditions').set(conditions),
        ProjectFiltersLens('showClosed').modify(showClosed =>
            pipe(
                conditions.some(condition => condition.type === ConditionType.Status),
                B.fold(
                    () => showClosed,
                    () => false,
                ),
            ),
        ),
        value => ({ key: projectId, value }),
    );

export type SetShowLastCommentPayload = {
    projectId: string;
    showLastComment: boolean;
};

export const setShowLastCommentReducer = (
    kv: Record<string, ProjectFilters>,
    { projectId, showLastComment }: SetShowLastCommentPayload,
): RecordKVUpsertParams<ProjectFilters> =>
    pipe(
        getValueFromRecordKVWithDefault({ kv, key: projectId, defaultValue: defaultFilters }),
        ProjectFiltersLens('showLastComment').set(showLastComment),
        value => ({ key: projectId, value }),
    );

export type SetShowInitialPayload = {
    projectId: string;
    showInitial: boolean;
};

export const setShowInitialReducer = (
    kv: Record<string, ProjectFilters>,
    { projectId, showInitial }: SetShowInitialPayload,
): RecordKVUpsertParams<ProjectFilters> =>
    pipe(
        getValueFromRecordKVWithDefault({ kv, key: projectId, defaultValue: defaultFilters }),
        ProjectFiltersLens('showInitial').set(showInitial),
        value => ({ key: projectId, value }),
    );
