import type { FC } from 'react';

import { styled } from 'styled-components';

type ActivityItemProps = {
    description: string;
    date: string;
    statusChange?: {
        from: string;
        to: string;
    };
};

export const ActivityItem: FC<ActivityItemProps> = ({ description, date, statusChange }) => (
    <StyledActivityItem>
        <Description>
            <span style={{ lineHeight: '1.8' }}>{description}</span>
            {statusChange ? (
                <StatusChange>
                    <Status>{statusChange.from}</Status>
                    <Arrow>→</Arrow>
                    <Status>{statusChange.to}</Status>
                </StatusChange>
            ) : null}
        </Description>
        <Date>{date}</Date>
    </StyledActivityItem>
);

const StyledActivityItem = styled.div`
    display: flex;
    align-items: flex-start;
    font-size: 14px;
    color: #868e96;
    font-weight: 400;
    line-height: 1;
    justify-content: space-between;
    flex-wrap: wrap;
    min-height: 18px;
    margin: 8px 0;
    padding: 0 16px;
`;

const Description = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
`;

const Date = styled.div`
    align-self: stretch;
    gap: 8px;
`;

const StatusChange = styled.div`
    display: flex;
    align-items: center;

    /* gap: 4px; */

    /* margin-top: 4px; */
`;

const Status = styled.div`
    display: flex;
    align-items: center;
    gap: 4px;
    white-space: nowrap;

    &::before {
        display: inline-block;
        border-radius: 50%;
        background-color: #868e96;
        width: 12px;
        height: 12px;
        content: '';
    }

    &:last-child::before {
        background-color: #e78945;
    }
`;

const Arrow = styled.span`
    margin: 0 4px;
`;
