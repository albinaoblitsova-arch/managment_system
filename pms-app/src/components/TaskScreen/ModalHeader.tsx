import type { FC } from 'react';
import { useMemo } from 'react';

import { styled } from 'styled-components';

import type { TaskFull } from '~/types/task/TaskFull';

import { Breadcrumbs } from '../shared/Breadcrumbs';

type ModalHeaderProps = {
    task: TaskFull | null;
};

export const ModalHeader: FC<ModalHeaderProps> = ({ task }) => {
    const pathItems = useMemo(() => {
        if (!task) return [];
        const items = [
            { name: task.project.space.name, link: null },
            { name: task.project.name, link: `/projects/${task.project.id}` },
        ];

        if (task.parent) {
            items.push({ name: task.parent.name, link: `?taskId=${task.parent.id}` }); // TODO: Use navigateToTask instead
        }

        return items;
    }, [task]);

    return (
        <StyledModalHeader>{task ? <Breadcrumbs pathItems={pathItems} /> : null}</StyledModalHeader>
    );
};

const StyledModalHeader = styled.header`
    overflow: hidden;
`;
