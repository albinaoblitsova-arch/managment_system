import { gql } from '@apollo/client';

const USER_FRAGMENT = gql`
    fragment UserFragment on User {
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
`;

/** @public */
export const GET_USERS = gql`
    ${USER_FRAGMENT}
    query GetUsers {
        users(all: true) {
            data {
                ...UserFragment
            }
        }
    }
`;

/** @public */
export const FIND_USERS = gql`
    ${USER_FRAGMENT}
    query FindUsers($query: String!) {
        users(filters: { name: $query }) {
            data {
                ...UserFragment
            }
        }
    }
`;

/** @public */
export const GET_USER_BY_ID = gql`
    ${USER_FRAGMENT}
    query GetUserById($id: NumericString!) {
        users(id: $id) {
            data {
                ...UserFragment
            }
        }
    }
`;

/** @public */
export const GET_CURRENT_USER = gql`
    query GetCurrentUser {
        currentUser {
            id
            name
            avatar_url
            deactivated_at
            personal_access_token
            guild {
                id
                name
                permissions
            }
            email
        }
    }
`;

export const GET_CURRENT_USER_TIME_RECORDS = gql`
    query GetCurrentUserTimeRecords($date: Date!, $user_id: NumericString!) {
        userDailyTimeRecords(date: $date, user_id: $user_id) {
            project {
                name
            }
            time_records {
                task {
                    id
                    name
                }
                time_record {
                    time_in_seconds
                }
            }
        }
    }
`;
