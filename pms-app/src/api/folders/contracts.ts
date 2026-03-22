import { z } from 'zod';

const FolderDTOContract = z.object({
    id: z.string(),
    name: z.string(),
    space_id: z.string(),
});

export const CreateFolderMutationResponseContract = z.object({
    createFolder: FolderDTOContract,
});

export const RenameFolderMutationResponseContract = z.object({
    updateFolder: FolderDTOContract,
});
