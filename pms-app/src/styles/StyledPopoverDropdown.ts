import { Popover } from '@mantine/core';

import { styled } from 'styled-components';

export const StyledPopoverDropdown = styled(Popover.Dropdown)<{ $padding?: string }>`
    display: flex;
    gap: 12px;
    padding: ${({ $padding }) => $padding ?? '16px'};
    border-radius: 8px;
    border: 1px solid var(--Gray-30, #e9ecef);
    background: var(--Background-body, #ffffff);
    box-shadow:
        0 1px 3px 0 rgb(0 0 0 / 5%),
        0 10px 15px -5px rgb(0 0 0 / 10%),
        0 7px 7px -5px rgb(0 0 0 / 4%);
    max-width: 100%;
`;
