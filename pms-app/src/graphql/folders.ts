import { gql } from '@apollo/client';

const FOLDER_FIELDS = gql`
    fragment FolderFields on Folder {
        id
        space_id
        name
    }
`;

/** @public */
export const CREATE_FOLDER = gql`
    mutation CreateFolder($input: CreateFolderInput!) {
        createFolder(input: $input) {
            ...FolderFields
        }
    }
    ${FOLDER_FIELDS}
`;

/** @public */
export const UPDATE_FOLDER = gql`
    mutation UpdateFolder($id: NumericString!, $input: UpdateFolderInput!) {
        updateFolder(id: $id, input: $input) {
            ...FolderFields
        }
    }
    ${FOLDER_FIELDS}
`;

/** @public */
export const DELETE_FOLDER = gql`
    mutation DeleteFolder($id: NumericString!) {
        deleteFolder(id: $id)
    }
`;
