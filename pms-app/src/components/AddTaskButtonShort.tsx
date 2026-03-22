import type { MouseEvent } from 'react';

import { Button } from '@mantine/core';

import { useUnit } from 'effector-react';

import { IconPlus } from '@tabler/icons-react';

import { modalOpened } from '~/store/shared/task-creation-modal';
import { $currentUser } from '~/store/user/model';

type AddTaskButtonShortProps = {
    // TODO rename prop
    isHome: boolean;
    className?: string;
};

export const AddTaskButtonShort = ({ isHome, className }: AddTaskButtonShortProps) => {
    const { user, openCreationModal } = useUnit({
        user: $currentUser,
        openCreationModal: modalOpened,
    });

    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
        openCreationModal({
            dueDate: null,
            selectedUsers: isHome && user ? [user] : [],
            project: null,
        });
        event.stopPropagation();
    };

    return (
        <Button
            className={className}
            variant="default"
            size="xs"
            leftSection={<IconPlus size={16} />}
            onClick={handleClick}
        >
            Новая задача
        </Button>
    );
};
