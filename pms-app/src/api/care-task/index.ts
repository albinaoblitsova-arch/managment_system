import { declareParams } from '@farfetched/core';
import { z } from 'zod';

import { CREATE_CARE_TASK } from '~/graphql/mutations';

import type { CareTaskInput } from './lib';

import { createGraphqlMutation } from '../base';

/** @public */
export const CareTaskContract = z.object({
    createCareTask: z.boolean(),
});

export const careTaskMutation = createGraphqlMutation({
    params: declareParams<CareTaskInput>(),
    request: {
        query: CREATE_CARE_TASK,
        variables: ({ title, description, isAnonymous }) => ({
            title,
            description,
            is_anonymous: isAnonymous,
        }),
    },
    response: {
        contract: CareTaskContract,
    },
});
