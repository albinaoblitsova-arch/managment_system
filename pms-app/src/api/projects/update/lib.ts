import { userBaseDTOToShortUserInfo } from '~/api/user/lib';

import type { ProjectSharingInfo, ProjectSharingInfoDTO } from './contracts';

import {
    projectAllowedTaskStatusesDTOToProjectAllowedTaskStatuses,
    projectSpaceDTOToProjectSpace,
} from '../lib';

export const projectSharingInfoDTOToProjectSharingInfo = (
    dto: ProjectSharingInfoDTO,
): ProjectSharingInfo => ({
    id: dto.id,
    name: dto.name,
    folder: dto.folder,
    space: projectSpaceDTOToProjectSpace(dto.space),
    allowedTaskStatuses: projectAllowedTaskStatusesDTOToProjectAllowedTaskStatuses(
        dto.allowedTaskStatuses,
    ),
    members: dto.members.map(userBaseDTOToShortUserInfo),
    isPrivate: dto.is_private,
    description: dto.description,
});
