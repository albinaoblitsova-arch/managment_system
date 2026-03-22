import * as A from 'fp-ts/Array';
import { constant, flow, pipe } from 'fp-ts/function';
import * as O from 'fp-ts/Option';

import type { Task } from '~/types/task/Task';

type DeepDeleteParams = {
    id: string;
};

export const deepDeleteReducer = (kv: Task[], { id }: DeepDeleteParams): Task[] => {
    const tasksToDelete = pipe(
        kv,
        A.findFirst(task => task.id === id),
        O.map(task => [task.id, ...(task.children?.map(child => child.id) ?? [])]),
        O.getOrElse(constant<string[]>([])),
    );
    return pipe(
        kv,
        A.filterMap(
            flow(
                O.fromPredicate(task => !tasksToDelete.includes(task.id)),
                O.map(task => ({
                    ...task,
                    children: task.children?.filter(child => !tasksToDelete.includes(child.id)),
                })),
            ),
        ),
    );
};
