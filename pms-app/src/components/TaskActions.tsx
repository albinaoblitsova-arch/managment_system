import type { FC, MouseEvent, PropsWithChildren } from 'react';

import { Menu } from '@mantine/core';

import { useUnit } from 'effector-react';

import { enqueueSnackbar } from 'notistack';

import type { TaskCopyModel } from '~/store/task-actions/task-copy';
import type { TaskMoveToOtherProjectModel } from '~/store/task-actions/task-move-to-other-project';

type TaskActionsProps = {
    onRename?: (event: MouseEvent) => void;
    onDelete?: (event: MouseEvent) => void;
    taskId: string;
    taskName: string;
    projectId: string | null;
    moveModel: TaskMoveToOtherProjectModel;
    isSubtask?: boolean;
    copyTaskModel: TaskCopyModel;
};

export const TaskActions: FC<PropsWithChildren<TaskActionsProps>> = ({
    children,
    onRename,
    onDelete,
    taskId,
    taskName,
    projectId,
    moveModel,
    isSubtask = false,
    copyTaskModel,
}) => {
    const { onMoveStart, onCopyStart } = useUnit({
        onMoveStart: moveModel.movingProcessStarted,
        onCopyStart: copyTaskModel.copyingProcessStarted,
    });

    const handleCopyTaskLink = () => {
        const taskUrl =
            projectId !== null
                ? `${window.location.origin}/projects/${projectId}?taskId=${taskId}`
                : `${window.location.origin}/home?taskId=${taskId}`;
        void navigator.clipboard.writeText(taskUrl);
        enqueueSnackbar('Ссылка на задачу скопирована в буфер обмена', { variant: 'success' });
    };

    const handleMoveToList = () => {
        onMoveStart({ taskId, taskName });
    };

    const handleCopyTask = () => {
        onCopyStart(taskId);
    };

    return (
        <Menu>
            <Menu.Target>{children}</Menu.Target>
            <Menu.Dropdown>
                {onRename ? <Menu.Item onClick={onRename}>Переименовать</Menu.Item> : null}
                <Menu.Item onClick={handleMoveToList}>Переместить в другой лист</Menu.Item>
                <Menu.Item onClick={handleCopyTaskLink}>Копировать ссылку на задачу</Menu.Item>
                <Menu.Item onClick={handleCopyTask}>Копировать задачу</Menu.Item>

                {onDelete ? (
                    <Menu.Item onClick={onDelete} color="red">
                        {isSubtask ? 'Удалить подзадачу' : 'Удалить'}
                    </Menu.Item>
                ) : null}
            </Menu.Dropdown>
        </Menu>
    );
};
