// TODO: move in model
import type { FC, PropsWithChildren } from 'react';
import { createContext, useCallback, useContext, useState } from 'react';

type TaskOpenState = Record<string, boolean>;

type ProjectPageContextType = {
    openTasks: TaskOpenState;
    setTaskOpen: (taskId: string, isOpen: boolean) => void;
};

const ProjectPageContext = createContext<ProjectPageContextType | undefined>(undefined);

export const ProjectPageProvider: FC<PropsWithChildren> = ({ children }) => {
    const [openTasks, setOpenTasks] = useState<TaskOpenState>({});

    const setTaskOpen = useCallback((taskId: string, isOpen: boolean) => {
        setOpenTasks(prev => ({ ...prev, [taskId]: isOpen }));
    }, []);

    return (
        <ProjectPageContext.Provider value={{ openTasks, setTaskOpen }}>
            {children}
        </ProjectPageContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useIsTaskOpen = (taskId: string): [boolean, (isOpen: boolean) => void] => {
    const context = useContext(ProjectPageContext);
    if (!context) {
        throw new Error('useIsTaskOpen must be used within a ProjectPageProvider');
    }

    const isOpen = context.openTasks[taskId] ?? false;
    const setIsOpen = useCallback(
        (opened: boolean) => {
            context.setTaskOpen(taskId, opened);
        },
        [context, taskId],
    );

    return [isOpen, setIsOpen];
};
