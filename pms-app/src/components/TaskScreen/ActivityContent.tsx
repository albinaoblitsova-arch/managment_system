import type { FC } from 'react';

import { useUnit } from 'effector-react';

import { styled } from 'styled-components';

import { taskDetailsModel } from '~/store/task-details';

import type { ActivityComment } from '~/types/task/TaskFull';

import { formatDateTime } from '~/utils/dateUtils';
import { ISODateTimeToDateIso } from '~/utils/opaque/iso-date';

import { ActivityItem } from './ActivityItem';
import { CommentCard } from './CommentCard';

type ActivityContentProps = {
    comments: ActivityComment[];
};

export const ActivityContent: FC<ActivityContentProps> = ({ comments }) => {
    const { currentTask } = useUnit({
        currentTask: taskDetailsModel.$currentTask,
    });
    const taskCreator = currentTask?.author?.name ?? 'Overseer';

    const taskCreationDate = currentTask?.createdAt
        ? formatDateTime(ISODateTimeToDateIso.to(currentTask.createdAt))
        : ' ';

    const activityItems = [
        { description: `${taskCreator} создал(-а) таск`, date: taskCreationDate },
    ];

    return (
        <StyledActivityContent>
            {activityItems.map((item, index) => (
                <ActivityItem key={index} {...item} />
            ))}
            {comments.map(comment => (
                <CommentCard
                    key={comment.comment.id}
                    comment={comment.comment}
                    canEdit={comment.canBeEdited}
                    canDelete={comment.canBeDeleted}
                />
            ))}
        </StyledActivityContent>
    );
};

const StyledActivityContent = styled.div`
    display: flex;
    flex-direction: column;
    font-family: Inter, sans-serif;
    justify-content: flex-start;
    flex: 1;
    padding: 24px 16px;

    @media (width <= 991px) {
        max-width: 100%;
    }
`;
