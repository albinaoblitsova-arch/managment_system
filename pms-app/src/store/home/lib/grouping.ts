import * as A from 'fp-ts/Array';
import { constant, pipe } from 'fp-ts/function';
import * as N from 'fp-ts/number';
import * as O from 'fp-ts/Option';
import * as Ord from 'fp-ts/Ord';
import * as R from 'fp-ts/Record';

import { startOfDay } from 'date-fns';

import type { HomeTask } from '~/types/task/Task';

import { ISODateIso } from '~/utils/opaque/iso-date';

import type { SectionSortSettings, TaskGroup, TaskOrder, TasksCollapsed } from './shared';
import { groupTitles } from './shared';

type GroupTasksParams = {
    now: Date;
    tasks: HomeTask[];
    tasksCollapsed: TasksCollapsed;
    tasksOrder: TaskOrder;
};

export const groupTasks = ({ now, tasks, tasksCollapsed, tasksOrder }: GroupTasksParams) => {
    const today = startOfDay(now);

    const groupedTasks: TaskGroup[] = groupTitles.map(title => ({
        title,
        tasks: [],
        collapsed: tasksCollapsed[title] ?? false,
    }));

    tasks.forEach(task => {
        const dueDate = task.dueDate ? ISODateIso.from(task.dueDate) : null;
        dueDate?.setHours(0, 0, 0, 0);
        const startDate = task.startDate ? ISODateIso.from(task.startDate) : null;
        startDate?.setHours(0, 0, 0, 0);

        if (!dueDate) {
            groupedTasks[3]?.tasks.push(task); // Не запланировано
            return;
        }

        // Если есть startDate и сегодня между startDate и dueDate (включительно)
        if (
            startDate &&
            startDate.getTime() <= today.getTime() &&
            today.getTime() <= dueDate.getTime()
        ) {
            groupedTasks[0]?.tasks.push(task); // Сегодня
        } else if (dueDate.getTime() === today.getTime()) {
            groupedTasks[0]?.tasks.push(task); // Сегодня
        } else if (dueDate < today) {
            groupedTasks[1]?.tasks.push(task); // Просрочено
        } else {
            groupedTasks[2]?.tasks.push(task); // Следующие
        }
    });

    return groupedTasks.map(group => {
        const currentOrder = tasksOrder.groups[group.title] ?? [];

        const newTaskIds = group.tasks
            .map(task => task.id)
            .filter(id => !currentOrder.includes(id));
        const newOrder = [
            ...newTaskIds,
            ...currentOrder.filter(id => group.tasks.some(task => task.id === id)),
        ];

        const order: Ord.Ord<HomeTask> = pipe(
            N.Ord,
            Ord.contramap(task => newOrder.indexOf(task.id)),
        );

        return {
            ...group,
            tasks: pipe(group.tasks, A.sort(order)),
        };
    });
};

type CalculateGroupedTasksOrderParams = {
    groupedTasks: TaskGroup[];
    tasksOrder: TaskOrder;
};

export const calculateGroupedTasksOrder = ({
    groupedTasks,
    tasksOrder,
}: CalculateGroupedTasksOrderParams): TaskOrder => ({
    ...tasksOrder,
    groups: pipe(
        groupedTasks,
        A.map((group): [string, string[]] =>
            pipe(
                group.tasks.map(task => task.id),
                tasks => [group.title, tasks],
            ),
        ),
        R.fromEntries,
    ),
});

type CalculateGroupsCollapsed = {
    groups: TaskGroup[];
};

export const calculateGroupsCollapsed = ({ groups }: CalculateGroupsCollapsed) =>
    pipe(
        groups,
        A.map((group): [string, boolean] => [group.title, group.collapsed]),
        R.fromEntries,
    );

type ToggleTaskCollapsedParams = {
    groupTitle: string;
    groupedTasks: TaskGroup[];
};
export const toggleTaskCollapsed = ({ groupTitle, groupedTasks }: ToggleTaskCollapsedParams) =>
    pipe(
        groupedTasks,
        A.map(group =>
            pipe(
                group,
                O.fromPredicate(({ title }) => title === groupTitle),
                O.map(({ collapsed, ...rest }) => ({ collapsed: !collapsed, ...rest })),
                O.fold(
                    () => group,
                    toggledGroup => toggledGroup,
                ),
            ),
        ),
    );

export const getGroupSettings = (
    groupSettings: TaskOrder['groupSettings'],
    sectionId: string,
    groupTitle: string,
): SectionSortSettings =>
    pipe(
        groupSettings[sectionId],
        O.fromNullable,
        O.chainNullableK(settings => settings[groupTitle]),
        O.getOrElse(
            constant<SectionSortSettings>({
                displayMode: 'time',
                direction: 'asc',
            }),
        ),
    );
