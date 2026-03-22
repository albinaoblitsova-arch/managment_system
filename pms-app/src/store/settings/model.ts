import { createEvent, createStore, sample } from 'effector';
import { persist } from 'effector-storage/local';

import { inverse } from '~/utils/boolean';
import { applyEventPayloadToStateWithLens } from '~/utils/lens';

import {
    getIsSnowfallSeason,
    initialSettings,
    isAirEnabledLens,
    isSidebarCollapsedLens,
    isSnowfallEnabledLens,
    isGuildCustomizationEnabledLens,
    isTaskModalInitialEstimateEnabledLens,
} from './lib';

import { $currentDate } from '../shared/current-date/model';

export const sidebarCollapsedToggled = createEvent();
export const airEnabledToggled = createEvent();
export const snowfallEnabledToggled = createEvent();
export const guildCustomizationToggled = createEvent();
export const toggleTaskModalInitialEstimate = createEvent();

const snowfallEnabledToggleProcessed = createEvent<boolean>();

export const $isSnowfallSeason = $currentDate.map(getIsSnowfallSeason);

const $settings = createStore(initialSettings)
    .on(sidebarCollapsedToggled, isSidebarCollapsedLens.modify(inverse))
    .on(airEnabledToggled, isAirEnabledLens.modify(inverse))
    .on(guildCustomizationToggled, isGuildCustomizationEnabledLens.modify(inverse))
    .on(snowfallEnabledToggleProcessed, applyEventPayloadToStateWithLens(isSnowfallEnabledLens.set))
    .on(toggleTaskModalInitialEstimate, isTaskModalInitialEstimateEnabledLens.modify(inverse));

export const $isSidebarCollapsed = $settings.map(isSidebarCollapsedLens.get);
export const $isAirEnabled = $settings.map(isAirEnabledLens.get);
export const $isSnowfallEnabled = $settings.map(isSnowfallEnabledLens.get);
export const $isGuildCustomizationEnabled = $settings.map(isGuildCustomizationEnabledLens.get);
export const $isTaskModalInitialEstimateToggled = $settings.map(
    isTaskModalInitialEstimateEnabledLens.get,
);

sample({
    clock: snowfallEnabledToggled,
    source: { isSnowfallSeason: $isSnowfallSeason, isEnabled: $isSnowfallEnabled },
    fn: ({ isSnowfallSeason, isEnabled }) => isSnowfallSeason && !isEnabled,
    target: snowfallEnabledToggleProcessed,
});

persist({
    key: 'settings',
    store: $settings,
});
