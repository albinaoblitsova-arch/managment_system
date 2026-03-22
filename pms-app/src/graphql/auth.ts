import { gql } from '@apollo/client';

/** @public */
export const GET_GOOGLE_REDIRECT_URL = gql`
    query GetGoogleRedirectUrl {
        googleSSORedirect {
            redirect_url
        }
    }
`;

/** @public */
export const GOOGLE_SSO_AUTH = gql`
    mutation GoogleSSOAuth($code: String!) {
        googleSSOAuth(code: $code) {
            id
            name
            avatar_url
            personal_access_token
            guild {
                id
                name
                permissions
            }
            deactivated_at
            email
        }
    }
`;

/** @public */
export const LOGOUT = gql`
    mutation Logout {
        logout
    }
`;
