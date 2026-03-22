import { attach } from 'effector';

import { useNavigateFunctionFx } from './model';

export const navigateToHomeFx = attach({
    mapParams: () => ({ to: '/home' }),
    effect: useNavigateFunctionFx,
});
