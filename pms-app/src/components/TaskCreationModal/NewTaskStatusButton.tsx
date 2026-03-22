import type { FC } from 'react';
import { forwardRef } from 'react';

import type { ButtonProps } from '@mantine/core';
import { Button } from '@mantine/core';

import type { TaskStatusNew } from '~/types/task/TaskStatus';

import { getStringStatusText } from '~/utils/taskStatusUtils';

import { SharedControlStyles } from '~/components/shared/SharedControlStyles';
import { StatusCombobox } from '~/components/StatusCombobox';

type TaskStatusButtonProps = {
    status: TaskStatusNew;
    allowedStatuses: TaskStatusNew[];
    onChange: (newStatus: TaskStatusNew) => void;
    className?: string;
    disabled?: boolean;
};
export const NewTaskStatusButton: FC<TaskStatusButtonProps> = ({
    status,
    allowedStatuses,
    onChange,
    className,
    disabled = false,
}) => (
    <StatusCombobox
        value={[status]}
        allowedStatuses={allowedStatuses}
        onChange={([newStatus]) => {
            if (newStatus !== undefined) onChange(newStatus);
        }}
    >
        {({ toggleDropdown }) => (
            <StatusButton
                status={status}
                onClick={toggleDropdown}
                className={className}
                disabled={disabled}
            />
        )}
    </StatusCombobox>
);

type StatusButtonProps = {
    status: TaskStatusNew;
    onClick: () => void;
} & ButtonProps;

const StatusButton = forwardRef<HTMLButtonElement, StatusButtonProps>(
    ({ status, onClick, ...props }, ref) => (
        <Button
            ref={ref}
            onClick={onClick}
            styles={{
                root: {
                    ...SharedControlStyles,
                    fontSize: '12px',
                    fontWeight: '400',
                    color: status.textColor,
                    backgroundColor: status.color,
                    width: 'fit-content',
                    padding: '5px 12px',
                    height: 28,
                },
            }}
            {...props}
        >
            {getStringStatusText(status.name).toUpperCase()}
        </Button>
    ),
);
