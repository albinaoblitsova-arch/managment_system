import type { Store } from 'effector';
import { sample } from 'effector';

import { constTrue } from 'fp-ts/function';

import type { CurrentUser, CurrentUserDTO } from '~/api/user/contracts';

import { getUserTag } from '~/utils/userUtils';

export const storeChangedEvent = <T>($store: Store<T>) =>
    sample({
        clock: $store,
        filter: constTrue,
    });

export const foldCurrentUserShape = (response: CurrentUserDTO): CurrentUser => ({
    id: response.id,
    name: response.name,
    avatarUrl: response.avatar_url ?? null,
    guild: response.guild ?? null,
    personalAccessToken: response.personal_access_token ?? null,
    deactivatedAt: response.deactivated_at,
    tag: getUserTag(response),
});
