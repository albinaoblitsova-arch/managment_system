import type { ReactNode } from 'react';

import type { Monoid } from 'fp-ts/Monoid';

export const JSXMonoid: Monoid<ReactNode> = {
    empty: null,
    concat: (x, y) => (
        <>
            {x}
            {y}
        </>
    ),
};
