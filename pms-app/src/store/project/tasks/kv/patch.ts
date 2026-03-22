import * as A from 'fp-ts/Array';
import * as B from 'fp-ts/boolean';
import { constant, pipe } from 'fp-ts/function';

import type { Task } from '~/types/task/Task';

import { mapTaskChildren } from './lib';

export type DeepPatchParams = {
    id: string;
    patch: Partial<Task>;
};

export const deepPatchReducer = (kv: Task[], { id, patch }: DeepPatchParams) =>
    pipe(
        kv,
        A.map(task =>
            pipe(
                task.id === id,
                B.fold(
                    () =>
                        pipe(
                            task,
                            mapTaskChildren(t =>
                                pipe(
                                    t.id === id,
                                    B.fold(constant(t), () => ({ ...t, ...patch })),
                                ),
                            ),
                        ),
                    () => ({ ...task, ...patch }),
                ),
            ),
        ),
    );
