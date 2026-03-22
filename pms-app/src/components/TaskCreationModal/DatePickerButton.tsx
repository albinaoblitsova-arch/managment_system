import { forwardRef } from 'react';

import type { ButtonProps } from '@mantine/core';
import { Button } from '@mantine/core';

import { SharedControlStyles } from '~/components/shared/SharedControlStyles';

import CalendarIcon from '~/assets/icons/calendar.svg?react';

type DatePickerButtonProps = {
    value?: string;
} & ButtonProps;

export const DatePickerButton = forwardRef<HTMLButtonElement, DatePickerButtonProps>(
    ({ value = '', ...props }, ref) => (
        <Button
            {...props}
            ref={ref}
            leftSection={<CalendarIcon />}
            styles={{
                root: {
                    ...SharedControlStyles,
                    fontSize: '14px',
                    fontWeight: '400',
                },
            }}
        >
            {value !== '' ? value : 'Дедлайн'}
        </Button>
    ),
);

DatePickerButton.displayName = 'DatePickerButton';
