import type { ChangeEvent, FC } from 'react';

import { Checkbox, Popover, Switch } from '@mantine/core';

import { useStoreMap, useUnit } from 'effector-react';

import { styled } from 'styled-components';

import { $users } from '~/store/private/model';
import { $searchTerm, projectFiltersKV, searchTermChanged } from '~/store/project/filters';
import { defaultFilters } from '~/store/project/filters/kv/lib';
import { $projectInfo } from '~/store/project/info';
import { getValueFromRecordKVWithDefault } from '~/store/shared/kv/record';
import { $currentUser } from '~/store/user/model';

import type { ShortUserInfo } from '~/api/user/contracts';

import { ConditionType } from '~/types/project/ProjectFilters';
import { SortDirection } from '~/types/SortDirection';
import { BackendStatusClosed } from '~/types/task/TaskStatus';
import { TaskGroupingTypeView } from '~/types/TaskTypes';

import { isProjectsList } from '~/utils/projectUtils';

import { EnhancedPickUserCombobox } from '~/components/EnhancedPickUserCombobox';
import { FilterButton } from '~/components/Project/FilterButton';
import { FilterForm } from '~/components/Project/FiltersForm/FilterForm';
import { GroupByForm } from '~/components/Project/GroupByForm/GroupByForm';
import { UsersFilter } from '~/components/Project/List/UsersFilter';
import { SearchBar } from '~/components/shared/SearchBar';

import { vwSmallDown } from '~/styles/lib';
import { StyledPopoverDropdown } from '~/styles/StyledPopoverDropdown';

import styles from './filter-bar.module.scss';

import AddIcon from '~/assets/icons/plus.svg?react';
import UserIcon from '~/assets/icons/user.svg?react';

const CheckboxStyles = {
    root: {
        display: 'flex',
        alignItems: 'center',
        marginTop: 2,
    },
    label: {
        paddingLeft: '8px',
        fontSize: '14px',
        color: '#495057',
    },
};

export const FilterBar: FC = () => {
    const {
        currentUser,
        searchTerm,
        setSearchTerm,
        projectInfo,
        users,
        setSelectedUserIds,
        setShowAsSeparateTasks,
        setShowClosed,
        setShowLastComment,
        setShowInitial,
    } = useUnit({
        currentUser: $currentUser,
        searchTerm: $searchTerm,
        projectInfo: $projectInfo,
        users: $users,

        setSearchTerm: searchTermChanged,

        setSelectedUserIds: projectFiltersKV.setSelectedUserIds,
        setShowAsSeparateTasks: projectFiltersKV.setShowAsSeparateTasks,
        setShowClosed: projectFiltersKV.setShowClosed,
        setShowLastComment: projectFiltersKV.setShowLastComment,
        setShowInitial: projectFiltersKV.setShowInitial,
    });

    const {
        showClosed,
        showClosedAvailable,
        hasActiveConditions,
        showAsSeparateTasks,
        selectedUserIds,
        groupBy,
        sortOrder,
        showLastComment,
        showInitial,
    } = useStoreMap({
        store: projectFiltersKV.$kv,
        fn: projects => {
            const filters = getValueFromRecordKVWithDefault({
                kv: projects,
                key: projectInfo.id,
                defaultValue: defaultFilters,
            });

            return {
                showClosed: filters.showClosed,
                showClosedAvailable: !filters.conditions.some(
                    condition => condition.type === ConditionType.Status,
                ),
                hasActiveConditions: filters.conditions.length > 0,
                showAsSeparateTasks: filters.showAsSeparateTasks,
                selectedUserIds: filters.selectedUserIds,
                groupBy: filters.groupBy,
                sortOrder: filters.sortOrder,
                showLastComment: filters.showLastComment,
                showInitial: filters.showInitial,
            };
        },
        keys: [projectInfo.id],
    });

    const hasClosedStatus =
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        projectInfo.allowedTaskStatuses.some(status => status.name === BackendStatusClosed) ??
        false;
    const isOnlyMyTasksActive =
        selectedUserIds.length === 1 && selectedUserIds[0] === currentUser?.id;
    const isInitialShown = isProjectsList(projectInfo.space);

    const handleUserChange = (value: ShortUserInfo[]) => {
        setSelectedUserIds({
            projectId: projectInfo.id,
            selectedUserIds: value.map(user => user.id),
        });
    };

    const handleShowClosedChange = (event: ChangeEvent<HTMLInputElement>) => {
        setShowClosed({ projectId: projectInfo.id, showClosed: event.currentTarget.checked });
    };

    const handleShowAsSeparateTasks = (event: ChangeEvent<HTMLInputElement>) => {
        setShowAsSeparateTasks({
            projectId: projectInfo.id,
            showAsSeparateTasks: event.currentTarget.checked,
        });
    };
    const handleShowLastComment = (event: ChangeEvent<HTMLInputElement>) => {
        setShowLastComment({
            projectId: projectInfo.id,
            showLastComment: event.currentTarget.checked,
        });
    };

    const handleShowInitial = (event: ChangeEvent<HTMLInputElement>) => {
        setShowInitial({
            projectId: projectInfo.id,
            showInitial: event.currentTarget.checked,
        });
    };

    const handleOnlyMyTasks = () => {
        handleUserChange(isOnlyMyTasksActive || currentUser === null ? [] : [currentUser]);
    };

    return (
        <FilterContainer>
            <FiltersRow>
                <Popover position="bottom-start">
                    <Popover.Target>
                        <FilterButton $active={groupBy !== null || sortOrder !== null}>
                            Группировка: {groupBy !== null ? TaskGroupingTypeView[groupBy] : 'Нет'}
                            {sortOrder !== null &&
                                ` (${sortOrder === SortDirection.ASC ? 'По возрастанию' : 'По убыванию'})`}
                        </FilterButton>
                    </Popover.Target>
                    <StyledPopoverDropdown>
                        <GroupByForm />
                    </StyledPopoverDropdown>
                </Popover>

                <Popover position="bottom-start">
                    <Popover.Target>
                        <FilterButton $active={hasActiveConditions}>
                            <AddIcon style={{ width: '12px', height: '12px' }} />
                            <span>Фильтры</span>
                        </FilterButton>
                    </Popover.Target>
                    <StyledPopoverDropdown $padding="16px 20px" w={720}>
                        <FilterForm />
                    </StyledPopoverDropdown>
                </Popover>

                <FilterButton $active={isOnlyMyTasksActive} onClick={handleOnlyMyTasks}>
                    <UserIcon style={{ width: '12px', height: '12px' }} />
                    <span>Только мои</span>
                </FilterButton>

                <EnhancedPickUserCombobox
                    singleChoice={false}
                    data={users}
                    value={users.filter(user => selectedUserIds.includes(user.id))}
                    onChange={handleUserChange}
                >
                    {({ toggleDropdown }) => (
                        <UsersFilter
                            isActive={!isOnlyMyTasksActive && selectedUserIds.length > 0}
                            onToggle={toggleDropdown}
                            onClear={() => {
                                handleUserChange([]);
                            }}
                        />
                    )}
                </EnhancedPickUserCombobox>

                {hasClosedStatus && showClosedAvailable ? (
                    <Checkbox
                        label="Показать закрытые"
                        checked={showClosed}
                        onChange={handleShowClosedChange}
                        styles={CheckboxStyles}
                    />
                ) : null}

                <Checkbox
                    label="Показать как отдельные задачи"
                    checked={showAsSeparateTasks}
                    onChange={handleShowAsSeparateTasks}
                    styles={CheckboxStyles}
                />

                <Checkbox
                    label="Показать последний комментарий"
                    checked={showLastComment}
                    onChange={handleShowLastComment}
                    styles={CheckboxStyles}
                />
            </FiltersRow>

            <aside>
                <SearchBarContainer>
                    <SearchBar onChange={setSearchTerm} value={searchTerm} />
                </SearchBarContainer>
                {isInitialShown && (
                    <Switch
                        checked={showInitial}
                        onChange={handleShowInitial}
                        labelPosition="left"
                        label="Показывать Initial"
                        className={styles.switch}
                    />
                )}
            </aside>
        </FilterContainer>
    );
};

const FilterContainer = styled.div`
    display: flex;
    width: 100%;
    background-color: white;
    color: #495057;
    text-align: center;
    justify-content: space-between;
    padding: 16px 32px 24px;
    font:
        500 12px/1 Inter,
        sans-serif;
    z-index: 1;
    gap: 16px;

    @container (width < 60em) {
        flex-flow: column;
    }

    ${vwSmallDown} {
        padding-block-end: 0.5em;
    }
`;

const FiltersRow = styled.div`
    display: flex;
    align-items: start;
    gap: 8px 12px;
    flex-wrap: wrap;
    align-self: start;
    flex: 1;
`;

const SearchBarContainer = styled.div`
    width: 300px;
    flex-shrink: 0;
`;
