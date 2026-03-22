import { z } from 'zod';

import { TaskCommentDTOContract } from '../tasks/contracts';

export const CreateCommentResponseContract = z.object({
    createComment: TaskCommentDTOContract,
});

export const UpdateCommentResponseContract = z.object({
    updateComment: TaskCommentDTOContract,
});

export const DeleteCommentResponseContract = z.object({
    // TODO: check correctness
    deleteComment: z.boolean(),
});
