import type { FC } from 'react';

import type { ButtonProps } from '@mantine/core';
import { Button, Text, UnstyledButton } from '@mantine/core';

import { useUnit } from 'effector-react';

import { IconTrash } from '@tabler/icons-react';

import { projectDescription } from '~/store/project';

const texts = {
    resetLabel: 'Очистить',
    restoreLabel: 'Вы очистили описание.',
    restoreButtonLabel: (rest: number) => `Отменить (${rest})`,
} as const;

const viewModel = {
    timeRest: projectDescription.$timeRest,
    isTimerRunning: projectDescription.$isTimerRunning,
    restore: projectDescription.restore,
};

type UpdateModalResetButtonProps = Readonly<{
    size: ButtonProps['size'];
    disabled: ButtonProps['disabled'];
    className?: string;
}>;

export const UpdateModalResetButton: FC<UpdateModalResetButtonProps> = props => {
    const { className, ...restProps } = props;
    const { timeRest, isTimerRunning, restore } = useUnit(viewModel);

    return isTimerRunning ? (
        <Text size="sm" className={className} c="dimmed" lh="16px">
            {texts.restoreLabel}{' '}
            <UnstyledButton
                styles={{
                    root: {
                        color: 'inherit',
                        fontSize: 'inherit',
                        fontWeight: 'inherit',
                        lineHeight: 'inherit',
                        letterSpacing: 'inherit',
                        textDecoration: 'underline',
                        textDecorationStyle: 'dotted',
                        textDecorationSkipInk: 'none',
                        textUnderlineOffset: '3px',
                    },
                }}
                onClick={restore}
            >
                {texts.restoreButtonLabel(timeRest)}
            </UnstyledButton>
        </Text>
    ) : (
        <Button
            className={className}
            type="reset"
            leftSection={<IconTrash size={16} />}
            variant="outline"
            {...restProps}
        >
            {texts.resetLabel}
        </Button>
    );
};
