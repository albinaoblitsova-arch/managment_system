import { Iso } from 'monocle-ts';

export const getInitials = (name: string): string => {
    if (!name || typeof name !== 'string') {
        return '';
    }

    const trimmedName = name.trim();
    if (trimmedName.length === 0) {
        return '';
    }

    const initials = trimmedName
        .split(' ')
        .filter(word => word.length > 0)
        .map(word => word[0])
        .join('')
        .toUpperCase();

    return initials.length > 2 ? initials.slice(0, 2) : initials;
};

export const pluralizeRu = (count: number, forms: [string, string, string]): string => {
    const cases = [2, 0, 1, 1, 1, 2];
    const index = count % 100 > 4 && count % 100 < 20 ? 2 : cases[Math.min(count % 10, 5)];
    if (index === undefined) throw Error();
    const byIndex = forms[index];
    if (byIndex === undefined) throw Error();
    return `${count} ${byIndex}`;
};

export const isNonEmptyString = (term: string) => term.length > 0;

type Chunk = string | null | undefined;

const characterSeparated = (character: string, ...chunks: Chunk[]) =>
    chunks.filter(Boolean).join(character);

type CharacterSeparated = (...chunks: Chunk[]) => string;

export const spaceSeparated: CharacterSeparated = (...chunks) => characterSeparated(' ', ...chunks);

export const ISONumericString = new Iso<number | null, string>(
    num => (num === null ? '' : String(num)),
    str => {
        const inputValue = str.replace(/[^0-9.]/g, '');
        return inputValue === '' ? null : Number(inputValue);
    },
);

export const ISONumericNullableString = new Iso<number | null, string | null>(
    num => (num === null ? null : String(num)),
    str => {
        if (str === null) return null;
        const inputValue = str.replace(/[^0-9.]/g, '');
        return inputValue === '' ? null : Number(inputValue);
    },
);
