import type { FC } from 'react';

import { styled } from 'styled-components';

import { vwSmallDown } from '~/styles/lib';

type HeaderProps = {
    title: string;
};

export const Header: FC<HeaderProps> = ({ title }) => (
    <HeaderWrapper>
        <PageTitle>{title}</PageTitle>
    </HeaderWrapper>
);

const HeaderWrapper = styled.header`
    background-color: #ffffff;
    padding: 28px 32px 16px;

    @media (width <= 991px) {
        padding: 20px;
    }

    ${vwSmallDown} {
        padding: unset;
    }
`;

const PageTitle = styled.h1`
    color: #000000;
    font:
        600 24px/1 Inter,
        sans-serif;

    ${vwSmallDown} {
        margin-block: unset;
    }
`;
