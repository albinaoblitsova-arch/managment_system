import * as A from 'fp-ts/Array';
import { pipe } from 'fp-ts/function';
import * as O from 'fp-ts/Option';
import { Lens } from 'monocle-ts';

import type { ShortUserInfo } from '~/api/user/contracts';

import { indexArrayFromPredicate } from '~/utils/lens';

export enum CustomFieldType {
    Dropdown = 'Dropdown',
    Phone = 'Phone',
    ShortText = 'ShortText',
    Url = 'Url',
    Number = 'Number',
    Money = 'Money',
    Email = 'Email',
    People = 'People',
}

export type CustomField = {
    type: CustomFieldType;
    name: string; // name of affecting field
    value: string;
    options: Array<{ label: string; value: string }>;
};

export const CustomFieldIndex = indexArrayFromPredicate<CustomField, string>(
    (field, name) => field.name === name,
);
export const CustomFieldLens = Lens.fromProp<CustomField>();

export type CustomFieldViewModel = {
    type: CustomFieldType;
    name: string;
    value: string | ShortUserInfo[];
    label: string;
    options: Array<{ label: string; value: string }> | ShortUserInfo[];
};

export const mapCustomFieldToViewModel = (
    field: CustomField,
    allUsers: ShortUserInfo[],
    assignableUsers: ShortUserInfo[],
): CustomFieldViewModel => {
    const fieldValue = O.fromNullable(field.value);

    return {
        type: field.type,
        name: field.name,
        options: field.type === CustomFieldType.People ? assignableUsers : field.options,
        value:
            field.type === CustomFieldType.People
                ? pipe(
                      fieldValue,
                      O.chain(value => O.tryCatch(() => JSON.parse(value) as string[])),
                      O.map(
                          A.filterMap(id =>
                              pipe(
                                  allUsers,
                                  A.findFirst(user => user.id === id),
                              ),
                          ),
                      ),
                      O.getOrElse(() => [] as ShortUserInfo[]),
                  )
                : pipe(
                      fieldValue,
                      O.getOrElse(() => ''),
                  ),
        label:
            field.type === CustomFieldType.Dropdown
                ? (field.options.find(option => option.value === field.value)?.label ?? field.value)
                : '',
    };
};
