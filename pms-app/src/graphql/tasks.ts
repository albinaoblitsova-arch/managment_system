import { gql } from '@apollo/client';

import { BackendStatusClosed } from '~/types/task/TaskStatus';

const TASK_LIST_FIELDS = gql`
    fragment TaskListFields on Task {
        id
        name
        status
        start_date
        due_date
        estimate
        total_time_recorded
        project {
            allowedTaskStatuses
            allowedTaskTypes
        }
        children {
            id
        }
        parent_id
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
        disallowed_statuses
        special_action_permissions
    }
`;

const CHILDREN_FIELDS = gql`
    fragment ChildrenFields on Task {
        id
        name
        status
        start_date
        due_date
        created_at
        parent {
            id
            name
        }
        total_time_recorded
        estimate
        assignees {
            id
            name
            avatar_url
            deactivated_at
            email
        }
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
        disallowed_statuses
        special_action_permissions
    }
`;

export const TASK_FIELDS = gql`
    fragment TaskFields on Task {
        id
        name
        created_at
        description
        start_date
        due_date
        status
        estimate
        assignees {
            id
            name
            avatar_url
            deactivated_at
            email
        }
        comments {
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
        project {
            id
            name
            space {
                id
                name
                is_private
            }
            allowedTaskStatuses
            allowedTaskTypes
            is_private
        }
        children {
            ...ChildrenFields
        }
        time_recorded_by_users {
            time_in_seconds
            date
            id
            user {
                id
                avatar_url
                name
                deactivated_at
                email
            }
        }
        parent {
            id
            name
        }
        total_time_recorded
        weeek_id
        is_bug_on_prod
        customFields {
            name
            type
            value
            options {
                label
                value
            }
        }
        author {
            id
            name
            avatar_url
            deactivated_at
            email
        }
        type
        disallowed_statuses
        special_action_permissions
        validation_errors
    }
    ${CHILDREN_FIELDS}
`;

/** @public */
export const GET_TASK_BY_ID = gql`
    query GetTaskById($id: NumericString!) {
        tasks(id: $id) {
            data {
                ...TaskFields
            }
        }
    }
    ${TASK_FIELDS}
`;

/** @public */
export const UPDATE_TASK_BY_ID = gql`
    mutation UpdateTaskById($id: NumericString!, $task: UpdateTaskInput!) {
        updateTask(id: $id, input: $task) {
            ...TaskFields
        }
    }
    ${TASK_FIELDS}
`;

/** @public */
export const GET_MY_TASKS = gql`
    query GetMyTasks($assignee_id: [NumericString]) {
        tasks(
            all: true
            filters: {
                assignee_id: $assignee_id,
                status: {
                    operator: NOT_IN,
                    values: ["${BackendStatusClosed}"]
                }
            },
            sort: [{ due_date: ASC }]
        ) {
            data {
                ...TaskListFields
            }
        }
    }
    ${TASK_LIST_FIELDS}
`;

/** @public */
export const CREATE_TASK = gql`
    ${TASK_FIELDS}
    mutation CreateTask($task: CreateTaskInput!) {
        createTask(input: $task) {
            ...TaskFields
        }
    }
`;

/** @public */
export const DELETE_TASK = gql`
    mutation DeleteTask($id: NumericString!) {
        deleteTask(id: $id)
    }
`;

/** @public */
export const GET_TASKS_BY_NAME = gql`
    query GetTasksByName($name: String!) {
        tasks(filters: { name: $name }) {
            data {
                ...TaskListFields
            }
        }
    }
    ${TASK_LIST_FIELDS}
`;

export const COPY_TASK = gql`
    mutation CopyTask($input: CopyTaskInput) {
        copyTask(input: $input) {
            ...TaskFields
        }
    }
    ${TASK_FIELDS}
`;
