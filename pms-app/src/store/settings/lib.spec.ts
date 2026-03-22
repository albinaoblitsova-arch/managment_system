import { pipe } from 'fp-ts/function';

import { set } from 'date-fns/fp';
import { describe, expect, test } from 'vitest';

import { getIsSnowfallSeason } from '~/store/settings/lib';

import { getNow } from '~/utils/dateUtils';

describe('is snowfall season?', () => {
    test('August 1, 2025 is not', () => {
        expect(getIsSnowfallSeason(pipe(getNow(), set({ date: 1, month: 7, year: 2025 })))).toBe(
            false,
        );
    });
    test('August 1, 2024 is not', () => {
        expect(getIsSnowfallSeason(pipe(getNow(), set({ date: 1, month: 7, year: 2024 })))).toBe(
            false,
        );
    });
    test('January 1, 2024 is', () => {
        expect(getIsSnowfallSeason(pipe(getNow(), set({ date: 1, month: 0, year: 2024 })))).toBe(
            true,
        );
    });
    test('January 1, 2025 is', () => {
        expect(getIsSnowfallSeason(pipe(getNow(), set({ date: 1, month: 0, year: 2025 })))).toBe(
            true,
        );
    });
    test('February 20, 2024 is', () => {
        expect(getIsSnowfallSeason(pipe(getNow(), set({ date: 20, month: 1, year: 2024 })))).toBe(
            true,
        );
    });
    test('February 21, 2024 is not', () => {
        expect(getIsSnowfallSeason(pipe(getNow(), set({ date: 21, month: 1, year: 2024 })))).toBe(
            false,
        );
    });
    test('November 30, 2024 is not', () => {
        expect(getIsSnowfallSeason(pipe(getNow(), set({ date: 30, month: 10, year: 2024 })))).toBe(
            false,
        );
    });
    test('December 1, 2024 is', () => {
        expect(getIsSnowfallSeason(pipe(getNow(), set({ date: 1, month: 11, year: 2024 })))).toBe(
            true,
        );
    });
    test('December 1, 2025 is', () => {
        expect(getIsSnowfallSeason(pipe(getNow(), set({ date: 1, month: 11, year: 2025 })))).toBe(
            true,
        );
    });
});
