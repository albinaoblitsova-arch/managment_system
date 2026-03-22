import { createEvent, createStore, sample } from 'effector';
import { persist } from 'effector-storage/local';

import { pipe } from 'fp-ts/function';
import * as R from 'fp-ts/Record';

import { zodContract } from '@farfetched/zod';
import { z } from 'zod';

import { appStarted } from '~/store/shared/app-started';
import { createRecordKV } from '~/store/shared/kv/record';

import type {
    ProjectFilters,
    RemoveSortAndGroupPayload,
    SetDueDateSortPayload,
    SetFilterConditionsPayload,
    SetGroupByPayload,
    SetSelectedUserIdsPayload,
    SetShowAsSeparateTasksPayload,
    SetShowClosedPayload,
    SetShowInitialPayload,
    SetShowLastCommentPayload,
    SetSortOrderPayload,
} from './lib';
import {
    ProjectFiltersSchema,
    removeSortAndGroupReducer,
    setDueDateSortReducer,
    setFilterConditionsReducer,
    setGroupByReducer,
    setSelectedUserIdsReducer,
    setShowAsSeparateTasksReducer,
    setShowClosedReducer,
    setShowInitialReducer,
    setShowLastCommentReducer,
    setSortOrderReducer,
} from './lib';

export const createProjectFiltersKV = () => {
    const projectFiltersKV = createRecordKV<ProjectFilters>({
        initialValue: {},
        onCreate: ($kv, kvUpdated) => {
            const $unsafeKv = createStore<Record<string, unknown>>({});

            persist({
                pickup: appStarted,
                source: kvUpdated,
                target: $unsafeKv,
                // Structure validation
                contract: zodContract(z.record(z.string(), z.unknown())),
                key: 'persist:projectFilters',
            });

            sample({
                clock: $unsafeKv,
                fn: unsafeKv =>
                    pipe(
                        unsafeKv,
                        R.filter(
                            // Each element validation
                            (unsafeProjectFilters): unsafeProjectFilters is ProjectFilters =>
                                ProjectFiltersSchema.safeParse(unsafeProjectFilters).success,
                        ),
                    ),
                target: $kv,
            });
        },
    });

    const setGroupBy = createEvent<SetGroupByPayload>();
    const setSortOrder = createEvent<SetSortOrderPayload>();
    const removeSortAndGroup = createEvent<RemoveSortAndGroupPayload>();
    const setSelectedUserIds = createEvent<SetSelectedUserIdsPayload>();
    const setDueDateSort = createEvent<SetDueDateSortPayload>();
    const setShowAsSeparateTasks = createEvent<SetShowAsSeparateTasksPayload>();
    const setShowClosed = createEvent<SetShowClosedPayload>();
    const setFilterConditions = createEvent<SetFilterConditionsPayload>();
    const setShowLastComment = createEvent<SetShowLastCommentPayload>();
    const setShowInitial = createEvent<SetShowInitialPayload>();

    sample({
        clock: setGroupBy,
        source: projectFiltersKV.$kv,
        fn: setGroupByReducer,
        target: projectFiltersKV.upsert,
    });

    sample({
        clock: setSortOrder,
        source: projectFiltersKV.$kv,
        fn: setSortOrderReducer,
        target: projectFiltersKV.upsert,
    });

    sample({
        clock: removeSortAndGroup,
        source: projectFiltersKV.$kv,
        fn: removeSortAndGroupReducer,
        target: projectFiltersKV.upsert,
    });

    sample({
        clock: setSelectedUserIds,
        source: projectFiltersKV.$kv,
        fn: setSelectedUserIdsReducer,
        target: projectFiltersKV.upsert,
    });

    sample({
        clock: setDueDateSort,
        source: projectFiltersKV.$kv,
        fn: setDueDateSortReducer,
        target: projectFiltersKV.upsert,
    });

    sample({
        clock: setShowAsSeparateTasks,
        source: projectFiltersKV.$kv,
        fn: setShowAsSeparateTasksReducer,
        target: projectFiltersKV.upsert,
    });

    sample({
        clock: setShowClosed,
        source: projectFiltersKV.$kv,
        fn: setShowClosedReducer,
        target: projectFiltersKV.upsert,
    });

    sample({
        clock: setFilterConditions,
        source: projectFiltersKV.$kv,
        fn: setFilterConditionsReducer,
        target: projectFiltersKV.upsert,
    });

    sample({
        clock: setShowLastComment,
        source: projectFiltersKV.$kv,
        fn: setShowLastCommentReducer,
        target: projectFiltersKV.upsert,
    });

    sample({
        clock: setShowInitial,
        source: projectFiltersKV.$kv,
        fn: setShowInitialReducer,
        target: projectFiltersKV.upsert,
    });

    return {
        ...projectFiltersKV,
        setGroupBy,
        setSortOrder,
        removeSortAndGroup,
        setSelectedUserIds,
        setDueDateSort,
        setShowAsSeparateTasks,
        setShowClosed,
        setFilterConditions,
        setShowLastComment,
        setShowInitial,
    };
};
