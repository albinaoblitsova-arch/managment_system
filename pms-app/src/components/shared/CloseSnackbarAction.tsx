import type { FC } from 'react';

import { ActionIcon } from '@mantine/core';

import { IconX } from '@tabler/icons-react';
import type { SnackbarKey } from 'notistack';
import { useSnackbar } from 'notistack';

type CloseSnackbarActionProps = {
    snackbarKey: SnackbarKey;
};

export const CloseSnackbarAction: FC<CloseSnackbarActionProps> = ({ snackbarKey }) => {
    const { closeSnackbar } = useSnackbar();

    return (
        <ActionIcon
            onClick={() => {
                closeSnackbar(snackbarKey);
            }}
            size="sm"
            variant="transparent"
            style={{ color: 'white' }}
        >
            <IconX size={16} />
        </ActionIcon>
    );
};
