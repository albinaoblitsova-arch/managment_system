import type { FC } from 'react';

import { styled } from 'styled-components';

import { EverhourWidget } from './EverhourWidget';
import { TaskInfo } from './TaskInfo/TaskInfo';

type DetailsProps = {
    className?: string;
};

export const Details: FC<DetailsProps> = ({ className }) => (
    <StyledDetails className={className}>
        <ContentWrapper>
            <EverhourWidget />
            <TaskInfo />
        </ContentWrapper>
    </StyledDetails>
);

const StyledDetails = styled.section`
    background-color: #ffffff;
    display: flex;
    flex-direction: column;
    font-family: Inter, sans-serif;
    justify-content: flex-start;
    height: 100%;
    overflow: hidden auto;
    word-wrap: break-word;
`;

const ContentWrapper = styled.div`
    max-width: 100%;
    box-sizing: border-box;
`;
