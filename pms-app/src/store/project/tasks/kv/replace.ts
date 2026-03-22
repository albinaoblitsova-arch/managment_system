import * as A from 'fp-ts/Array';
import { constant, flow, pipe } from 'fp-ts/function';
import * as O from 'fp-ts/Option';

import type { Task } from '~/types/task/Task';

import { mapTaskChildren } from './lib';

type DeepReplaceParams = {
    task: Task;
};

export const deepReplaceReducer = (kv: Task[], payload: DeepReplaceParams) =>
    pipe(
        kv,
        A.map(
            flow(
                O.fromPredicate(task => task.id !== payload.task.id),
                O.fold(
                    constant(payload.task),
                    mapTaskChildren(
                        flow(
                            O.fromPredicate(task => task.id !== payload.task.id),
                            O.getOrElse(constant(payload.task)),
                        ),
                    ),
                ),
            ),
        ),
    );
