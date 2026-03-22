import { z } from 'zod';

export enum SortType {
    ASC = 'ASC',
    DESC = 'DESC',
}

export const SortTypeSchema = z.nativeEnum(SortType);
