import { match } from 'ts-pattern';

export const enabledCommandLiteral = '/enable';
export const praysCommandLiteral = '/prays';

type ParsedCommands = typeof praysCommandLiteral | typeof enabledCommandLiteral;

export type ParsedCommandResult = {
    raw: string;
    command: ParsedCommands;
};

export const parseCommand = (raw: string): ParsedCommandResult | null => {
    const trimmed = raw.trim();
    const command = trimmed.toLowerCase();
    if (command === praysCommandLiteral) return { raw: trimmed, command: praysCommandLiteral };
    if (command.startsWith(enabledCommandLiteral))
        return { raw: trimmed, command: enabledCommandLiteral };
    return null;
};

type ParsedEnableOptions = 'vacations';
export type ParsedEnableCommandResult = {
    option: ParsedEnableOptions | null;
    raw: string;
};

export const parseEnableOption = (raw: string): ParsedEnableCommandResult =>
    match(raw.replace(enabledCommandLiteral, '').trim())
        .with('vacations', option => ({ option, raw }))
        .otherwise(() => ({ option: null, raw }));
