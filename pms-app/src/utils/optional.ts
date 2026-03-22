import { constFalse, constTrue, pipe } from 'fp-ts/function';
import * as O from 'fp-ts/Option';

export const isValueSet = <T>(value: T | undefined | null): value is T =>
    pipe(value, O.fromNullable, O.fold(constFalse, constTrue));
