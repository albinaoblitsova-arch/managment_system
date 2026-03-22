import type { FC } from 'react';
import { useCallback, useState } from 'react';

import { useUnit } from 'effector-react';

import { $assignableUsers, $projectInfo } from '~/store/project/info';
import { copyModel, deletionModel } from '~/store/project/tasks';
import { $currentProjectFilters, $filteredTasks } from '~/store/project/views/list';

import { useTaskPresenter } from '~/components/Project/utils/groupBy';
import { TaskDeleteModal } from '~/components/shared/TaskDeleteModal';
import { CopyTaskDialog } from '~/components/TaskScreen/CopyTaskDialog/CopyTaskDialog';

import { ProjectPageProvider } from '~/providers/ProjectPageProvider';

import { FilterBar } from './FilterBar';
import { TaskGroup } from './TaskGroup';

import styles from './ProjectListView.module.scss';

export const ProjectListView: FC = () => {
    const { taskDeleteStarted, rootTasks, projectInfo, users, filters } = useUnit({
        taskDeleteStarted: deletionModel.taskDeleteStarted,
        rootTasks: $filteredTasks,
        projectInfo: $projectInfo,
        users: $assignableUsers,
        filters: $currentProjectFilters,
    });

    const [taskToDelete, setTaskToDelete] = useState<{ taskId: string; isSubtask: boolean } | null>(
        null,
    );

    // TODO: move filtering to the model
    const taskGroups = useTaskPresenter(
        rootTasks,
        filters.groupBy ?? null,
        filters.sortOrder ?? null,
        filters.selectedUserIds,
        projectInfo.allowedTaskStatuses,
        filters.showClosed,
    );

    const handleTaskDelete = useCallback((taskId: string, isSubtask: boolean) => {
        setTaskToDelete({ taskId, isSubtask });
    }, []);

    const confirmDelete = useCallback(() => {
        if (taskToDelete !== null) {
            taskDeleteStarted({ id: taskToDelete.taskId, isSubtask: taskToDelete.isSubtask });
            setTaskToDelete(null);
        }
    }, [taskToDelete, taskDeleteStarted]);

    return (
        <>
            <FilterBar />
            <ProjectPageProvider>
                <div className={styles.container}>
                    {taskGroups.map(group => (
                        <TaskGroup
                            key={`${group.kind}-${group.id}`}
                            data={group}
                            groupingType={filters.groupBy ?? null}
                            userList={users}
                            onTaskDelete={handleTaskDelete}
                            showLastComment={filters.showLastComment}
                            showInitial={filters.showInitial}
                        />
                    ))}
                </div>
            </ProjectPageProvider>
            <TaskDeleteModal
                isOpen={taskToDelete !== null}
                onClose={() => {
                    setTaskToDelete(null);
                }}
                onDelete={confirmDelete}
                isSubtask={taskToDelete?.isSubtask ?? false}
            />
            <CopyTaskDialog copyTaskModel={copyModel} />
        </>
    );
};
