import type { FC } from 'react';

import { styled } from 'styled-components';

import { CareTask } from '~/components/CareTask/CareTask';

import { vwSmallDown } from '~/styles/lib';

const MainContent = styled.div`
    flex: 1;
    display: flex;
    flex-direction: column;
    background-color: #ffffff;
    align-items: center;
    justify-content: center;
    padding-block: 32px;

    ${vwSmallDown} {
        padding-block: 24px;
    }
`;

const ScrollableContent = styled.div`
    max-width: 640px;
    padding-inline: 32px;

    ${vwSmallDown} {
        padding-inline: 12px;
    }
`;

const CareTaskTitle = styled.h2`
    line-height: 1.34;
    font-weight: 600;
    font-size: 1.5rem;
    margin: 0;

    ${vwSmallDown} {
        font-size: 1.25rem;
        line-height: 1.2;
    }
`;

export const CareTaskPage: FC = () => (
    <MainContent>
        <ScrollableContent>
            <CareTaskTitle>FEIP - Requests 🤗</CareTaskTitle>
            <CareTask />
        </ScrollableContent>
    </MainContent>
);
