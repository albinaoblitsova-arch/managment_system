import type { FC } from 'react';

import { styled } from 'styled-components';

import { CareTaskDescription } from '~/components/CareTask/CareTaskDescription';
import { CareTaskForm } from '~/components/CareTask/CareTaskForm/CareTaskForm';

const CareTaskWrapper = styled.div`
    display: flex;
    flex-direction: column;
    padding-top: 24px;
    gap: 40px;
`;

export const CareTask: FC = () => (
    <CareTaskWrapper>
        <CareTaskDescription />
        <CareTaskForm />
    </CareTaskWrapper>
);
