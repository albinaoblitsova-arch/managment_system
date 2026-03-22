import { createEvent, createStore, sample } from 'effector';

import * as A from 'fp-ts/Array';

import { debounce, or, readonly } from 'patronum';

import { createField } from '~/store/shared/field';

import { createGetProjectsByNameQuery, getProjectsQuery } from '~/api/projects';
import type { ProjectListItem } from '~/api/projects/contracts';

import { toSearchItem } from '~/utils/search-items';

export const createProjectsSearchModel = () => {
    const getProjectsByNameQuery = createGetProjectsByNameQuery();

    const $projects = createStore<ProjectListItem[]>([]);
    const $isProjectsLoading = or(getProjectsByNameQuery.$pending, getProjectsQuery.$pending);
    const $projectsError = getProjectsByNameQuery.$error;

    const $projectsSearchItems = $projects.map(A.map(toSearchItem));

    const projectSearchField = createField('');
    const selectedProjectField = createField<ProjectListItem | null>(null);

    const projectSelected = createEvent<string | null>();

    const debouncedProjectSearchFieldChanged = debounce(projectSearchField.changed, 500);

    const reinit = createEvent();

    sample({
        clock: projectSelected,
        source: $projects,
        fn: (projects, projectId) => projects.find(project => project.id === projectId) ?? null,
        target: selectedProjectField.change,
    });

    sample({
        clock: sample({
            clock: selectedProjectField.changed,
            filter: Boolean,
        }),
        source: $projects,
        filter: (projects, selectedProject) =>
            !projects.some(project => project.id === selectedProject.id),
        fn: (projects, selectedProject) => projects.concat(selectedProject),
        target: $projects,
    });

    sample({
        clock: debouncedProjectSearchFieldChanged,
        filter: name => name === '',
        target: getProjectsQuery.start,
    });

    sample({
        clock: debouncedProjectSearchFieldChanged,
        filter: name => name !== '',
        fn: name => ({ name }),
        target: getProjectsByNameQuery.start,
    });

    sample({
        clock: [getProjectsQuery.finished.success, getProjectsByNameQuery.finished.success],
        fn: ({ result }) => result,
        target: $projects,
    });

    sample({
        clock: [getProjectsQuery.finished.failure, getProjectsByNameQuery.finished.failure],
        fn: () => [],
        target: $projects,
    });

    sample({
        clock: reinit,
        target: [selectedProjectField.reinit, projectSearchField.reinit],
    });

    return {
        $projects: readonly($projects),
        $isProjectsLoading,
        $projectsError,
        $projectsSearchItems,
        projectSearchField,
        $selectedProject: selectedProjectField.$value,
        projectSelected,

        projectChangedManually: selectedProjectField.change,
        reinit,
    };
};

export type ProjectSearchModel = ReturnType<typeof createProjectsSearchModel>;
