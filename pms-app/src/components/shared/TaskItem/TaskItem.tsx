import type { FC, MouseEvent } from 'react';
import { useCallback, useMemo, useRef } from 'react';

import { ActionIcon, Tooltip } from '@mantine/core';

import { useStoreMap, useUnit } from 'effector-react';

import { clsx } from 'clsx';
import { Link } from 'react-router-dom';
import { css, keyframes, styled } from 'styled-components';

import { getValueFromRecordKVWithDefault } from '~/store/shared/kv/record';
import type { TaskAssigneesUpdateParams } from '~/store/task-actions/task-assignees-update';
import type { TaskCopyModel } from '~/store/task-actions/task-copy';
import type { TaskInitialEstimateUpdateModel } from '~/store/task-actions/task-initial-estimate-update';
import type { TaskMoveToOtherProjectModel } from '~/store/task-actions/task-move-to-other-project';
import type { TaskItemNameUpdateModel } from '~/store/task-actions/task-name-update';
import type { TaskStatusUpdateInitiatedPayload } from '~/store/task-actions/task-status-update';

import type { ShortUserInfo } from '~/api/user/contracts';

import type { Task } from '~/types/task/Task';
import { TaskSpecialActionPermission } from '~/types/task/TaskSpecialActionPermission';
import type { TaskStatusNew } from '~/types/task/TaskStatus';
import { BackendStatusClosed } from '~/types/task/TaskStatus';
import { TaskType } from '~/types/task/TaskType';

import { getColorByDate, getDateRangeString } from '~/utils/dateUtils';
import { enter } from '~/utils/keyboard';
import { ISODateIso } from '~/utils/opaque/iso-date';
import { getStringStatusText } from '~/utils/taskStatusUtils';
import { extractInitialEstimate, formatTaskTimeEstimate } from '~/utils/taskUtils';

import { useTaskNavigation } from '~/hooks/useTaskNavigation';

import type { EnchantedDatePickerProps } from '~/components/EnchantedDatepicker/EnchantedDatePicker';
import { EnchantedDatePicker } from '~/components/EnchantedDatepicker/EnchantedDatePicker';
import { VacationEnchantedDatePicker } from '~/components/EnchantedDatepicker/VacationEnchantedDatePicker';
import { EnhancedPickUserCombobox } from '~/components/EnhancedPickUserCombobox';
import { AutosizeInput } from '~/components/shared/AutosizeInput';
import { ExpandableInitialEstimateInput } from '~/components/shared/ExpandapleInitialEstimateInput';
import { StatusCombobox } from '~/components/StatusCombobox';
import { TaskIconNew } from '~/components/TaskIcon';
import { StatusArea } from '~/components/TaskList/StatusArea';
import { UserAvatarGroup } from '~/components/UserAvatarGroup';

import { useIsTaskOpen } from '~/providers/ProjectPageProvider';

import styles from './task-item.module.scss';

import Collapse from '~/assets/icons/chevron-right.svg?react';
import Deadline from '~/assets/icons/date-plus.svg?react';
import Dots from '~/assets/icons/dots.svg?react';
import Assign from '~/assets/icons/user-plus.svg?react';

import { TaskActions } from '../../TaskActions';
import { CommentContent } from '../CommentContent';
import { DeadlineButton } from '../DeadlineButton';

export type TaskItemProps = {
    userList: ShortUserInfo[];
    task: Task;
    projectId: string | null;
    parentInfo: { id: string; name: string } | null;
    onClick?: () => void;
    onChildClick?: (task: Task) => void;
    onDelete: (taskId: string, isSubtask: boolean) => void;
    onDateRangeChange: (taskId: string, startDate: Date | null, dueDate: Date | null) => void;
    onTaskStatusUpdate: (payload: TaskStatusUpdateInitiatedPayload) => void;
    onTaskAssigneesUpdate: (payload: TaskAssigneesUpdateParams) => void;
    copyTaskModel: TaskCopyModel;

    nameUpdateModel: TaskItemNameUpdateModel;
    moveToOtherListModel: TaskMoveToOtherProjectModel;
    initialEstimateModel: TaskInitialEstimateUpdateModel;

    withAnimation?: boolean;
    disabled?: boolean;
    showLastComment?: boolean;
    showInitial?: boolean;
    linesMaxCount?: number;
};

const DueDate: FC<Pick<TaskItemProps['task'], 'dueDate'> & { isOpen: boolean }> = ({
    dueDate,
    isOpen,
}) => {
    if (dueDate === null)
        return (
            <DeadlineButton isActive={isOpen}>
                <Deadline />
            </DeadlineButton>
        );
    const date = ISODateIso.from(dueDate);
    return <DatesText color={getColorByDate(date)}>{getDateRangeString(null, date)}</DatesText>;
};

export const TaskItem: FC<TaskItemProps> = props => {
    const {
        task,
        task: {
            id,
            name,
            children,
            allowedTaskStatuses,
            timeSpent,
            estimate,
            assignee,
            status,
            startDate,
            dueDate,
            lastComment,
            customFields,
            type,
            specialActionPermissions,
        },
        projectId,
        parentInfo,
        onClick,
        onChildClick,
        onDelete,
        userList,
        onDateRangeChange,

        onTaskAssigneesUpdate,
        onTaskStatusUpdate,
        initialEstimateModel,

        nameUpdateModel,
        moveToOtherListModel,
        copyTaskModel,

        withAnimation = false,
        disabled = false,
        showLastComment = false,
        showInitial = false,
        linesMaxCount,
    } = props;

    const [showChildren, setShowChildren] = useIsTaskOpen(id);

    const inputRef = useRef<HTMLInputElement>(null);

    const { getTaskRoute } = useTaskNavigation();

    const {
        onNameDraftEdited,
        onNameEditSubmitted,
        onNameEditStarted,
        onNameEditFinished,
        onInitialEstimateChange,
    } = useUnit({
        onNameDraftEdited: nameUpdateModel.taskNameDraftEdited,
        onNameEditSubmitted: nameUpdateModel.taskNameChangeSubmitted,
        onNameEditStarted: nameUpdateModel.taskNameEditStarted,
        onNameEditFinished: nameUpdateModel.taskNameEditFinished,
        onInitialEstimateChange: initialEstimateModel.taskInitialEstimateUpdateInitiated,
    });

    const draft = useStoreMap({
        store: nameUpdateModel.$taskNameDrafts,
        fn: kv => getValueFromRecordKVWithDefault({ kv, key: id, defaultValue: name }),
        keys: [id, name],
    });

    const isRenaming = useStoreMap({
        store: nameUpdateModel.$taskNamesEditing,
        fn: kv => getValueFromRecordKVWithDefault({ kv, key: id, defaultValue: false }),
        keys: [id],
    });

    const initialEstimate = useMemo(() => extractInitialEstimate(customFields), [customFields]);

    const handleDelete = (event: MouseEvent) => {
        event.stopPropagation();
        onDelete(id, parentInfo !== null);
    };

    const handleRename = (event: MouseEvent) => {
        event.stopPropagation();
        onNameEditStarted({ id });
    };

    const handleRenameConfirm = () => {
        if (draft.trim() !== '' && draft !== name) {
            onNameEditSubmitted({ id, name: draft.trim() });
        }
        onNameEditFinished({ id });
    };

    const handleKeyDown = enter(handleRenameConfirm);

    const handleCollapse = (e: MouseEvent) => {
        e.stopPropagation();
        setShowChildren(!showChildren);
    };

    const areAssigneesEqual = (a: ShortUserInfo[], b: ShortUserInfo[]) => {
        if (a.length !== b.length) return false;
        const setA = new Set(a.map(user => user.id));
        return b.every(user => setA.has(user.id));
    };

    const handleAssigneesChange = useCallback(
        (newAssignees: ShortUserInfo[]) => {
            if (!areAssigneesEqual(newAssignees, assignee)) {
                onTaskAssigneesUpdate({
                    taskId: id,
                    assignees: newAssignees,
                });
            }
        },
        [id, assignee, onTaskAssigneesUpdate],
    );

    const handleStatusChange = (value: TaskStatusNew[]) => {
        const [newStatus] = value;
        if (newStatus === undefined) return;
        const isFullyClosed = children?.every(child => child.status.name === BackendStatusClosed);

        onTaskStatusUpdate({
            taskId: id,
            isMilestone: task.isMilestone,
            currentStatus: status,
            status: newStatus,
            isFullyClosed,
        });
    };

    const handleClick = (e: MouseEvent) => {
        if (!e.metaKey && !e.ctrlKey && !disabled) {
            onClick?.();
        }
    };

    const datePickerProps: Omit<EnchantedDatePickerProps, 'children'> = {
        initialDateFrom: startDate ? ISODateIso.from(startDate) : null,
        initialDateTo: dueDate ? ISODateIso.from(dueDate) : null,
        onDateRangeSelected: ([from, to]) => {
            onDateRangeChange(id, from, to);
        },
        startDateDisabled: !specialActionPermissions.includes(
            TaskSpecialActionPermission.CanChangeStartDate,
        ),
        dueDateDisabled: !specialActionPermissions.includes(
            TaskSpecialActionPermission.CanChangeDueDate,
        ),
    };

    return (
        <TaskWrapper $animate={withAnimation} className={clsx(disabled && styles.disabled)}>
            <TaskItemContainer>
                <StatusArea
                    onClick={e => {
                        e.stopPropagation();
                    }}
                >
                    <CollapseButton
                        $hidden={!task.isMilestone}
                        $isCollapsed={showChildren}
                        onClick={handleCollapse}
                    >
                        <Collapse />
                    </CollapseButton>
                    <StatusCombobox
                        allowedStatuses={allowedTaskStatuses}
                        value={[status]}
                        onChange={handleStatusChange}
                        disabled={
                            !specialActionPermissions.includes(
                                TaskSpecialActionPermission.CanChangeStatus,
                            )
                        }
                    >
                        {({ toggleDropdown }) => (
                            <Tooltip
                                label={getStringStatusText(status.name)}
                                withArrow
                                transitionProps={{ transition: 'fade', duration: 200 }}
                                position="top"
                            >
                                <ActionIcon
                                    variant="transparent"
                                    onClick={e => {
                                        e.stopPropagation();
                                        toggleDropdown();
                                    }}
                                >
                                    <TaskIconNew status={status} isMilestone={task.isMilestone} />
                                </ActionIcon>
                            </Tooltip>
                        )}
                    </StatusCombobox>
                </StatusArea>
                <TaskLink to={getTaskRoute(id)} onClick={handleClick}>
                    <TaskInfo>
                        <TaskDetails>
                            {isRenaming ? (
                                <AutosizeInput
                                    ref={inputRef}
                                    value={draft}
                                    onBlur={() => onNameEditFinished({ id })}
                                    onChange={e => onNameDraftEdited({ id, name: e.target.value })}
                                    onClick={e => {
                                        e.stopPropagation();
                                    }}
                                    onKeyDown={handleKeyDown}
                                />
                            ) : (
                                <TaskName
                                    title={name}
                                    $linesMaxCount={
                                        linesMaxCount !== undefined ? String(linesMaxCount) : 'none'
                                    }
                                >
                                    {name}
                                </TaskName>
                            )}
                            <TaskTime>
                                {formatTaskTimeEstimate(
                                    timeSpent !== null ? Math.floor(timeSpent / 60) : 0,
                                    estimate,
                                )}
                            </TaskTime>
                        </TaskDetails>
                        <EmptySpace />
                    </TaskInfo>
                </TaskLink>
                <NonClickableArea
                    onClick={e => {
                        e.stopPropagation();
                    }}
                >
                    <AssigneeColumn>
                        <EnhancedPickUserCombobox
                            position="bottom"
                            data={userList}
                            value={assignee}
                            onChange={newAssignees => {
                                handleAssigneesChange(newAssignees);
                            }}
                            disabled={task.type === TaskType.Vacation}
                        >
                            {({ toggleDropdown }) => (
                                <AssignButton
                                    onClick={e => {
                                        e.stopPropagation();
                                        toggleDropdown();
                                    }}
                                >
                                    {assignee.length > 0 ? (
                                        <UserAvatarGroup
                                            users={assignee}
                                            onUserRemoved={handleAssigneesChange}
                                        />
                                    ) : (
                                        <Assign />
                                    )}
                                </AssignButton>
                            )}
                        </EnhancedPickUserCombobox>
                    </AssigneeColumn>

                    {showInitial && (
                        <ExpandableInitialEstimateInput
                            stateful
                            variant="unstyled"
                            onChange={value => onInitialEstimateChange({ taskId: id, value })}
                            initialEstimate={initialEstimate}
                            disabled={task.type === TaskType.Vacation}
                        />
                    )}

                    <DeadlineColumn>
                        {type === TaskType.Vacation ? (
                            <VacationEnchantedDatePicker {...datePickerProps}>
                                {({ isOpen }) => <DueDate {...{ dueDate, isOpen }} />}
                            </VacationEnchantedDatePicker>
                        ) : (
                            <EnchantedDatePicker {...datePickerProps}>
                                {({ isOpen }) => <DueDate {...{ dueDate, isOpen }} />}
                            </EnchantedDatePicker>
                        )}
                    </DeadlineColumn>
                    {showLastComment ? (
                        <CommentColumn>
                            {lastComment !== null && lastComment !== undefined ? (
                                <>
                                    <CommentContent
                                        data={lastComment}
                                        className={styles.comment}
                                        withTooltip
                                    />
                                    <CommentSeparator>{' | '}</CommentSeparator>
                                    <EnhancedPickUserCombobox
                                        position="bottom"
                                        disabled
                                        data={userList}
                                        value={[lastComment.author]}
                                    >
                                        {() => (
                                            <AssignButton>
                                                <UserAvatarGroup users={[lastComment.author]} />
                                            </AssignButton>
                                        )}
                                    </EnhancedPickUserCombobox>
                                </>
                            ) : (
                                <span>&mdash;</span>
                            )}
                        </CommentColumn>
                    ) : null}
                    <TaskActions
                        taskId={id}
                        taskName={name}
                        onRename={handleRename}
                        projectId={projectId}
                        onDelete={handleDelete}
                        moveModel={moveToOtherListModel}
                        copyTaskModel={copyTaskModel}
                        isSubtask={parentInfo !== null}
                    >
                        <OptionsColumn>
                            <Dots />
                        </OptionsColumn>
                    </TaskActions>
                </NonClickableArea>
            </TaskItemContainer>
            <TaskChildrenWrapper>
                {showChildren
                    ? children?.map(child => (
                          <TaskItem
                              key={child.id}
                              projectId={projectId}
                              parentInfo={{ id, name }}
                              task={child}
                              onClick={() => onChildClick?.(child)}
                              onDelete={(childId, childIsSubtask) => {
                                  onDelete(childId, childIsSubtask);
                              }}
                              userList={userList}
                              onDateRangeChange={onDateRangeChange}
                              onTaskStatusUpdate={onTaskStatusUpdate}
                              onTaskAssigneesUpdate={onTaskAssigneesUpdate}
                              nameUpdateModel={nameUpdateModel}
                              moveToOtherListModel={moveToOtherListModel}
                              disabled={disabled}
                              showLastComment={showLastComment}
                              copyTaskModel={copyTaskModel}
                              showInitial={showInitial}
                              initialEstimateModel={initialEstimateModel}
                              linesMaxCount={linesMaxCount}
                          />
                      ))
                    : null}
            </TaskChildrenWrapper>
        </TaskWrapper>
    );
};

const taskFadeIn = keyframes`
    from { opacity: 0.2; }
    to { opacity: 1; }
`;

const TaskWrapper = styled.div<{ $animate?: boolean }>`
    min-height: 52px;
    display: flex;
    flex-direction: column;
    ${({ $animate = false }) =>
        $animate &&
        css`
            animation: ${taskFadeIn} 0.15s;
        `}
`;

const TaskChildrenWrapper = styled.div`
    display: flex;
    flex-direction: column;
    padding-left: 32px;

    > * {
        border-top: 1px solid #e9ecef;
    }
`;

const CollapseButton = styled.div<{ $hidden: boolean; $isCollapsed: boolean }>`
    transition: transform 0.3s;
    transform: ${props => (props.$isCollapsed ? 'rotate(90deg)' : 'rotate(0deg)')};
    height: 24px;
    width: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;

    ${props =>
        props.$hidden &&
        css`
            opacity: 0;
            pointer-events: none;
            cursor: default;
        `}
`;

const TaskItemContainer = styled.div`
    border-color: #e9ecef;
    border-bottom-width: 1px;
    position: relative;
    display: grid;
    grid-template-columns: auto 1fr repeat(2, max-content);
    padding: 12px 16px;
    gap: 8px;

    &:hover {
        background-color: #fbfbf9;
    }
`;

const TaskInfo = styled.div`
    align-self: stretch;
    display: flex;
    min-width: 240px;
    align-items: center;
    gap: 8px;
    flex: 1;
    margin: auto 0;
    overflow: hidden;
`;

const EmptySpace = styled.div`
    flex: 1;
`;

const TaskDetails = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
`;

const TaskName = styled.div<{ $linesMaxCount: string }>`
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: ${props => props.$linesMaxCount};
    overflow: hidden;
    text-overflow: ellipsis;
    color: var(--Text-default, #212529);
    font:
        400 14px Inter,
        sans-serif;
`;

const TaskTime = styled.div`
    color: var(--Text-dimmed, #868e96);
    font:
        400 14px Inter,
        sans-serif;
    white-space: nowrap;
`;

const NonClickableArea = styled.div`
    display: flex;
    align-items: center;
`;

const AssigneeColumn = styled.div`
    align-self: stretch;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    width: 96px;
    margin: auto 0;
    margin-right: 8px;
`;

const AssignButton = styled.button`
    background: none;
    border: none;
    cursor: pointer;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
`;

const DeadlineColumn = styled.div`
    align-self: stretch;
    display: flex;
    align-items: flex-start;
    justify-content: flex-start;
    width: 96px;
    margin: auto 0;
`;

const OptionsColumn = styled.div`
    align-self: stretch;
    color: var(--Text-dimmed, #868e96);
    white-space: nowrap;
    margin: auto 0;
    padding: 0 6px;
    font:
        400 14px/1 Inter,
        sans-serif;
    cursor: pointer;
    text-align: center;
`;

const DatesText = styled.div<{ color?: string }>`
    color: ${props => props.color ?? 'var(--Text-dimmed, #868e96)'};
    font:
        400 14px Inter,
        sans-serif;
`;

const TaskLink = styled(Link)`
    flex: 1;
    display: flex;
    align-items: center;
    text-decoration: none;
    color: inherit;
    outline: none;
    cursor: pointer;

    &:focus {
        box-shadow: 0 0 0 2px rgb(0 123 255 / 25%);
    }

    &:focus:not(:focus-visible) {
        outline: none;
        box-shadow: none;
    }
`;

const CommentColumn = styled.div`
    align-self: stretch;
    display: flex;
    align-items: center;
    width: 248px;
`;

const CommentSeparator = styled.span`
    color: #212529;
    margin-left: auto;
    font-size: 16px;
`;
