import { combine } from 'effector';

import { getValueFromRecordKVWithDefault } from '~/store/shared/kv/record';
import { ProjectPageSafeGate } from '~/store/view-specific/project';

import { BackendStatusClosed } from '~/types/task/TaskStatus';

import { $filteredBySearchTasks } from './shared';

import { projectFiltersKV } from '../filters';
import { defaultFilters } from '../filters/kv/lib';
import { $projectInfo } from '../info';

export const $currentProjectFilters = combine(
    projectFiltersKV.$kv,
    ProjectPageSafeGate.$state,
    (kv, projectParams) => {
        if (projectParams === null) return defaultFilters;
        const { projectId } = projectParams;

        return getValueFromRecordKVWithDefault({
            kv,
            key: projectId,
            defaultValue: defaultFilters,
        });
    },
);

export const $filteredTasks = combine(
    $currentProjectFilters,
    $projectInfo,
    $filteredBySearchTasks,
    (filters, projectInfo, tasks) => {
        const taskIds = new Set(tasks.map(task => task.id));
        const hasClosedStatus = projectInfo.allowedTaskStatuses.some(
            status => status.name === BackendStatusClosed,
        );
        return tasks.filter(task => {
            const isRoot = task.parentId === null || !taskIds.has(task.parentId);
            const shouldShow =
                !hasClosedStatus || filters.showClosed || task.status.name !== BackendStatusClosed;
            return (isRoot || filters.showAsSeparateTasks) && shouldShow;
        });
    },
);
