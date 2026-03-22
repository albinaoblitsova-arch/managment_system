import { z } from 'zod';

import { ProjectSpaceDTOContract } from '../projects/contracts';

const SpaceProjectDTOContract = z.object({
    id: z.string(),
    name: z.string(),
});

const SpaceFolderDTOContract = z.object({
    id: z.string(),
    name: z.string(),
    projects: z.array(SpaceProjectDTOContract),
});

const SpaceDTOContract = z.object({
    id: z.string(),
    name: z.string(),
    folders: z.array(SpaceFolderDTOContract),
    projects: z.array(SpaceProjectDTOContract),
});

export const CreateSpaceMutationResponseContract = z.object({
    createSpace: ProjectSpaceDTOContract,
});

export const UpdateSpaceMutationResponseContract = z.object({
    updateSpace: ProjectSpaceDTOContract,
});

export const GetSpacesQueryResponseContract = z.object({
    spaces: z.object({ data: z.array(SpaceDTOContract) }),
});

export type Space = z.infer<typeof SpaceDTOContract>;
export type SpaceFolder = z.infer<typeof SpaceFolderDTOContract>;
export type SpaceProject = z.infer<typeof SpaceProjectDTOContract>;
