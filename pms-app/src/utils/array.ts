import * as A from 'fp-ts/Array';
import { pipe } from 'fp-ts/function';
import * as O from 'fp-ts/Option';

export const updateOrInsert =
    <A>(predicate: (a: A) => boolean, updater: (a: A) => A, inserter: () => A) =>
    (as: A[]): A[] => {
        const idx = A.findIndex(predicate)(as);

        if (O.isNone(idx)) return [...as, inserter()];

        return pipe(
            A.updateAt(idx.value, updater(as[idx.value] as A))(as),
            O.getOrElse(() => as),
        );
    };
