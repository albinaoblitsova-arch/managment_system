import type { FC } from 'react';

import { useUnit } from 'effector-react';

import { styled } from 'styled-components';

import { model as userModel } from '~/store/other-user';

type UserTaggedProps = {
    id: string;
    name: string;
};

export const UserTagged: FC<UserTaggedProps> = ({ name }) => {
    const { onClick } = useUnit({ onClick: userModel.tryToRecoverTaggedUserInitiated });

    const handleClick = () => {
        onClick({ query: name });
    };

    return <StyledUserTagged onClick={handleClick}>@{name}</StyledUserTagged>;
};

const StyledUserTagged = styled.span`
    font-weight: 500;
    font-size: 12px;
    cursor: pointer;
    background: #e9ecef;
    border-radius: 4px;
    padding: 5px 8px;
    color: #495057;
`;
