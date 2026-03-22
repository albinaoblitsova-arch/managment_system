import { gql } from '@apollo/client';

/** @public */
export const CREATE_COMMENT = gql`
    mutation CreateComment($input: CreateCommentInput!) {
        createComment(input: $input) {
            id
            text
            datetime
            author {
                id
                name
                avatar_url
                deactivated_at
                email
            }
        }
    }
`;

/** @public */
export const UPDATE_COMMENT = gql`
    mutation UpdateComment($id: NumericString!, $input: UpdateCommentInput) {
        updateComment(id: $id, input: $input) {
            id
            text
            datetime
            author {
                id
                name
                avatar_url
                deactivated_at
                email
            }
        }
    }
`;

/** @public */
export const DELETE_COMMENT = gql`
    mutation DeleteComment($id: NumericString!) {
        deleteComment(id: $id)
    }
`;
