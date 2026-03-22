import type { FC } from 'react';
import { useEffect, useRef } from 'react';

import { useUnit } from 'effector-react';

import { styled } from 'styled-components';

import { taskDetailsModel } from '~/store/task-details';

import { ActivityContent } from './ActivityContent';
import { CommentSection } from './CommentSection';

export const Activity: FC = () => {
    const { currentTask, comments } = useUnit({
        currentTask: taskDetailsModel.$currentTask,
        comments: taskDetailsModel.$comments,
    });

    const contentRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!contentRef.current) return;

        contentRef.current.scrollTo({
            top: contentRef.current.scrollHeight,
            behavior: 'smooth',
        });
    }, [comments.length]);

    if (!currentTask) return <div>Loading task details...</div>;

    return (
        <StyledActivity>
            <ContentWrapper ref={contentRef}>
                <ActivityContent comments={comments} />
            </ContentWrapper>
            <CommentSection />
        </StyledActivity>
    );
};

const StyledActivity = styled.section`
    background-color: #f8f9fa;
    border-left: 1px solid #e9ecef;
    display: flex;
    flex-direction: column;
    height: 100%;
    max-width: 100%;
    min-width: 0;
`;

const ContentWrapper = styled.div`
    flex: 1;
    overflow: hidden auto;
    max-width: 100%;
    word-wrap: break-word;
    overflow-wrap: break-word;
`;

// Remove ActivityContentWrapper as it's no longer needed
