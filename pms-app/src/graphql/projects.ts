import { gql } from '@apollo/client';

const PROJECT_LIST_ITEM_FIELDS = gql`
    fragment ProjectListItemFields on Project {
        id
        name
        allowedTaskStatuses
        allowedTaskTypes
        is_private
        folder {
            id
            name
        }
        space {
            id
            name
            is_private
        }
    }
`;

/** @public */
export const GET_PROJECTS = gql`
    query GetProjects {
        projects(all: true) {
            data {
                ...ProjectListItemFields
            }
        }
    }
    ${PROJECT_LIST_ITEM_FIELDS}
`;

/** @public */
export const GET_PROJECTS_BY_NAME = gql`
    query GetProjectsByName($name: String!) {
        projects(all: true, filters: { name: $name }) {
            data {
                ...ProjectListItemFields
            }
        }
    }
    ${PROJECT_LIST_ITEM_FIELDS}
`;

/** @public */
export const CREATE_PROJECT = gql`
    mutation CreateProject($input: CreateProjectInput!) {
        createProject(input: $input) {
            id
            name
            folder_id
            space_id
            is_archived
            is_private
        }
    }
`;

/** @public */
export const DELETE_PROJECT = gql`
    mutation DeleteProject($id: NumericString!) {
        deleteProject(id: $id)
    }
`;

/** @public */
export const GET_PROJECT_INFO = gql`
    query GetProjectInfo($id: NumericString!) {
        projects(id: $id) {
            data {
                id
                name
                folder {
                    id
                    name
                }
                space {
                    name
                    id
                }
                members {
                    id
                    name
                    avatar_url
                    deactivated_at
                    email
                }
                description
                allowedTaskStatuses
                allowedTaskTypes
                is_private
            }
        }
    }
`;

/** @public */
export const GET_PROJECT_MEMBERS = gql`
    query GetProjectMembers($id: NumericString!) {
        projects(id: $id) {
            data {
                id
                members {
                    id
                    name
                    avatar_url
                    deactivated_at
                    email
                }
            }
        }
    }
`;

/** @public */
export const GET_PROJECT_TASKS = gql`
    fragment UserFields on User {
        id
        name
        avatar_url
        deactivated_at
        email
    }

    fragment ProjectTaskFields on Task {
        id
        name
        status
        start_date
        parent_id
        due_date
        created_at
        estimate
        assignees {
            ...UserFields
        }
        total_time_recorded
        customFields {
            name
            type
            value
            options {
                label
                value
            }
        }
        type
        special_action_permissions
        disallowed_statuses
    }

    fragment LastCommentFields on Task {
        lastComment {
            id
            text
            datetime
            author {
                id
                name
                avatar_url
                deactivated_at
                guild {
                    id
                    name
                }
                email
            }
        }
    }

    query GetProjectTasks(
        $filters: TaskFilters!
        $projectId: NumericString!
        $showLastComment: Boolean!
    ) {
        tasks(all: true, filters: $filters) {
            data {
                ...ProjectTaskFields
                ...LastCommentFields @include(if: $showLastComment)
                children {
                    ...ProjectTaskFields
                    ...LastCommentFields @include(if: $showLastComment)
                }
            }
        }
        projects(id: $projectId) {
            data {
                allowedTaskStatuses
                allowedTaskTypes
            }
        }
    }
`;

/** @public */
export const SHARING_PROJECT_FIELDS = gql`
    fragment SharingProjectFields on Project {
        id
        name
        is_private
        folder {
            id
            name
        }
        space {
            id
            name
        }
        allowedTaskStatuses
        members {
            id
            name
            avatar_url
            deactivated_at
            email
        }
        description
    }
`;

/** @public */
export const GET_PROJECT_SHARING = gql`
    query GetProjectSharing($id: NumericString!) {
        projects(id: $id) {
            data {
                ...SharingProjectFields
            }
        }
    }
    ${SHARING_PROJECT_FIELDS}
`;
