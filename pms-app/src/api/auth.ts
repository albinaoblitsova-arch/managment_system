import { declareParams } from '@farfetched/core';
import { z } from 'zod';

import { foldCurrentUserShape } from '~/store/shared/lib';

import { GET_GOOGLE_REDIRECT_URL, GOOGLE_SSO_AUTH, LOGOUT } from '~/graphql/auth';

import { createGraphqlMutation, createGraphqlQuery } from './base';
import { CurrentUserDTOContract } from './user/contracts';

const GoogleRedirectUrlContract = z.object({
    googleSSORedirect: z.object({
        redirect_url: z.string(),
    }),
});

export const getGoogleRedirectUrlQuery = createGraphqlQuery({
    request: {
        url: '/graphql/guest',
        query: GET_GOOGLE_REDIRECT_URL,
    },
    response: {
        contract: GoogleRedirectUrlContract,
        mapData: ({ result }) => result.googleSSORedirect.redirect_url,
    },
    handleUnauthorized: false,
});

const GoogleSSOAuthContract = z.object({
    googleSSOAuth: CurrentUserDTOContract,
});

export const googleSSOAuthMutation = createGraphqlMutation({
    params: declareParams<{ code: string }>(),
    request: {
        url: '/graphql/guest',
        query: GOOGLE_SSO_AUTH,
    },
    response: {
        contract: GoogleSSOAuthContract,
        mapData: ({ result }) => foldCurrentUserShape(result.googleSSOAuth),
    },
    handleUnauthorized: false,
});

const LogoutContract = z.object({
    logout: z.boolean(),
});

export const createLogoutMutation = () =>
    createGraphqlMutation({
        request: {
            query: LOGOUT,
        },
        response: {
            contract: LogoutContract,
        },
        handleUnauthorized: false,
    });
