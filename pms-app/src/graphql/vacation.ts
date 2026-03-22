import { gql } from '@apollo/client';

import { TASK_FIELDS } from '~/graphql/tasks';

export const GET_VACATION_TASK_CONSTRAINTS_WITH_PERMISSIONS = gql`
    query GetVacationTaskConstraints($for_user_id: NumericString!) {
        vacationTaskConstraints(for_user_id: $for_user_id) {
            days_left_next_year
            days_left_this_year
            permissions
            vacation_days_remaining_in_months_next_year {
                month
                remaining_days
            }
            vacation_days_remaining_in_months_this_year {
                month
                remaining_days
            }
            ranges {
                end_date
                start_date
                type
            }
            user {
                id
            }
        }
    }
`;

export const GET_VACATION_TASK_CONSTRAINTS = gql`
    query GetVacationTaskConstraints($for_user_id: NumericString!) {
        vacationTaskConstraints(for_user_id: $for_user_id) {
            days_left_next_year
            days_left_this_year
            vacation_days_remaining_in_months_next_year {
                month
                remaining_days
            }
            vacation_days_remaining_in_months_this_year {
                month
                remaining_days
            }
            ranges {
                end_date
                start_date
                type
            }
            user {
                id
            }
        }
    }
`;

export const CREATE_VACATION_TASK_MUTATION = gql`
    mutation CreateVacationTaskMutation($input: CreateVacationTaskInput!) {
        createVacationTaskMutation(input: $input) {
            ...TaskFields
        }
    }
    ${TASK_FIELDS}
`;

export const UPDATE_VACATION = gql`
    mutation UpdateVacationTaskMutation($input: UpdateVacationTaskInput!) {
        updateVacationTaskMutation(input: $input) {
            ...TaskFields
        }
    }
    ${TASK_FIELDS}
`;
