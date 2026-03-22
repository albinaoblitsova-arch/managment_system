import * as A from 'fp-ts/Array';
import { pipe } from 'fp-ts/function';
import * as O from 'fp-ts/Option';
import { Index, Optional } from 'monocle-ts';

export const applyEventPayloadToStateWithLens =
    <State, Payload>(callback: (payload: Payload) => (state: State) => State) =>
    (state: State, payload: Payload) =>
        callback(payload)(state);

export const indexArrayFromPredicate = <A = never, B = never>(
    predicate: (item: A, params: B) => boolean,
): Index<A[], B, A> =>
    new Index(
        params =>
            new Optional(
                A.findFirst(item => predicate(item, params)),
                a => as =>
                    pipe(
                        as,
                        A.findIndex(item => predicate(item, params)),
                        O.chain(index => A.updateAt(index, a)(as)),
                        O.getOrElse(() => as),
                    ),
            ),
    );
