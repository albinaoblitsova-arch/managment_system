import type { EventCallable, Store } from 'effector';
import { createEvent, createStore, sample } from 'effector';

import { flow, pipe } from 'fp-ts/function';
import * as O from 'fp-ts/Option';
import * as S from 'fp-ts/string';
import { Lens } from 'monocle-ts';

import { createCountdownModel } from '~/store/shared/countdown';

import type { UpdateProjectDescriptionMutation } from '~/api/projects/update';

import type { ProjectInfoDescriptionUpdatedPayload } from './info';

import { createModal } from '../shared/modal';

type ProjectDescriptionModalPayload = ProjectInfoDescriptionUpdatedPayload & {
    name: string;
};

const ProjectDescriptionModalPayloadLens = Lens.fromProp<ProjectDescriptionModalPayload>();

type ProjectDescriptionModelFactory = {
    $project: Store<ProjectDescriptionModalPayload>;
    updateDescriptionMutation: UpdateProjectDescriptionMutation;
    descriptionUpdated: EventCallable<ProjectInfoDescriptionUpdatedPayload>;
};

export const projectDescriptionFactory = ({
    $project,
    updateDescriptionMutation,
    descriptionUpdated,
}: ProjectDescriptionModelFactory) => {
    const modal = createModal<ProjectDescriptionModalPayload>();
    const $clearedValue = createStore<string | null>(null);
    const descriptionCountdown = createCountdownModel(5);

    const updateInitiated = createEvent();
    const changed = createEvent<string>();
    const updateSubmitted = createEvent();
    const cleared = createEvent();
    const restore = createEvent();

    sample({
        clock: updateInitiated,
        source: $project,
        target: modal.open,
    });

    sample({
        clock: changed,
        source: modal.$payload,
        filter: Boolean,
        fn: (payload: ProjectDescriptionModalPayload, description) =>
            pipe(payload, ProjectDescriptionModalPayloadLens('description').set(description)),
        target: modal.update,
    });

    sample({
        clock: cleared,
        source: modal.$payload,
        filter: (payload): payload is ProjectDescriptionModalPayload =>
            payload !== null && S.isString(payload.description) && !S.isEmpty(payload.description),
        fn: (payload: ProjectDescriptionModalPayload) => payload.description,
        target: [$clearedValue, descriptionCountdown.startCountdown],
    });

    sample({
        clock: cleared,
        source: modal.$payload,
        filter: Boolean,
        fn: (payload: ProjectDescriptionModalPayload) =>
            pipe(payload, ProjectDescriptionModalPayloadLens('description').set('')),
        target: modal.update,
    });

    sample({
        clock: descriptionCountdown.finished,
        fn: () => null,
        target: $clearedValue,
    });

    sample({
        clock: restore,
        source: $clearedValue,
        filter: Boolean,
        target: [changed, descriptionCountdown.stopCountdown],
    });

    sample({
        clock: updateSubmitted,
        source: modal.$payload,
        filter: Boolean,
        fn: ProjectDescriptionModalPayloadLens('description').modify(
            flow(
                O.fromPredicate(description => (description ?? '').trim() !== ''),
                O.map(description => description?.trim() ?? null),
                O.toNullable,
            ),
        ),
        target: updateDescriptionMutation.start,
    });

    sample({
        clock: modal.close,
        target: descriptionCountdown.stopCountdown,
    });

    sample({
        clock: updateDescriptionMutation.finished.success,
        fn: ({ result: { id, description } }) => ({ id, description }),
        target: [modal.delayClose, descriptionUpdated],
    });

    return {
        modal,
        $isUpdating: updateDescriptionMutation.$pending,
        $timeRest: descriptionCountdown.$timeRest,
        $isTimerRunning: descriptionCountdown.$isRunning,

        restore,
        updateInitiated,
        changed,
        cleared,
        updateSubmitted,
    };
};
