import type { FC } from 'react';
import { useMemo, useState } from 'react';

import { Switch } from '@mantine/core';

import { useStoreMap, useUnit } from 'effector-react';

import { flow } from 'fp-ts/function';

import { styled } from 'styled-components';

import { $users } from '~/store/private/model';
import {
    $isTaskModalInitialEstimateToggled,
    toggleTaskModalInitialEstimate,
} from '~/store/settings/model';
import { taskDetailsModel } from '~/store/task-details';

import { mapCustomFieldToViewModel } from '~/types/task/CustomField';

import { getNullableTaskFields, isInitialEstimateCustomFieldOrViewModel } from '~/utils/taskUtils';

import { useTaskInputScroll } from '~/pages/TaskPage/use-inputs-scroll';

import { Subtasks } from './Subtasks';
import { TaskDetails } from './TaskDetails';

const customFieldsModel = taskDetailsModel.actions.customFields;
const isBugOnProductionModel = taskDetailsModel.actions.bugOnProduction;

export const TaskTabs: FC = () => {
    const {
        allUsers,
        assignableUsers,
        isInitialEstimateToggled,
        toggleInitialEstimate,
        customFieldChanged,
        customFieldUpdated,
        bugOnProductionChanged,
    } = useUnit({
        allUsers: $users,
        assignableUsers: taskDetailsModel.$assignableUsers,

        toggleInitialEstimate: toggleTaskModalInitialEstimate,
        isInitialEstimateToggled: $isTaskModalInitialEstimateToggled,

        customFieldChanged: customFieldsModel.changed,
        customFieldUpdated: customFieldsModel.updateInitiated,

        bugOnProductionChanged: isBugOnProductionModel.updateInitiated,
    });

    const { parentId, subtasks, customFields, isBugOnProduction } = useStoreMap(
        taskDetailsModel.$currentTask,
        flow(
            getNullableTaskFields(['parentId', 'children', 'customFields', 'isBugOnProduction']),
            task => ({
                parentId: task?.parentId ?? null,
                subtasks: task?.children ?? [],
                customFields: task?.customFields ?? [],
                isBugOnProduction: task?.isBugOnProduction ?? false,
            }),
        ),
    );

    const taskDetailsScroll = useTaskInputScroll('taskDetails');
    const [selectedTab, setSelectedTab] = useState('details');
    const hasCustomFields = customFields.length > 0;
    const [showClosed, setShowClosed] = useState(false);

    const subtasksCount = useMemo(() => {
        if (showClosed) {
            return subtasks.length;
        }
        return subtasks.filter(task => task.status.name !== 'CLOSED').length;
    }, [subtasks, showClosed]);

    const hasInitialEstimateField = useMemo(
        () => customFields.some(isInitialEstimateCustomFieldOrViewModel),
        [customFields],
    );

    const canDisplaySubtasks = subtasks.length > 0 || parentId === null;
    const canChangeInitialEstimate = canDisplaySubtasks && hasInitialEstimateField;

    const customFieldsViewModel = useMemo(
        () =>
            customFields.map(field => mapCustomFieldToViewModel(field, allUsers, assignableUsers)),
        [customFields, allUsers, assignableUsers],
    );

    const handleCustomFieldChange = (name: string, value: string | null) => {
        customFieldChanged({ name, value });
    };

    const handleCustomFieldBlur = (name: string, value: string | null) => {
        customFieldUpdated({ name, value });
    };

    return (
        <StyledTaskTabs>
            <Tabs defaultValue={hasCustomFields ? 'details' : 'subtasks'}>
                {hasCustomFields && (
                    <Tab
                        $isSelected={selectedTab === 'details'}
                        onClick={() => {
                            setSelectedTab('details');
                        }}
                    >
                        Детали
                    </Tab>
                )}

                {canDisplaySubtasks && (
                    <Tab
                        $isSelected={selectedTab === 'subtasks'}
                        onClick={() => {
                            setSelectedTab('subtasks');
                        }}
                    >
                        Задачи
                        {subtasksCount > 0 && (
                            <SubtaskCount $isSelected={selectedTab === 'details'}>
                                {subtasksCount}
                            </SubtaskCount>
                        )}
                    </Tab>
                )}

                {canChangeInitialEstimate && (
                    <InitialEstimateWrapper>
                        <Switch
                            checked={isInitialEstimateToggled}
                            onClick={toggleInitialEstimate}
                            label="Показывать Initial"
                            labelPosition="left"
                            styles={{
                                label: { fontWeight: 400, cursor: 'pointer' },
                            }}
                        />
                    </InitialEstimateWrapper>
                )}
            </Tabs>
            {selectedTab === 'details' && hasCustomFields ? (
                <TaskDetails
                    ref={taskDetailsScroll?.targetRef}
                    customFields={customFieldsViewModel}
                    onCustomFieldChange={handleCustomFieldChange}
                    onCustomFieldBlur={handleCustomFieldBlur}
                    isBugOnProduction={isBugOnProduction}
                    onBugCheckboxChange={value => bugOnProductionChanged(value)}
                />
            ) : (
                canDisplaySubtasks && (
                    <StyledSubtasksContainer>
                        <Subtasks
                            subtasks={subtasks}
                            canAddSubtasks={parentId === null}
                            showClosed={showClosed}
                            onShowClosedChange={setShowClosed}
                            canEditInitialEstimate={canChangeInitialEstimate}
                        />
                    </StyledSubtasksContainer>
                )
            )}
        </StyledTaskTabs>
    );
};

const StyledTaskTabs = styled.div`
    display: flex;
    width: 100%;
    padding-top: 16px;
    flex-direction: column;
    justify-content: flex-start;
`;

const InitialEstimateWrapper = styled.div`
    align-self: center;
    display: flex;
    flex: 1;
    justify-content: flex-end;
`;

const Tabs = styled.div`
    border-bottom: ${({ children }) =>
        Array.isArray(children) && children.length > 0 ? '1px solid #dee2e6' : 'none'};
    display: flex;
    width: 100%;
    align-items: flex-end;
    font-size: 16px;
    font-weight: 600;
    white-space: nowrap;
    line-height: 1;
    justify-content: flex-start;
    flex-wrap: wrap;
`;

const Tab = styled.button<{ $isSelected: boolean }>`
    border: none;
    background: none;
    display: inline-flex;
    align-items: center;
    color: ${props => (props.$isSelected ? '#000' : '#868e96')};
    padding: 16px 12px;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s ease;
    position: relative;

    &::after {
        position: absolute;
        bottom: 0;
        left: 0;
        transform: scaleX(${props => (props.$isSelected ? 1 : 0)});
        transition: transform 0.3s ease;
        background-color: #000000;
        width: 100%;
        height: 2px;
        content: '';
    }

    &:hover {
        color: #000000;
    }
`;

const SubtaskCount = styled.span<{ $isSelected: boolean }>`
    background-color: ${props => (props.$isSelected ? '#000' : '#868e96')};
    color: white;
    border-radius: 50%;
    width: 20px;
    height: 20px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    margin-left: 8px;
    transition: background-color 0.3s ease;
    position: relative;
    top: -1px;

    ${Tab}:hover & {
        background-color: #000000;
    }
`;

const StyledSubtasksContainer = styled.div`
    overflow: auto;
`;
