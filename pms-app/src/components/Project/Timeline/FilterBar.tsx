import type { FC } from 'react';

import { Divider, Group, Popover, RemoveScroll } from '@mantine/core';

import { useStoreMap, useUnit } from 'effector-react';

import { constant, pipe } from 'fp-ts/function';
import * as O from 'fp-ts/Option';

import { IconPlus } from '@tabler/icons-react';
import { styled } from 'styled-components';

import { $users } from '~/store/private/model';
import { $searchTerm, projectFiltersKV, searchTermChanged } from '~/store/project/filters';
import { defaultFilters } from '~/store/project/filters/kv/lib';
import { $projectInfo, $projectListType } from '~/store/project/info';
import { getValueFromRecordKVWithDefault } from '~/store/shared/kv/record';
import { modalOpened } from '~/store/shared/task-creation-modal';
import { $currentUser } from '~/store/user/model';
import {
    $currentUserVacationTaskConstraints,
    getVacationTaskConstraintsEv,
    getVacationTaskConstraintsWithPermissionsEv,
} from '~/store/vacations/constraints';
import { $vacationSelectedUser, vacationUserSelected } from '~/store/vacations/filters';

import type { ShortUserInfo } from '~/api/user/contracts';
import { VacationTaskConstraintPermission } from '~/api/vacations/contracts';

import { ListType } from '~/types/project/ListType';

import { EnhancedPickUserCombobox } from '~/components/EnhancedPickUserCombobox';
import { SearchBar } from '~/components/shared/SearchBar';
import { UserAvatarGroup } from '~/components/UserAvatarGroup';

import { StyledPopoverDropdown } from '~/styles/StyledPopoverDropdown';

import { ZoomSelect } from './ZoomSelect/ZoomSelect';

import { FilterButton } from '../FilterButton';
import { FilterForm } from '../FiltersForm/FilterForm';

export const TimelineFilterBar: FC<{
    onTodayClick: () => void;
}> = ({ onTodayClick }) => {
    const {
        searchTerm,
        setSearchTerm,
        openCreationModal,
        projectInfo,
        currentUserVacationTaskConstraints,
        users,
        getVacationTaskConstraints,
        getVacationTaskConstraintsWithPermissions,
        currentUser,
        projectListType,
        selectedUser,
        setSelectedUser,
    } = useUnit({
        openCreationModal: modalOpened,
        searchTerm: $searchTerm,
        setSearchTerm: searchTermChanged,
        projectInfo: $projectInfo,
        currentUserVacationTaskConstraints: $currentUserVacationTaskConstraints,
        users: $users,
        getVacationTaskConstraints: getVacationTaskConstraintsEv,
        getVacationTaskConstraintsWithPermissions: getVacationTaskConstraintsWithPermissionsEv,
        currentUser: $currentUser,
        projectListType: $projectListType,
        selectedUser: $vacationSelectedUser,
        setSelectedUser: vacationUserSelected,
    });

    const hasActiveConditions = useStoreMap({
        store: projectFiltersKV.$kv,
        fn: projects =>
            getValueFromRecordKVWithDefault({
                kv: projects,
                key: projectInfo.id,
                defaultValue: defaultFilters,
            }).conditions.length > 0,
        keys: [projectInfo.id],
    });

    const isVacationList = projectListType === ListType.Vacation;

    const showUserSelect =
        isVacationList &&
        currentUserVacationTaskConstraints.permissions.includes(
            VacationTaskConstraintPermission.CanCreateForOtherPeople,
        ) &&
        currentUser !== null;

    const selectedUserArray = pipe(
        O.fromNullable(selectedUser),
        O.fold(constant([]), user => [user]),
    );

    const onAddTaskClick = () => {
        openCreationModal({
            dueDate: null,
            selectedUsers: isVacationList ? selectedUserArray : [],
            project: projectInfo,
            openTaskAfterCreation: false,
        });
    };

    const handleUserChange = (selectedUsers: ShortUserInfo[]) => {
        getVacationTaskConstraints({ for_user_id: selectedUsers[0]?.id ?? null });
        setSelectedUser(selectedUsers[0] ?? null);
    };

    const handleReset = () => {
        getVacationTaskConstraintsWithPermissions({ for_user_id: currentUser?.id ?? null });
        setSelectedUser(null);
    };

    return (
        <FilterBar component="nav">
            <FilterButton $active={false} onClick={onTodayClick}>
                Сегодня
            </FilterButton>
            <ZoomSelect />
            {showUserSelect && (
                <EnhancedPickUserCombobox
                    data={users}
                    value={selectedUserArray}
                    onChange={handleUserChange}
                    singleChoice
                >
                    {({ toggleDropdown }) => (
                        <FilterButton
                            $active={users.length > 0}
                            onClick={() => {
                                toggleDropdown();
                            }}
                        >
                            {selectedUserArray.length > 0 ? (
                                <UserAvatarGroup
                                    users={selectedUserArray}
                                    max={1}
                                    onUserRemoved={handleReset}
                                />
                            ) : (
                                'Не выбрано'
                            )}
                        </FilterButton>
                    )}
                </EnhancedPickUserCombobox>
            )}
            <SecondGroup flex={1} justify="flex-end" gap={8}>
                <Popover position="bottom-start">
                    <Popover.Target>
                        <FilterButton $active={hasActiveConditions}>
                            <IconPlus size={12} />
                            <span>Фильтры</span>
                        </FilterButton>
                    </Popover.Target>
                    <StyledPopoverDropdown $padding="16px 20px" w={720} component={RemoveScroll}>
                        <FilterForm />
                    </StyledPopoverDropdown>
                </Popover>

                <FilterButton $active={false} $variant="secondary" onClick={onAddTaskClick}>
                    <IconPlus size={12} />
                    &nbsp;Добавить задачу
                </FilterButton>

                <StyledDivider orientation="vertical" mr={8} ml={8} />

                <SearchBar value={searchTerm} onChange={setSearchTerm} />
            </SecondGroup>
        </FilterBar>
    );
};

const FilterBar = styled(Group)`
    padding: 20px 16px;
    gap: 8px;
    font:
        500 12px/1 Inter,
        sans-serif;
    color: #495057;
`;

const SecondGroup = styled(Group)`
    @container (width < 600px) {
        display: contents;
    }
`;

const StyledDivider = styled(Divider)`
    @container (width < 750px) {
        display: none;
    }
`;
