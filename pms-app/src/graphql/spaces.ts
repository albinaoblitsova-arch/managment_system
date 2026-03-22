import { gql } from '@apollo/client';

const SPACE_FIELDS = gql`
    fragment SpaceFields on Space {
        id
        name
        is_private
    }
`;

/** @public */
export const UPDATE_SPACE = gql`
    mutation UpdateSpace($id: NumericString!, $input: UpdateSpaceInput!) {
        updateSpace(id: $id, input: $input) {
            ...SpaceFields
        }
    }
    ${SPACE_FIELDS}
`;

/** @public */
export const CREATE_SPACE = gql`
    mutation CreateSpace($input: CreateSpaceInput!) {
        createSpace(input: $input) {
            ...SpaceFields
        }
    }
    ${SPACE_FIELDS}
`;

/** @public */
export const DELETE_SPACE = gql`
    mutation DeleteSpace($id: NumericString!) {
        deleteSpace(id: $id)
    }
`;

/** @public */
export const GET_PROJECTS_WITH_FOLDERS = gql`
    query GetProjectsWithFolders {
        spaces(all: true) {
            data {
                ...SpaceFields
                folders {
                    id
                    name
                    projects {
                        id
                        name
                    }
                }
                projects(withoutFolder: true) {
                    id
                    name
                }
            }
        }
    }
    ${SPACE_FIELDS}
`;
