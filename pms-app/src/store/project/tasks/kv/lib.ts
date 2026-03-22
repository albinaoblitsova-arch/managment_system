import * as A from 'fp-ts/Array';
import { pipe } from 'fp-ts/function';
import { Lens } from 'monocle-ts';

import type { Task } from '~/types/task/Task';

const TaskNullableLens = Lens.fromNullableProp<Task>();
const TaskLens = Lens.fromProp<Task>();

export const TaskChildrenLens = TaskNullableLens('children', undefined);
export const TaskStatusLens = TaskLens('status');

export const mapTaskChildren = (update: (task: Task) => Task) => (task: Task) =>
    pipe(task, TaskChildrenLens.modify(A.map(update)));
