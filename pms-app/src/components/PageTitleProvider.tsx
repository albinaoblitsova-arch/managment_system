import type { FC, PropsWithChildren } from 'react';
import { useEffect, useMemo, useRef } from 'react';

import { useUnit } from 'effector-react';

import { useLocation, useMatch } from 'react-router-dom';

import { $projectInfo, getProjectInfoQuery } from '~/store/project/info';
import { taskDetailsModel } from '~/store/task-details';

import type { ProjectInfo } from '~/api/projects/contracts';

import type { Task } from '~/types/task/Task';

const routeConfig = {
    base: {
        path: '/',
        title: () => 'Task Manager',
    },
    home: {
        path: '/home',
        title: () => 'Мои задачи',
    },
    login: {
        path: '/login',
        title: () => 'Вход',
    },
    loginConfirm: {
        path: '/login/confirm',
        title: () => 'Подтверждение входа',
    },
    project: {
        path: '/projects/:projectId',
        title: (projectInfo?: ProjectInfo) => projectInfo?.name ?? 'Проект не найден',
    },
    task: {
        path: 'task',
        title: (task?: Task) => task?.name ?? 'Задача не найдена',
    },
} as const;

export const PageTitleProvider: FC<PropsWithChildren> = ({ children }) => {
    const location = useLocation();
    const match = useMatch('/projects/:projectId');
    const projectId = match?.params.projectId;
    const taskId = new URLSearchParams(location.search).get('taskId');
    const prevTitle = useRef(document.title);

    const { projectInfo, currentTask, projectInfoError } = useUnit({
        projectInfo: $projectInfo,
        projectInfoError: getProjectInfoQuery.$error,
        currentTask: taskDetailsModel.$currentTask,
    });

    const isProjectError = projectInfoError !== null;

    const title = useMemo(() => {
        let newTitle = routeConfig.base.title();

        if (taskId !== null && currentTask?.id === taskId) {
            newTitle = routeConfig.task.title(currentTask);
        } else if (projectId !== undefined) {
            if (isProjectError) {
                newTitle = 'Ошибка загрузки проекта';
            } else if (projectInfo.id === projectId) {
                newTitle = routeConfig.project.title(projectInfo);
            } else {
                return prevTitle.current;
            }
        } else {
            const route = Object.values(routeConfig).find(r => r.path === location.pathname);
            if (route) {
                newTitle = route.title();
            }
        }

        return `${newTitle} | ${routeConfig.base.title()}`;
    }, [location.pathname, taskId, projectId, projectInfo, currentTask, isProjectError]);

    useEffect(() => {
        document.title = title;
        prevTitle.current = title;
    }, [title]);

    return children;
};
