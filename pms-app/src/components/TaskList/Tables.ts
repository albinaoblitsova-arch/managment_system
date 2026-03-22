import { css, styled } from 'styled-components';

import { vwSmallDown } from '~/styles/lib';

export const TableHeader = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    justify-content: flex-start;
    padding: 8px 16px;
    flex: 1;
`;

export const ColumnHeader = styled.div`
    color: var(--Text-dimmed, #868e96);
    font:
        400 14px/1 Inter,
        sans-serif;
`;

export const AddTaskButton = styled.button<{ $asRowItem?: boolean }>`
    align-self: stretch;
    display: flex;
    align-items: center;
    gap: 8px;
    justify-content: flex-start;
    margin: auto 0;
    background: none;
    border: none;
    color: #868e96;
    font:
        500 14px/1 Inter,
        sans-serif;
    cursor: pointer;

    &:disabled {
        cursor: not-allowed;
    }

    ${({ $asRowItem }) =>
        $asRowItem === true &&
        css`
            padding: 12px;
            margin-left: 38px;
        `}
`;

export const TaskListContainer = styled.div`
    width: 100%;
    overflow-x: hidden;

    @container (width > 40em) {
        padding-inline: 20px;
    }
`;

export const TaskGroupContainer = styled.section`
    display: flex;
    width: 100%;
    flex-direction: column;
    justify-content: flex-start;
    margin-bottom: 16px;

    ${vwSmallDown} {
        min-width: 40em;
    }
`;
