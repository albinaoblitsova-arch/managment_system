import type { EventCallable, Store } from 'effector';
import { createEvent, sample } from 'effector';

import { concurrency } from '@farfetched/core';

import type { EntityActionFactory } from '~/store/shared/entity-model-factory';
import { createEntityModelFactory } from '~/store/shared/entity-model-factory';
import type { RecordKV } from '~/store/shared/kv/record';
import { createRecordKV, getValueFromRecordKVWithDefault } from '~/store/shared/kv/record';
import type { RefreshAction } from '~/store/shared/refresh-model';
import { createRefreshModel } from '~/store/shared/refresh-model';

import type { GetProjectTasksQuery } from '~/api/projects';
import { createGetProjectTasksQuery } from '~/api/projects';

import type { ProjectTasksKV } from './kv';
import { createProjectTasksKV } from './kv';

import { currentProjectParamsChanged } from '../filters';

type CreateProjectTasksModelParams = {
    getInitialTasksQuery: GetProjectTasksQuery;
};

type ProjectTaskGroupCollapseToggledPayload = {
    groupId: string;
};

type ProjectTaskGroupInputVisibleChangedPayload = {
    groupId: string;
    visible: boolean;
};

type ProjectTasksModel = {
    projectTasksKV: ProjectTasksKV;
    $projectTasksRefreshing: Store<boolean>;
    projectTaskGroupsCollapsedKV: RecordKV<boolean>;
    projectTaskGroupInputVisibleKV: RecordKV<boolean>;
    projectTaskGroupCollapseToggled: EventCallable<ProjectTaskGroupCollapseToggledPayload>;
    projectTaskGroupInputVisibleChanged: EventCallable<ProjectTaskGroupInputVisibleChangedPayload>;
};

type ProjectTasksActionFactoryParams = {
    kv: ProjectTasksKV;
};

type ProjectTasksActionFactoryResult = RefreshAction;

export type ProjectTasksActionFactory<T = unknown> = EntityActionFactory<
    ProjectTasksActionFactoryParams,
    ProjectTasksActionFactoryResult & T
>;

export const createProjectTasksModel = createEntityModelFactory<
    CreateProjectTasksModelParams,
    ProjectTasksModel,
    ProjectTasksActionFactoryParams,
    ProjectTasksActionFactoryResult
>(params => {
    const { getInitialTasksQuery, initActions } = params;

    const refreshProjectTasksQuery = createGetProjectTasksQuery();
    const $projectTasksRefreshing = refreshProjectTasksQuery.$pending;
    const projectTasksRefreshed = createEvent();

    const projectTaskGroupsCollapsedKV = createRecordKV<boolean>({ initialValue: {} });
    const projectTaskGroupInputVisibleKV = createRecordKV<boolean>({ initialValue: {} });

    const projectTaskGroupCollapseToggled = createEvent<ProjectTaskGroupCollapseToggledPayload>();
    const projectTaskGroupInputVisibleChanged =
        createEvent<ProjectTaskGroupInputVisibleChangedPayload>();

    const projectTasksKV = createProjectTasksKV();

    const actions = initActions({ kv: projectTasksKV });

    sample({
        clock: projectTasksRefreshed,
        source: currentProjectParamsChanged,
        target: refreshProjectTasksQuery.start,
    });

    sample({
        clock: [getInitialTasksQuery.finished.success, refreshProjectTasksQuery.finished.success],
        fn: ({ result }) => result,
        target: projectTasksKV.set,
    });

    sample({
        clock: projectTaskGroupCollapseToggled,
        source: projectTaskGroupsCollapsedKV.$kv,
        fn: (kv, { groupId }) => ({
            key: groupId,
            value: !getValueFromRecordKVWithDefault({ kv, key: groupId, defaultValue: false }),
        }),
        target: projectTaskGroupsCollapsedKV.upsert,
    });

    sample({
        clock: projectTaskGroupInputVisibleChanged,
        fn: ({ groupId, visible }) => ({ key: groupId, value: visible }),
        target: projectTaskGroupInputVisibleKV.upsert,
    });
    sample({
        clock: projectTaskGroupInputVisibleChanged,
        filter: ({ visible }) => visible,
        fn: ({ groupId }) => ({ key: groupId, value: false }),
        target: projectTaskGroupsCollapsedKV.upsert,
    });

    const { refresh, abortRefresh } = createRefreshModel({ actions });

    sample({ clock: refresh, target: projectTasksRefreshed });
    concurrency(refreshProjectTasksQuery, { strategy: 'TAKE_LATEST', abortAll: abortRefresh });

    return {
        projectTasksKV,
        $projectTasksRefreshing,
        projectTaskGroupsCollapsedKV,
        projectTaskGroupInputVisibleKV,
        projectTaskGroupCollapseToggled,
        projectTaskGroupInputVisibleChanged,
        actions,
    };
});
