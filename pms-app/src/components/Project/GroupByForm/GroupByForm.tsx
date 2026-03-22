import type { FC } from 'react';

import { Select } from '@mantine/core';

import { useStoreMap, useUnit } from 'effector-react';

import { projectFiltersKV } from '~/store/project/filters';
import { defaultFilters } from '~/store/project/filters/kv/lib';
import { $projectInfo } from '~/store/project/info';
import { getValueFromRecordKVWithDefault } from '~/store/shared/kv/record';

import type { SortDirection } from '~/types/SortDirection';
import { SortDirectionView } from '~/types/SortDirection';
import { TaskGroupingType, TaskGroupingTypeView } from '~/types/TaskTypes';

import { FilterButton } from './FilterButton';

import styles from './GroupByForm.module.scss';

import DeleteIcon from '~/assets/icons/delete.svg';

const AvailableGroupBy = [
    TaskGroupingType.ByStatus,
    TaskGroupingType.ByAssignee,
    TaskGroupingType.ByTaskType,
];

const sortOrderOptions = Object.entries(SortDirectionView).map(([value, label]) => ({
    value,
    label,
}));
const groupByOptions = Object.entries(TaskGroupingTypeView).map(([value, label]) => ({
    value,
    label,
    disabled: !AvailableGroupBy.includes(value as TaskGroupingType),
}));

export const GroupByForm: FC = () => {
    const { setGroupBy, setSortOrder, removeSortAndGroup } = useUnit({
        setGroupBy: projectFiltersKV.setGroupBy,
        setSortOrder: projectFiltersKV.setSortOrder,
        removeSortAndGroup: projectFiltersKV.removeSortAndGroup,
    });

    const projectId = useStoreMap($projectInfo, ({ id }) => id);

    const { groupBy, sortOrder } = useStoreMap({
        store: projectFiltersKV.$kv,
        fn: projects =>
            getValueFromRecordKVWithDefault({
                kv: projects,
                key: projectId,
                defaultValue: defaultFilters,
            }),
        keys: [projectId],
    });

    const handleGroupByChange = (value: string | null) => {
        if (value === null) return;
        setGroupBy({ projectId, groupBy: value as TaskGroupingType });
    };

    const handleSortOrderChange = (value: string | null) => {
        if (value === null) return;
        setSortOrder({ projectId, sortOrder: value as SortDirection });
    };

    const handleRemoveSortAndGroup = () => {
        removeSortAndGroup({ projectId });
    };

    return (
        <div className={styles.root}>
            <Select
                className={styles.groupBySelect}
                label="Группировать"
                placeholder="Выберите группировку"
                data={groupByOptions}
                value={groupBy}
                onChange={handleGroupByChange}
                checkIconPosition="right"
            />
            <Select
                className={styles.sortBySelect}
                label="Сортировка"
                placeholder="Выберите сортировку"
                data={sortOrderOptions}
                value={sortOrder}
                onChange={handleSortOrderChange}
                checkIconPosition="right"
            />
            <FilterButton
                className={styles.filterButton}
                iconSrc={DeleteIcon}
                onClick={handleRemoveSortAndGroup}
            />
        </div>
    );
};
