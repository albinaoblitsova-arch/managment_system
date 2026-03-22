import type { FC } from 'react';

import { Button, Group } from '@mantine/core';

import { useStoreMap, useUnit } from 'effector-react';

import { enqueueSnackbar } from 'notistack';
import { Link } from 'react-router-dom';
import { styled } from 'styled-components';

import { closeSnackbarAction } from '~/store/shared/notistack/lib';
import { taskDetailsModel } from '~/store/task-details';

import { getNullableTaskFields } from '~/utils/taskUtils';

import { useTaskNavigation } from '~/hooks/useTaskNavigation';

import ToUpperIcon from '~/assets/icons/to-upper.svg?react';
import WeeekIcon from '~/assets/icons/weeek.svg?react';

const makeWeeekUrl = (id: string) => `https://app.weeek.net/ws/645568/task/${id}`;

const commonParentLinkProps = {
    size: 'xs',
    color: 'gray',
    variant: 'transparent',
    leftSection: <ToUpperIcon />,
} as const;

const rangeModel = taskDetailsModel.actions.updateRange.task;

export const TaskNavigation: FC = () => {
    const { getTaskRoute } = useTaskNavigation();

    const { rangeDropdownOpen, isUpdating } = useUnit({
        rangeDropdownOpen: rangeModel.taskRangeDropdown.$isOpen,
        isUpdating: taskDetailsModel.$isUpdating,
    });

    const task = useStoreMap(
        taskDetailsModel.$currentTask,
        getNullableTaskFields(['id', 'weeekId', 'parent']),
    );

    // TODO: move in effect
    const handleCopyTaskId = () => {
        if (task === null) return;
        void navigator.clipboard.writeText(`#${task.id}`);
        enqueueSnackbar('Номер задачи скопирован в буфер обмена', {
            variant: 'success',
            action: closeSnackbarAction,
        });
    };

    const showDisabledParentLink = isUpdating || rangeDropdownOpen;

    if (task === null) return null;

    return (
        <NavigationWrapper>
            {task.parent !== null &&
                (showDisabledParentLink ? (
                    <Button disabled {...commonParentLinkProps}>
                        {task.parent.name}
                    </Button>
                ) : (
                    <Button
                        component={Link}
                        to={getTaskRoute(task.parent.id)}
                        {...commonParentLinkProps}
                    >
                        {task.parent.name}
                    </Button>
                ))}
            <Group gap={5} ml="auto">
                <Button size="xs" color="gray" variant="transparent" onClick={handleCopyTaskId}>
                    #{task.id}
                </Button>
                {task.weeekId !== null && (
                    <>
                        <Separator>|</Separator>
                        <Button
                            size="xs"
                            color="gray"
                            variant="transparent"
                            leftSection={<WeeekIcon />}
                            onClick={() => {
                                if (task.weeekId !== null)
                                    window.open(makeWeeekUrl(task.weeekId), '_blank');
                            }}
                        >
                            Открыть задачу в WEEEK
                        </Button>
                    </>
                )}
            </Group>
        </NavigationWrapper>
    );
};

const NavigationWrapper = styled.div`
    display: flex;
    align-items: center;
    gap: 16px;
    margin-top: 16px;
`;

const Separator = styled.span`
    color: #ced4da;
    font-size: 14px;
`;
