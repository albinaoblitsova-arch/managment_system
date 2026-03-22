import type { FC } from 'react';
import { Fragment } from 'react';

import * as A from 'fp-ts/Array';
import { pipe } from 'fp-ts/function';

import { Link } from 'react-router-dom';
import { styled } from 'styled-components';

import { JSXMonoid } from '~/utils/jsxUtils';

import SlashIcon from '~/assets/icons/slash.svg?react';

type BreadcrumbItemProps = {
    name: string;
    link: string | null;
};

type BreadcrumbsProps = {
    pathItems: BreadcrumbItemProps[];
    onDismiss?: () => void;
};

export const Breadcrumbs: FC<BreadcrumbsProps> = ({ pathItems, onDismiss }) => {
    const breadcrumbs = pipe(
        pathItems,
        A.mapWithIndex((index, item) => (
            <Fragment key={index}>
                {item.link !== null ? (
                    <StyledLink to={item.link} onClick={() => onDismiss?.()} title={item.name}>
                        <Label>{item.name}</Label>
                    </StyledLink>
                ) : (
                    <Label title={item.name}>{item.name}</Label>
                )}
            </Fragment>
        )),
        A.intercalate(JSXMonoid)(<SlashIcon />),
    );

    return <StyledBreadcrumbs>{breadcrumbs}</StyledBreadcrumbs>;
};

const StyledBreadcrumbs = styled.nav`
    display: inline-flex;
    align-items: center;
    gap: 2px;
`;

const StyledLink = styled(Link)`
    text-decoration: none;
    color: inherit;
    font:
        400 14px/1 Inter,
        sans-serif;

    &:hover {
        text-decoration: underline;
    }
`;

const Label = styled.span`
    color: #868e96;
    font:
        400 14px/1 Inter,
        sans-serif;
    white-space: nowrap;
`;
