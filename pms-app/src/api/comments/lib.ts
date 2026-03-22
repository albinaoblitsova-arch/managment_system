import type { TaskComment } from '~/types/task/TaskComment';

import { getUserTag } from '~/utils/userUtils';

import type { TaskCommentDTO } from '../tasks/contracts';

export const foldCommentDto = (comment: TaskCommentDTO): TaskComment => ({
    id: comment.id,
    text: comment.text,
    datetime: comment.datetime,
    author: {
        id: comment.author.id,
        name: comment.author.name,
        avatarUrl: comment.author.avatar_url,
        deactivatedAt: comment.author.deactivated_at,
        tag: getUserTag(comment.author),
    },
});
