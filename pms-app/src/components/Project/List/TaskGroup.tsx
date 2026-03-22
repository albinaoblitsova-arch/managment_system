import type { FC } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { useStoreMap, useUnit } from 'effector-react';

import * as A from 'fp-ts/Array';
import * as D from 'fp-ts/Date';
import { pipe } from 'fp-ts/function';
import * as Ord from 'fp-ts/Ord';

import { styled } from 'styled-components';
import { match } from 'ts-pattern';

import { projectFiltersKV } from '~/store/project/filters';
import { defaultFilters } from '~/store/project/filters/kv/lib';
import { $projectInfo, $projectListType } from '~/store/project/info';
import {
    $creatingTaskIds,
    copyModel,
    moveToOtherListModel,
    nameUpdateModel,
    projectTaskGroupCollapseToggled,
    projectTaskGroupInputVisibleChanged,
    projectTaskGroupInputVisibleKV,
    projectTaskGroupsCollapsedKV,
    projectTasksKV,
    updateAssigneesModel,
    updateInitialEstimateModel,
    updateRangeModel,
    updateStatusModel,
} from '~/store/project/tasks';
import { getValueFromRecordKVWithDefault } from '~/store/shared/kv/record';

import type { ShortUserInfo } from '~/api/user/contracts';

import { ListType } from '~/types/project/ListType';
import type { ProjectTaskGroup } from '~/types/project/ProjectTaskGroup';
import { SortType } from '~/types/SortType';
import type { Task } from '~/types/task/Task';
import type { TaskStatusNew } from '~/types/task/TaskStatus';
import { TaskGroupingType } from '~/types/TaskTypes';

import type { ISODate } from '~/utils/opaque/iso-date';
import { ISODateIso } from '~/utils/opaque/iso-date';

import { TaskGroupHeader } from '~/components/Project/List/TaskGroupHeader';
import { CreateTaskRow } from '~/components/shared/CreateTaskRow';
import { LazyList } from '~/components/shared/LazyList';
import { TaskItemOrSkeleton } from '~/components/shared/TaskItem/TaskItemOrSkeleton';
import { AddTaskButton, TaskGroupContainer, TaskListContainer } from '~/components/TaskList/Tables';

import Plus from '~/assets/icons/plus.svg';

type TaskGroupProps = {
    data: ProjectTaskGroup;
    groupingType: TaskGroupingType | null;
    userList: ShortUserInfo[];
    onTaskDelete: (taskId: string, isSubtask: boolean) => void;
    showLastComment: boolean;
    showInitial: boolean;
};

const IsoDateOrd = pipe(
    D.Ord,
    Ord.contramap((date: ISODate) => ISODateIso.from(date)),
);

const TaskOrd = Ord.fromCompare((a: Task, b: Task) => {
    const aDueDate = a.dueDate;
    const bDueDate = b.dueDate;
    if (aDueDate === null) return 1;
    if (bDueDate === null) return -1;

    return IsoDateOrd.compare(aDueDate, bDueDate);
});

export const TaskGroup: FC<TaskGroupProps> = ({
    data,
    groupingType,
    userList,
    onTaskDelete,
    showLastComment,
    showInitial,
}) => {
    const { id: groupId, widget, tasks, props, timeInfo } = data;

    const {
        projectInfo,
        creatingTaskIds,
        setInputVisible,
        toggleCollapse,
        onTaskRangeChange,
        onTaskStatusUpdate,
        onTaskAssigneesUpdate,
        setDueDateSort,

        projectListType,
    } = useUnit({
        projectInfo: $projectInfo,
        creatingTaskIds: $creatingTaskIds,
        projectTasks: projectTasksKV.$kv,

        setInputVisible: projectTaskGroupInputVisibleChanged,
        toggleCollapse: projectTaskGroupCollapseToggled,
        onTaskRangeChange: updateRangeModel.updateInitiated,
        onTaskStatusUpdate: updateStatusModel.updateInitiated,
        onTaskAssigneesUpdate: updateAssigneesModel.updateInitiated,
        setDueDateSort: projectFiltersKV.setDueDateSort,

        projectListType: $projectListType,
    });

    const isCollapsed = useStoreMap({
        store: projectTaskGroupsCollapsedKV.$kv,
        fn: kv => getValueFromRecordKVWithDefault({ kv, key: groupId, defaultValue: false }),
        keys: [groupId],
    });

    const isInputVisible = useStoreMap({
        store: projectTaskGroupInputVisibleKV.$kv,
        fn: kv => getValueFromRecordKVWithDefault({ kv, key: groupId, defaultValue: false }),
        keys: [groupId],
    });

    const dueDateSort = useStoreMap({
        store: projectFiltersKV.$kv,
        fn: projects =>
            getValueFromRecordKVWithDefault({
                kv: projects,
                key: projectInfo.id,
                defaultValue: defaultFilters,
            }).dueDateSort,
        keys: [projectInfo.id],
    });

    const inputRef = useRef<HTMLInputElement>(null);

    const [isInputAtTop, setIsInputAtTop] = useState(false);

    const showInput = (atTop: boolean) => {
        setIsInputAtTop(atTop);
        setInputVisible({ groupId, visible: true });
    };

    const hideInput = () => {
        setInputVisible({ groupId, visible: false });
    };

    const toggleCollapseHandler = () => {
        toggleCollapse({ groupId });
    };

    const handleTaskDelete = (taskId: string, isSubtask: boolean) => {
        onTaskDelete(taskId, isSubtask);
    };

    const handleDueDateSortChange = () => {
        if (dueDateSort === null) {
            setDueDateSort({ projectId: projectInfo.id, dueDateSort: SortType.ASC });
        } else if (dueDateSort === SortType.ASC) {
            setDueDateSort({ projectId: projectInfo.id, dueDateSort: SortType.DESC });
        } else {
            setDueDateSort({ projectId: projectInfo.id, dueDateSort: null });
        }
    };

    const sortedTasks = useMemo(
        () =>
            pipe(
                tasks,
                A.sort(
                    match(dueDateSort)
                        .with(null, () => Ord.trivial)
                        .with(SortType.ASC, () => TaskOrd)
                        .with(SortType.DESC, () => Ord.reverse(TaskOrd))
                        .exhaustive(),
                ),
            ),
        [tasks, dueDateSort],
    );

    useEffect(() => {
        if (isInputVisible) {
            setTimeout(() => inputRef.current?.focus(), 0);
        }
    }, [isInputVisible]);

    return (
        <TaskGroupContainer>
            <TaskGroupHeader
                onAddTask={() => {
                    showInput(true);
                }}
                dueDateSort={dueDateSort}
                onDueDateSortChange={handleDueDateSortChange}
                onCollapse={toggleCollapseHandler}
                isCollapsed={isCollapsed}
                widget={widget}
                taskCount={tasks.length}
                timeInfo={timeInfo}
                showLastComment={showLastComment}
                showInitial={showInitial}
            />
            {!isCollapsed && (
                <TaskListContainer>
                    {isInputVisible && isInputAtTop ? (
                        <CreateTaskRow
                            projectId={projectInfo.id}
                            userList={userList}
                            // @ts-expect-error TODO make it NEA
                            defaultStatus={
                                groupingType === TaskGroupingType.ByStatus
                                    ? (props as TaskStatusNew)
                                    : projectInfo.allowedTaskStatuses[0]
                            }
                            onClose={hideInput}
                            isInputAtTop={isInputAtTop}
                        />
                    ) : null}
                    <LazyList items={sortedTasks} listComponent={TaskList}>
                        {({ data: task, visible }) => (
                            <TaskItemOrSkeleton
                                key={task.id}
                                projectId={projectInfo.id}
                                parentInfo={
                                    task.parentId !== null ? { id: task.parentId, name: '' } : null
                                }
                                task={task}
                                onDelete={(taskId, isSubtask) => {
                                    handleTaskDelete(taskId, isSubtask);
                                }}
                                userList={userList}
                                onDateRangeChange={(taskId, startDate, dueDate) =>
                                    onTaskRangeChange({ taskId, startDate, dueDate })
                                }
                                onTaskStatusUpdate={onTaskStatusUpdate}
                                onTaskAssigneesUpdate={onTaskAssigneesUpdate}
                                nameUpdateModel={nameUpdateModel}
                                moveToOtherListModel={moveToOtherListModel}
                                copyTaskModel={copyModel}
                                initialEstimateModel={updateInitialEstimateModel}
                                withAnimation
                                disabled={creatingTaskIds.has(task.id)}
                                showLastComment={showLastComment}
                                showInitial={showInitial}
                                linesMaxCount={2}
                                visible={visible}
                            />
                        )}
                    </LazyList>
                    {isInputVisible && !isInputAtTop ? (
                        <CreateTaskRow
                            projectId={projectInfo.id}
                            userList={userList}
                            // @ts-expect-error TODO make it NEA
                            defaultStatus={
                                groupingType === TaskGroupingType.ByStatus
                                    ? (props as TaskStatusNew)
                                    : projectInfo.allowedTaskStatuses[0]
                            }
                            onClose={hideInput}
                            isInputAtTop={isInputAtTop}
                        />
                    ) : null}
                    {!isInputVisible && projectListType !== ListType.Vacation && (
                        <AddTaskButton
                            $asRowItem
                            onClick={() => {
                                showInput(false);
                            }}
                        >
                            <img src={Plus} alt="Add task" />
                            <span>Добавить задачу</span>
                        </AddTaskButton>
                    )}
                </TaskListContainer>
            )}
        </TaskGroupContainer>
    );
};

const TaskList = styled.div`
    display: flex;
    flex-direction: column;

    > :not(:last-child) {
        border-bottom: 1px solid #e9ecef;
    }
`;
