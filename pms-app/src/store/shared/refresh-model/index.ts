import type { Event } from 'effector';
import { merge } from 'effector';

import { pipe } from 'fp-ts/function';
import * as RA from 'fp-ts/ReadonlyArray';
import * as RR from 'fp-ts/ReadonlyRecord';

export type RefreshAction = {
    abortRefresh: Event<unknown>;
    refresh: Event<unknown>;
};

type CreateRefreshModelParams = {
    actions: RR.ReadonlyRecord<string, RefreshAction>;
};

export const createRefreshModel = (params: CreateRefreshModelParams) => {
    const { actions } = params;

    const actionsArray = pipe(
        actions,
        RR.toReadonlyArray,
        RA.map(([, action]) => action),
    );

    const abortRefresh = merge(
        pipe(
            actionsArray,
            RA.map(action => action.abortRefresh),
        ),
    );
    const refresh = merge(
        pipe(
            actionsArray,
            RA.map(action => action.refresh),
        ),
    );

    return { refresh, abortRefresh };
};
