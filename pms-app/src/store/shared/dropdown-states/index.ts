import { createEvent, sample } from 'effector';

import { or } from 'patronum';

import { createDisclosure } from '../disclosure';

const userComboboxDisclosure = createDisclosure(false);
const datePickerDisclosure = createDisclosure(false);

const $hasOpenedDropdowns = or(userComboboxDisclosure.$isOpen, datePickerDisclosure.$isOpen);

const resetAll = createEvent();

sample({
    clock: resetAll,
    target: [userComboboxDisclosure.reinit, datePickerDisclosure.reinit],
});

export const dropdownsModel = {
    userComboboxDisclosure,
    datePickerDisclosure,
    $hasOpenedDropdowns,
    resetAll,
};
