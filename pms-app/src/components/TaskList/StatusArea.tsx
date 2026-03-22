import type { FC, MouseEvent, PropsWithChildren } from 'react';

import { styled } from 'styled-components';

export const StatusArea: FC<PropsWithChildren<{ onClick?: (e: MouseEvent) => void }>> = ({
    children,
    onClick,
}) => <Container onClick={onClick}>{children}</Container>;

const Container = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
`;
