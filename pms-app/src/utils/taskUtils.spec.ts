import { describe, expect, test } from 'vitest';

import { formatTaskTimeEstimate } from '~/utils/taskUtils';

describe('formatTaskTimeEstimate', () => {
    test(`has total, zero estimate`, () => {
        expect(formatTaskTimeEstimate(10, 0)).toBe('10м');
    });

    test('has total, no estimate', () => {
        expect(formatTaskTimeEstimate(10, null)).toBe('10м');
    });

    test('has total, has estimate', () => {
        expect(formatTaskTimeEstimate(10, 20)).toBe('10м из 20м');
    });

    test('no total, has estimate', () => {
        expect(formatTaskTimeEstimate(null, 10)).toBe('0м из 10м');
    });

    test('no total, no estimate', () => {
        expect(formatTaskTimeEstimate(null, null)).toBe(null);
    });

    test(`zero total, has estimate`, () => {
        expect(formatTaskTimeEstimate(0, 20)).toBe('0м из 20м');
    });
});
