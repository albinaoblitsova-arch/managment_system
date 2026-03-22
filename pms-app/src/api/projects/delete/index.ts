import { declareParams } from '@farfetched/core';
import { z } from 'zod';

import { DELETE_PROJECT } from '~/graphql/projects';

import { createGraphqlMutation } from '../../base';

type DeleteProjectMutationParams = {
    id: string;
};

export const createDeleteProjectMutation = () =>
    createGraphqlMutation({
        params: declareParams<DeleteProjectMutationParams>(),
        request: {
            query: DELETE_PROJECT,
        },
        response: {
            contract: z.unknown(),
        },
    });
