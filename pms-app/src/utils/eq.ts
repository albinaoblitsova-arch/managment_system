import * as Eq from 'fp-ts/Eq';

export const notEq =
    <T>(eq: Eq.Eq<T>) =>
    (a: T, b: T) =>
        !eq.equals(a, b);

export const eqNullable = <T>(eq: Eq.Eq<T>): Eq.Eq<T | null> =>
    Eq.fromEquals((a, b) => {
        if (a === null || b === null) return a === b;
        return eq.equals(a, b);
    });
