import type { FC } from 'react';

import { Button } from '@mantine/core';

import { colors } from '~/styles/palette';

import CheckIcon from '~/assets/icons/check.svg?react';

type ApplyFiltersButtonProps = Readonly<{
    onClick?: () => void;
    disabled?: boolean;
    className?: string | undefined;
}>;

export const ApplyFiltersButton: FC<ApplyFiltersButtonProps> = props => {
    const { onClick, disabled = false, className } = props;

    return (
        <Button
            className={className}
            variant="light"
            color={colors.green}
            onClick={onClick}
            disabled={disabled}
            leftSection={<CheckIcon />}
        >
            Применить
        </Button>
    );
};
