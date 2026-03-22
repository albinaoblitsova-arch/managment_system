import type { JsonApiRequestError } from '@farfetched/core';
import { z } from 'zod';

const KnownJsonApiErrorContract = z.object({
    response: z.object({
        errors: z.array(z.object({ message: z.string() })).nonempty(),
    }),
});

export const getJsonApiErrorText = (error: JsonApiRequestError): string => {
    const parsed = KnownJsonApiErrorContract.safeParse(error);
    if (parsed.success) {
        return parsed.data.response.errors[0].message;
    }
    return 'Неизвестная ошибка';
};
