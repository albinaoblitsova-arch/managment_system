import { z } from 'zod';

export enum SortDirection {
    ASC = 'asc',
    DESC = 'desc',
}

export const SortDirectionSchema = z.nativeEnum(SortDirection);

export const SortDirectionView = {
    [SortDirection.ASC]: 'По возрастанию',
    [SortDirection.DESC]: 'По убыванию',
};
