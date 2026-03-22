import type { FC } from 'react';

import { keyframes, styled } from 'styled-components';

export const TreeSkeleton: FC = () => (
    <SkeletonWrapper>
        <TreeItemSkeleton />
        <TreeItemSkeleton />
        <TreeItemSkeleton />
        <TreeItemSkeleton />
        <TreeItemSkeleton />
        <TreeItemSkeleton />
    </SkeletonWrapper>
);

const TreeItemSkeleton: FC = () => (
    <ItemWrapper>
        <IconSkeleton />
        <NameSkeleton />
    </ItemWrapper>
);

const shimmer = keyframes`
    0% {
        background-position: -200% 0;
    }
    100% {
        background-position: 200% 0;
    }
`;

const SkeletonWrapper = styled.div`
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 8px 0;
    opacity: 1;
    transform: translateY(0);
    transition:
        opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1),
        transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);

    &.fade-exit {
        transform: translateY(-8px);
        opacity: 0;
    }

    [data-collapsed='true'] & {
        opacity: 0;
    }
`;

const ItemWrapper = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px;
    padding-right: 4px;
`;

const SkeletonBase = styled.div`
    background: linear-gradient(90deg, #ededeb 25%, #e8e8e4 50%, #ededeb 75%);
    background-size: 200% 100%;
    animation: ${shimmer} 1.5s infinite;
    border-radius: 6px;
`;

const IconSkeleton = styled(SkeletonBase)`
    width: 24px;
    height: 24px;
    flex-shrink: 0;
`;

const NameSkeleton = styled(SkeletonBase)`
    height: 14px;
    flex: 1;
`;
