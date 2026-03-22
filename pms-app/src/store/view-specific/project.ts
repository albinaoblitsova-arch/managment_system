import { z } from 'zod';

import { ListType } from '~/types/project/ListType';

import { createSafeGate } from '../shared/safe-gate';

type ProjectPageGateRawProps = {
    projectId: string | undefined;
    type: ListType | undefined;
};

type ProjectPageGateProps = {
    projectId: string;
    type: ListType;
};

const ProjectPageGatePropsContract = z.object({
    projectId: z.string().min(1),
    type: z.nativeEnum(ListType),
});

const isValidProjectPageGateProps = (raw: ProjectPageGateRawProps): raw is ProjectPageGateProps =>
    ProjectPageGatePropsContract.safeParse(raw).success;

export const ProjectPageSafeGate = createSafeGate({
    isValid: isValidProjectPageGateProps,
});
