import type { FC } from 'react';

import { Loader, Select } from '@mantine/core';

import { useUnit } from 'effector-react';

import type { ProjectSearchModel } from '~/store/projects/search';

import { SharedControlStyles } from '~/components/shared/SharedControlStyles';

import ChevronDownIcon from '~/assets/icons/chevron-down.svg?react';

export const ProjectSelect: FC<{
    model: ProjectSearchModel;
}> = ({ model }) => {
    const {
        projectsSearchItems,
        isProjectsLoading,
        projectsError,
        projectSearch,
        selectedProject,
        onProjectSearchChange,
        onProjectSelect,
    } = useUnit({
        projectsSearchItems: model.$projectsSearchItems,
        isProjectsLoading: model.$isProjectsLoading,
        projectsError: model.$projectsError,
        projectSearch: model.projectSearchField.$value,
        onProjectSearchChange: model.projectSearchField.change,
        selectedProject: model.$selectedProject,
        onProjectSelect: model.projectSelected,
    });

    if (projectsError) {
        // eslint-disable-next-line @typescript-eslint/no-base-to-string
        return <div>Error loading projects: {projectsError.toString()}</div>;
    }

    return (
        <Select
            required
            allowDeselect={false}
            searchable
            searchValue={projectSearch}
            onSearchChange={onProjectSearchChange}
            data={projectsSearchItems}
            placeholder="Проект"
            value={selectedProject?.id ?? null}
            onChange={onProjectSelect}
            rightSection={isProjectsLoading ? <Loader size="xs" /> : <ChevronDownIcon />}
            nothingFoundMessage="Ничего не найдено"
            styles={{
                input: {
                    ...SharedControlStyles,
                },
            }}
        />
    );
};
