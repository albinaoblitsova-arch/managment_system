import { combine } from 'effector';

import { searchPredicate } from '~/utils/searchUtils';

import { $searchTerm } from '../filters';
import { projectTasksKV } from '../tasks';

export const $filteredBySearchTasks = combine(
    $searchTerm,
    projectTasksKV.$kv,
    (searchTerm, tasks) => {
        if (!searchTerm) return tasks;
        return tasks.filter(task => searchPredicate(searchTerm, task.name));
    },
);
