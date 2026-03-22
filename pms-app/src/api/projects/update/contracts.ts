import { z } from 'zod';

import type { ShortUserInfo } from '~/api/user/contracts';
import { UserBaseDTOContract } from '~/api/user/contracts';

import type { ProjectListItem } from '../contracts';
import { ProjectFolderDTOContract, ProjectSpaceDTOContract } from '../contracts';

const ProjectSharingInfoDTOContract = z.object({
    id: z.string(),
    name: z.string(),
    folder: ProjectFolderDTOContract.nullable(),
    space: ProjectSpaceDTOContract.nullable(),
    allowedTaskStatuses: z.array(z.string()).nullable(),
    members: z.array(UserBaseDTOContract),
    is_private: z.boolean(),
    description: z.string().nullable(),
});

export type ProjectSharingInfoDTO = z.infer<typeof ProjectSharingInfoDTOContract>;
export type ProjectSharingInfo = Omit<ProjectListItem, 'allowedTaskTypes'> & {
    members: ShortUserInfo[];
    description: ProjectSharingInfoDTO['description'];
};

export const GetProjectSharingQueryResponseContract = z.object({
    projects: z.object({
        data: z.array(ProjectSharingInfoDTOContract).nonempty(),
    }),
});

export const AddUserToProjectResponseContract = z.object({
    addUserToProject: z.object({
        id: z.string(),
        name: z.string(),
    }),
});

export const UpdateProjectMutationContract = z.object({
    updateProject: ProjectSharingInfoDTOContract,
});
