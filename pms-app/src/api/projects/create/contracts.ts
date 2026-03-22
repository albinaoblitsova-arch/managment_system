import { z } from 'zod';

import { ProjectActionResultDTOContract } from '../contracts';

export const CreateProjectResponseContract = z.object({
    createProject: ProjectActionResultDTOContract,
});
