/* eslint-disable unused-imports/no-unused-vars */
import { flow } from 'fp-ts/function';
import * as O from 'fp-ts/Option';
import * as Ord from 'fp-ts/Ord';
import { Iso } from 'monocle-ts';

import { format, formatRFC3339, isValid, parse, parseISO } from 'date-fns';
import { z } from 'zod';

import { getNow } from '~/utils/dateUtils';

// @example 2014-02-11
declare const ISODateTag: unique symbol;

// @example 2014-02-11T11:30:30
declare const ISODateTimeTag: unique symbol;

// @example 2014-02-11
export type ISODate = Opaque<string, typeof ISODateTag>;
// @example 2014-02-11T11:30:30
export type ISODateTime = Opaque<string, typeof ISODateTimeTag>;

const ISODateFormat = 'yyyy-MM-dd';

export const ISODateOrd = Ord.fromCompare<ISODate>((a, b) => {
    const first = parseISO(a).getTime();
    const second = parseISO(b).getTime();
    if (first < second) return -1;
    return first > second ? 1 : 0;
});

const isISODate = (value: unknown): value is ISODate => {
    if (typeof value !== 'string') return false;
    const date = parseISO(value);
    return isValid(date) && value.length === 10;
};

const isISODateTime = (value: unknown): value is ISODateTime => {
    if (typeof value !== 'string') return false;
    const date = parseISO(value);
    return isValid(date) && value.length > 10;
};

export const ISODateContract = z.custom<ISODate>(isISODate);

export const ISODateTimeContract = z.custom<ISODateTime>(isISODateTime);

/*
 * from: `string` -> `Date`
 *
 * to: `Date` -> `string`
 */
export const ISODateIso = new Iso<Date, ISODate>(
    date => format(date, ISODateFormat) as ISODate,
    date => parse(date, ISODateFormat, getNow()),
);
export const NullableISODateIso = new Iso<Nullable<Date>, Nullable<ISODate>>(
    flow(O.fromNullable, O.map(ISODateIso.to), O.toNullable),
    flow(O.fromNullable, O.map(ISODateIso.from), O.toNullable),
);

/*
 * from: `string` -> `Date`
 *
 * to: `Date` -> `string`
 */
export const ISODateTimeToDateIso = new Iso<ISODateTime, Date>(
    apiDate => parseISO(apiDate),
    date => formatRFC3339(date) as ISODateTime,
);
