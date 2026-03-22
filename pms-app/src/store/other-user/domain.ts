import * as Eq from 'fp-ts/Eq';
import { pipe } from 'fp-ts/function';

import type { User } from '~/api/user/contracts';

export const UserEq = pipe(
    Eq.eqStrict,
    Eq.contramap((user: User) => user.id),
);
