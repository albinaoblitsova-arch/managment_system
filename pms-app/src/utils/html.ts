import { identity, pipe } from 'fp-ts/function';
import * as O from 'fp-ts/Option';

export const countVisibleCharacters = (html: string) => {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return pipe(
        tmp.textContent,
        O.fromNullable,
        O.fold(
            () =>
                pipe(
                    tmp.innerText,
                    O.fromNullable,
                    O.getOrElse(() => ''),
                ),
            identity,
        ),
    );
};
