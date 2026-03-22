import { createApi, createStore, sample } from 'effector';

import * as A from 'fp-ts/Array';
import * as Eq from 'fp-ts/Eq';
import { pipe } from 'fp-ts/function';

import { getValueFromRecordKVWithDefault } from '~/store/shared/kv/record';
import { ProjectPageSafeGate } from '~/store/view-specific/project';

import type { GetProjectTasksParams } from '~/api/projects/lib';

import { eqNullable, notEq } from '~/utils/eq';

import { createProjectFiltersKV } from './kv';
import { defaultFilters } from './kv/lib';

export const $searchTerm = createStore('');

export const { searchTermChanged } = createApi($searchTerm, {
    searchTermChanged: (_, payload: string) => payload,
});

export const projectFiltersKV = createProjectFiltersKV();

const currentProjectParamsUpdateFilter = pipe(
    Eq.struct({
        projectId: Eq.eqStrict,
        showClosed: Eq.eqStrict,
        conditions: A.getEq(Eq.eqStrict),
        showLastComment: Eq.eqStrict,
    }),
    eqNullable,
    notEq,
);

const $currentProjectParams = createStore<GetProjectTasksParams | null>(null, {
    updateFilter: currentProjectParamsUpdateFilter,
});

sample({
    source: { projectGateState: ProjectPageSafeGate.$state, filters: projectFiltersKV.$kv },
    fn: ({ projectGateState, filters }) => {
        if (projectGateState === null) return null;
        const { projectId } = projectGateState;

        const { conditions, showClosed, showLastComment } = getValueFromRecordKVWithDefault({
            kv: filters,
            key: projectId,
            defaultValue: defaultFilters,
        });

        return {
            projectId,
            conditions,
            showClosed,
            showLastComment,
        };
    },
    target: $currentProjectParams,
});

export const currentProjectParamsChanged = sample({
    clock: $currentProjectParams,
    filter: Boolean,
});
