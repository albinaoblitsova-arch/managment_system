import type { ProjectInfo } from '~/api/projects/contracts';

import { ListType } from '~/types/project/ListType';

export const getListTypeFromProjectInfo = (projectInfo: ProjectInfo): ListType => {
    const isVacations = projectInfo.name.toLowerCase().includes('vacations');
    return isVacations ? ListType.Vacation : ListType.Project;
};
