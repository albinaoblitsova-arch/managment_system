import { attach, createEffect, createEvent, createStore, sample, split } from 'effector';

import { constTrue } from 'fp-ts/function';

import type { ParsedCommandResult, ParsedEnableCommandResult } from './lib';
import { enabledCommandLiteral, parseCommand, parseEnableOption, praysCommandLiteral } from './lib';

export const commandExecutionInitiated = createEvent<string>();

const commandParsed = sample({ clock: commandExecutionInitiated, fn: parseCommand });
const enableCommandExecutionInitiated = createEvent<ParsedCommandResult>();

export const praysCommandExecuted = createEvent();

const vacationsEnabledChanged = createEvent<boolean>();

export const resetCommands = createEvent();

const $isVacationsEnabled = createStore(false);
export const $isPraysEnabled = createStore(false);

const executeEnableVacationsFx = attach({
    source: $isVacationsEnabled,
    effect: isVacationsEnabled => {
        vacationsEnabledChanged(!isVacationsEnabled);
        console.info('Vacations enabled: ', !isVacationsEnabled);
    },
});

const executeDefaultEnableCommandFx = createEffect(({ raw }: ParsedEnableCommandResult) => {
    console.info('Unknown command: ', raw);
});

const parsedCommandValidated = sample({
    clock: commandParsed,
    filter: Boolean,
});

split({
    source: parsedCommandValidated,
    match: (parseResult: ParsedCommandResult) => parseResult.command,
    cases: {
        [praysCommandLiteral]: praysCommandExecuted,
        [enabledCommandLiteral]: enableCommandExecutionInitiated,
    },
});

sample({
    clock: praysCommandExecuted,
    fn: constTrue,
    target: $isPraysEnabled,
});

const parsedEnableOption = sample({
    clock: enableCommandExecutionInitiated,
    fn: ({ raw }) => parseEnableOption(raw),
});

split({
    source: parsedEnableOption,
    match: (command: ParsedEnableCommandResult) => command.option,
    cases: {
        vacations: executeEnableVacationsFx,
        __: executeDefaultEnableCommandFx,
    },
});

sample({ clock: vacationsEnabledChanged, target: $isVacationsEnabled });

export const commandExecutedWithSuccess = sample({
    clock: [
        executeEnableVacationsFx.done,
        // Add new event here when new command added
    ],
});

sample({
    clock: resetCommands,
    target: [$isPraysEnabled.reinit],
});
