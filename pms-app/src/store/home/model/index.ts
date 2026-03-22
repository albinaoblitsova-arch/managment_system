import { $currentUser } from '~/store/user/model';
import { HomePageGate } from '~/store/view-specific/home';

import { userHomeFactory } from './factory';

export const home = userHomeFactory({
    initialized: HomePageGate.open,
    $user: $currentUser,
    allowPersist: true,
});
