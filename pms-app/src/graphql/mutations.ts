import { gql } from '@apollo/client';

import { SHARING_PROJECT_FIELDS } from './projects';

/** @public */
export const CREATE_FOLDER = gql`
    mutation CreateFolder($input: CreateFolderInput!) {
        createFolder(input: $input) {
            id
            space_id
            name
            is_archived
        }
    }
`;

/** @public */
export const UPDATE_FOLDER = gql`
    mutation UpdateFolder($id: NumericString!, $input: UpdateFolderInput!) {
        updateFolder(id: $id, input: $input) {
            id
            name
        }
    }
`;

/** @public */
export const UPDATE_SPACE = gql`
    mutation UpdateSpace($id: NumericString!, $input: UpdateSpaceInput!) {
        updateSpace(id: $id, input: $input) {
            id
            name
        }
    }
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
export const CREATE_SPACE = gql`
    mutation CreateSpace($input: CreateSpaceInput!) {
        createSpace(input: $input) {
            id
            name
            is_private
            is_archived
        }
    }
`;

/** @public */
export const UPDATE_PROJECT = gql`
    mutation UpdateProject($id: NumericString!, $input: UpdateProjectInput) {
        updateProject(id: $id, input: $input) {
            ...SharingProjectFields
        }
    }
    ${SHARING_PROJECT_FIELDS}
`;

/** @public */
export const DELETE_TASK = gql`
    mutation DeleteTask($id: NumericString!) {
        deleteTask(id: $id)
    }
`;

/** @public */
export const SET_TASK_ASSIGNEES = gql`
    mutation SetTaskAssignees($task_id: NumericString!, $user_ids: [NumericString!]!) {
        setTaskAssignees(task_id: $task_id, user_ids: $user_ids) {
            assignees {
                id
                name
                avatar_url
                deactivated_at
                email
            }
            project_id
        }
    }
`;

export const SET_TASK_INITIAL_ESTIMATE = gql`
    mutation SetTaskInitialEstimate($id: NumericString!, $input: SetTaskInitialEstimateInput!) {
        setTaskInitialEstimate(id: $id, input: $input) {
            customFields {
                name
                type
                value
                options {
                    label
                    value
                }
            }
        }
    }
`;

/** @public */
export const CREATE_TIME_RECORD = gql`
    mutation CreateTimeRecord($input: CreateTimeRecordInput!) {
        createTimeRecord(input: $input) {
            id
            user_id
            task_id
            time_in_seconds
            date
        }
    }
`;

/** @public */
export const UPDATE_TIME_RECORD = gql`
    mutation UpdateTimeRecord($input: UpdateTimeRecordInput!) {
        updateTimeRecord(input: $input) {
            id
            user_id
            task_id
            time_in_seconds
            date
        }
    }
`;

/** @public */
export const DELETE_TIME_RECORD = gql`
    mutation DeleteTimeRecord($id: NumericString!) {
        deleteTimeRecord(id: $id) {
            id
        }
    }
`;

/** @public */
export const ADD_USER_TO_PROJECT = gql`
    mutation AddUserToProject($project_id: NumericString!, $user_id: NumericString!) {
        addUserToProject(project_id: $project_id, user_id: $user_id) {
            id
            name
        }
    }
`;

/** @public */
export const CREATE_CARE_TASK = gql`
    mutation CreateCareTask($title: String!, $description: String, $is_anonymous: Boolean!) {
        createCareTask(title: $title, description: $description, is_anonymous: $is_anonymous)
    }
`;
